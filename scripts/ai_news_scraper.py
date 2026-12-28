#!/usr/bin/env python3
"""
AI Daily News Scraper — 蓝顿博客专用
========================================
从多源抓取 AI 领域新闻，过滤教育相关内容，
生成符合 Hugo 规格的 Markdown 日志文章。

使用方式:
    python ai_news_scraper.py              # 抓取今日新闻，生成文章
    python ai_news_scraper.py --date 2026-06-03  # 指定日期
    python ai_news_scraper.py --preview     # 仅预览不写文件
    python ai_news_scraper.py --sources     # 列出所有数据源状态

依赖: requests, feedparser, beautifulsoup4
安装: pip install requests feedparser beautifulsoup4 lxml
"""

import argparse
import io
import json
import os
import re
import sys
import time
import urllib.parse
from datetime import datetime, timedelta, timezone
from pathlib import Path

# Windows 终端 UTF-8 修复
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

try:
    import requests
except ImportError:
    print("缺少依赖: pip install requests")
    sys.exit(1)

try:
    import feedparser
except ImportError:
    print("缺少依赖: pip install feedparser")
    sys.exit(1)

# ============================================================
# 配置区 — 可按需修改
# ============================================================

BLOG_PATH = Path(r"D:\CODE\blog")
POSTS_DIR = BLOG_PATH / "content" / "posts"
AUTHOR = "LandonBlue"
CATEGORY = "AI日报"

# 请求超时（秒）
REQUEST_TIMEOUT = 15
# 每个源最多取条数
MAX_ITEMS_PER_SOURCE = 10
# 最终文章最多保留条数
MAX_TOTAL_ITEMS = 25

# 用户代理
HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; LandonBlue-AI-News-Bot/1.0; +https://landonblue.cn)"
}

# ============================================================
# 新闻源定义
# ============================================================

NEWS_SOURCES = {
    "google_ai_en": {
        "name": "Google News (AI)",
        "type": "rss",
        "url": "https://news.google.com/rss/search?q=artificial+intelligence+AI+LLM&hl=en-US&gl=US&ceid=US:en",
        "language": "en",
        "weight": 1.0,
    },
    "google_ai_zh": {
        "name": "Google News (AI中文)",
        "type": "rss",
        "url": "https://news.google.com/rss/search?q=%E4%BA%BA%E5%B7%A5%E6%99%BA%E8%83%BD+%E5%A4%A7%E6%A8%A1%E5%9E%8B+AI&hl=zh-CN&gl=CN&ceid=CN:zh-Hans",
        "language": "zh",
        "weight": 1.2,
    },
    "hackernews": {
        "name": "Hacker News",
        "type": "hn_api",
        "url": "https://hacker-news.firebaseio.com/v0/topstories.json",
        "item_url": "https://hacker-news.firebaseio.com/v0/item/{}.json",
        "language": "en",
        "weight": 0.9,
    },
    "techcrunch_ai": {
        "name": "TechCrunch AI",
        "type": "rss",
        "url": "https://techcrunch.com/category/artificial-intelligence/feed/",
        "language": "en",
        "weight": 1.0,
    },
    "arstechnica_ai": {
        "name": "Ars Technica AI",
        "type": "rss",
        "url": "https://feeds.arstechnica.com/arstechnica/technology-lab",
        "language": "en",
        "weight": 0.9,
    },
    "theverge": {
        "name": "The Verge (AI/Tech)",
        "type": "rss",
        "url": "https://www.theverge.com/rss/index.xml",
        "language": "en",
        "weight": 0.85,
    },
    "36kr_ai": {
        "name": "36氪 AI",
        "type": "rss",
        "url": "https://36kr.com/feed",
        "language": "zh",
        "weight": 1.1,
    },
    "jiqizhixin": {
        "name": "机器之心",
        "type": "rss",
        "url": "https://www.jiqizhixin.com/rss",
        "language": "zh",
        "weight": 1.1,
    },
    # 中文补充源
    "quantum_ai": {
        "name": "量子位",
        "type": "rss",
        "url": "https://www.qbitai.com/feed",
        "language": "zh",
        "weight": 1.1,
    },
}

# ============================================================
# 关键词过滤
# ============================================================

# AI 相关关键词（正则，匹配即保留）
AI_KEYWORDS = re.compile(
    r"(?i)"
    r"(?:artificial\s*intelligence|AI\b|GPT|LLM|large\s*language\s*model|"
    r"deep\s*learn|neural\s*network|transformer|diffusion\s*model|"
    r"machine\s*learn|ML\b|NLP|computer\s*vision|CV\b|reinforcement\s*learn|"
    r"generative\s*AI|AGI|multimodal|embedding|vector\s*database|RAG|"
    r"chatbot|chatgpt|claude|gemini|llama|mistral|qwen|通义|文心|kimi|"
    r"deepseek|智谱|月之暗面|openai|anthropic|meta\s*ai|google\s*gemini|"
    r"copilot|agent|智能体|推理模型|开源大模型|训练|微调|fine.?tun|"
    r"token|GPU|cuda|tensor|pytorch|tensorflow|jax|huggingface|"
    r"机器人|robotics|自动驾驶|autonomous|计算机视觉|自然语言处理|"
    r"语音识别|speech|TTS|ASR|图像生成|image.*gen|stable\s*diffusion|"
    r"Sora|Midjourney|DALL.?E|芯片|semiconductor|NVIDIA|英伟达|TPU|NPU|"
    r"量子计算|quantum|算力|datacenter|数据中心|边缘计算|edge\s*comput|"
    r"无人机|UAV|drone|eVTOL|低空经济|飞行汽车|aerial|"
    r"人形机器人|humanoid|具身智能|embodied)"
)

# 排除关键词（匹配则丢弃——教育类）
EXCLUDE_KEYWORDS = re.compile(
    r"(?i)"
    r"(?:教育|教学|课程|课件|培训|学生|老师|教授|学校|大学|学院|"
    r"考试|试题|试卷|毕设|毕业设计|教案|教职|K12|课堂|在线教育|"
    r"edtech|education|pedagogy|curriculum|syllabus|textbook|textbook|"
    r"tutor|学习平台|慕课|MOOC|学历|学位|招生|就业指导|职业培训|"
    r"教师资格|教研|备课|作业|考点|考纲|课标|课程标准|"
    r"edu\.cn|教育部|教育厅|职业教育|高等教育|义务教育)"
)


def log(msg: str):
    """带时间戳的日志输出"""
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"  [{ts}] {msg}")


def is_ai_related(title: str, summary: str = "") -> bool:
    """判断是否为 AI 相关内容"""
    text = f"{title} {summary}"
    return bool(AI_KEYWORDS.search(text))


def is_education_related(title: str, summary: str = "") -> bool:
    """判断是否为教育相关内容（需要排除）"""
    text = f"{title} {summary}"
    return bool(EXCLUDE_KEYWORDS.search(text))


def should_include(title: str, summary: str = "") -> bool:
    """综合判断：保留 AI 相关但非教育的新闻"""
    # 先检查是否为 AI 相关
    if not is_ai_related(title, summary):
        return False
    # 再排除教育相关
    if is_education_related(title, summary):
        return False
    return True


# ============================================================
# 数据源抓取函数
# ============================================================

def fetch_rss(source_id: str, source_config: dict) -> list[dict]:
    """从 RSS 源抓取新闻"""
    items = []
    try:
        log(f"正在抓取 {source_config['name']} ...")
        response = requests.get(source_config["url"], headers=HEADERS, timeout=REQUEST_TIMEOUT)
        response.raise_for_status()
        feed = feedparser.parse(response.content)

        count = 0
        for entry in feed.entries[:MAX_ITEMS_PER_SOURCE]:
            title = entry.get("title", "").strip()
            link = entry.get("link", "").strip()
            summary = entry.get("summary") or entry.get("description", "")
            # 清理 HTML 标签
            summary = re.sub(r"<[^>]+>", "", str(summary)).strip()
            published = entry.get("published_parsed")

            if not title or not link:
                continue

            pub_time = None
            if published:
                try:
                    pub_time = datetime(*published[:6], tzinfo=timezone.utc)
                except Exception:
                    pass

            item = {
                "title": title,
                "link": link,
                "summary": summary[:300] if summary else "",
                "source": source_config["name"],
                "source_id": source_id,
                "published": pub_time,
                "language": source_config.get("language", "unknown"),
                "weight": source_config.get("weight", 1.0),
            }
            items.append(item)
            count += 1

        log(f"  -> 获取 {count} 条原始数据")
    except requests.exceptions.RequestException as e:
        log(f"  !! 抓取失败: {e}")
    except Exception as e:
        log(f"  !! 解析失败: {e}")

    return items


def fetch_hackernews(source_id: str, source_config: dict) -> list[dict]:
    """从 Hacker News API 抓取热门新闻（筛选 AI 相关）"""
    items = []
    try:
        log(f"正在抓取 {source_config['name']} ...")
        response = requests.get(source_config["url"], headers=HEADERS, timeout=REQUEST_TIMEOUT)
        response.raise_for_status()
        story_ids = response.json()[:30]  # 取前30条热门

        count = 0
        for sid in story_ids:
            if count >= MAX_ITEMS_PER_SOURCE:
                break
            try:
                item_resp = requests.get(
                    source_config["item_url"].format(sid),
                    headers=HEADERS,
                    timeout=REQUEST_TIMEOUT,
                )
                item_data = item_resp.json()

                title = item_data.get("title", "")
                link = item_data.get("url") or f"https://news.ycombinator.com/item?id={sid}"
                summary = item_data.get("title", "")  # HN 无摘要，用标题代替
                score = item_data.get("score", 0)

                if not should_include(title):
                    continue

                pub_time = None
                if item_data.get("time"):
                    try:
                        pub_time = datetime.fromtimestamp(
                            item_data["time"], tz=timezone.utc
                        )
                    except Exception:
                        pass

                item = {
                    "title": title,
                    "link": link,
                    "summary": f"[HN 热度: {score}分]",
                    "source": f"{source_config['name']} ({score}pts)",
                    "source_id": source_id,
                    "published": pub_time,
                    "language": "en",
                    "weight": source_config.get("weight", 0.9) * min(score / 10, 3),
                }
                items.append(item)
                count += 1

                time.sleep(0.1)  # 礼貌间隔
            except Exception:
                continue

        log(f"  -> 筛选后获取 {count} 条 AI 相关数据")
    except requests.exceptions.RequestException as e:
        log(f"  !! 抓取失败: {e}")
    except Exception as e:
        log(f"  !! 解析失败: {e}")

    return items


def fetch_all_sources() -> list[dict]:
    """抓取所有配置的新闻源"""
    all_items = []

    for source_id, config in NEWS_SOURCES.items():
        source_type = config.get("type", "rss")

        if source_type == "hn_api":
            items = fetch_hackernews(source_id, config)
        else:
            items = fetch_rss(source_id, config)

        all_items.extend(items)
        time.sleep(0.5)  # 源间间隔，避免被封

    return all_items


# ============================================================
# 去重与排序
# ============================================================

def deduplicate(items: list[dict]) -> list[dict]:
    """
    基于标题相似度的去重。
    策略：标准化标题（小写、去标点），完全相同或高度相似的只保留权重最高的。
    """
    seen_titles: dict[str, dict] = {}

    for item in items:
        # 标准化标题用于比较
        normalized = re.sub(r"[^\w\s]", "", item["title"].lower()).strip()
        normalized = re.sub(r"\s+", " ", normalized)

        if not normalized:
            continue

        if normalized in seen_titles:
            # 保留权重更高的
            if item["weight"] > seen_titles[normalized]["weight"]:
                seen_titles[normalized] = item
        else:
            seen_titles[normalized] = item

    return list(seen_titles.values())


def rank_and_trim(items: list[dict], max_count: int = MAX_TOTAL_ITEMS) -> list[dict]:
    """按权重排序并截断"""
    # 按权重降序
    items.sort(key=lambda x: x.get("weight", 0), reverse=True)
    # 发布时间辅助排序（越新越好）
    items.sort(key=lambda x: x.get("published") or datetime.min.replace(tzinfo=timezone.utc), reverse=True)

    # 综合排序：权重为主，时间为辅
    def sort_key(item):
        w = item.get("weight", 0)
        t = item.get("published")
        # 时间得分：24小时内=2，48小时内=1，更早=0.5
        if t:
            age_hours = (datetime.now(tz=timezone.utc) - t).total_seconds() / 3600
            if age_hours <= 24:
                time_score = 2
            elif age_hours <= 48:
                time_score = 1
            else:
                time_score = 0.5
        else:
            time_score = 0.5
        return (w + time_score, t or datetime.min.replace(tzinfo=timezone.utc))

    items.sort(key=sort_key, reverse=True)
    return items[:max_count]


# ============================================================
# Hugo 文章生成
# ============================================================

def generate_hugo_post(items: list[dict], target_date: datetime) -> str:
    """将新闻列表渲染为 Hugo Markdown 文章"""

    date_str = target_date.strftime("%Y-%m-%d")
    date_full = target_date.strftime("%Y年%m月%d日")
    iso_date = target_date.strftime("%Y-%m-%dT09:00:00+08:00")

    # 收集所有标签
    tags_set = set(["AI", "人工智能", "大模型", "科技资讯"])
    for item in items:
        lang_tag = "英文资讯" if item.get("language") == "en" else "中文资讯"
        tags_set.add(lang_tag)

    tags_str = json.dumps(list(tags_set)[:10], ensure_ascii=False)

    # 构建描述
    top_titles = [i["title"][:40] for i in items[:5]]
    desc = " | ".join(top_titles)
    desc = f"{date_full} AI领域动态：{desc}"

    # --- Front Matter ---
    lines = [
        '---',
        f'title: "[{CATEGORY}] {date_full}"',
        f'date: {iso_date}',
        f'lastmod: {iso_date}',
        "draft: true",
        f'author: "{AUTHOR}"',
        f'description: "{desc}"',
        f'tags: {tags_str}',
        f'categories: ["{CATEGORY}"]',
        '---',
        "",
        "> 每日自动聚合 AI 领域最新动态，涵盖大模型、机器人、芯片、自动驾驶等方向。数据源自全球多个技术媒体。",
        "",
        "<!-- more -->",
        "",
        f"## {date_full} AI 领域新闻速递",
        "",
        f"共收录 **{len(items)}** 条 AI 领域重要资讯，来源覆盖中英文主流技术媒体。",
        "",
    ]

    # --- 按语言分组 ---
    zh_items = [i for i in items if i.get("language") != "en"]
    en_items = [i for i in items if i.get("language") == "en"]

    if zh_items:
        lines.append("### 📌 中文资讯")
        lines.append("")
        for idx, item in enumerate(zh_items, 1):
            lines.append(format_news_item(idx, item))
        lines.append("")

    if en_items:
        lines.append("### 📌 English News")
        lines.append("")
        for idx, item in enumerate(en_items, 1):
            lines.append(format_news_item(idx, item))
        lines.append("")

    # --- 数据来源说明 ---
    lines.append("---")
    lines.append("")
    lines.append("*数据来源：Google News、Hacker News、TechCrunch、Ars Technica、The Verge、36氪、机器之心等。*")
    lines.append("*本文由 AI 自动抓取聚合，仅供参考，不构成投资建议。*")
    lines.append("")
    lines.append(f"*自动生成时间：{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}*")

    return "\n".join(lines)


def format_news_item(index: int, item: dict) -> str:
    """格式化单条新闻为 Markdown"""
    title = item["title"]
    link = item["link"]
    source = item["source"]
    summary = item.get("summary", "")

    # 截断过长摘要
    if len(summary) > 150:
        summary = summary[:147] + "..."

    parts = [f"**{index}. [{title}]({link})**"]

    if summary and summary != title:
        parts.append(f"  > {summary}")

    parts.append(f"  <sub>📰 {source}</sub>")

    return "\n".join(parts)


# ============================================================
# 主流程
# ============================================================

def run(target_date: datetime, preview_only: bool = False):
    """执行完整抓取和生成流程"""

    date_str = target_date.strftime("%Y-%m-%d")
    slug = f"{date_str}-ai-daily"

    print(f"\n{'='*60}")
    print(f"  AI Daily News Scraper — {date_str}")
    print(f"{'='*60}\n")

    # 1. 抓取所有源
    print(">> 第一步：抓取数据源")
    raw_items = fetch_all_sources()
    print(f"\n  原始数据共 {len(raw_items)} 条\n")

    # 2. 过滤
    print(">> 第二步：过滤与清洗")
    before_filter = len(raw_items)
    filtered = [it for it in raw_items if should_include(it["title"], it.get("summary", ""))]
    print(f"  过滤前: {before_filter} 条")
    print(f"  AI相关非教育: {len(filtered)} 条 (丢弃 {before_filter - len(filtered)} 条)\n")

    # 3. 去重
    print(">> 第三步：去重")
    deduped = deduplicate(filtered)
    print(f"  去重后: {len(deduped)} 条\n")

    # 4. 排序截断
    print(">> 第四步：排序选优")
    final_items = rank_and_trim(deduped, MAX_TOTAL_ITEMS)
    print(f"  最终选取: {len(final_items)} 条\n")

    # 5. 生成文章
    print(">> 第五步：生成文章")
    post_content = generate_hugo_post(final_items, target_date)

    output_path = POSTS_DIR / f"{slug}.md"

    if preview_only:
        print(f"\n--- [预览模式] 文件将写入: {output_path} ---\n")
        print(post_content)
    else:
        POSTS_DIR.mkdir(parents=True, exist_ok=True)
        output_path.write_text(post_content, encoding="utf-8")
        print(f"  已写入: {output_path}")
        print(f"\n  提示: 文件 draft=true，需手动改 draft:false 后 hugo 构建")

    # 6. 统计摘要
    print(f"\n{'='*60}")
    zh_count = sum(1 for i in final_items if i.get("language") != "en")
    en_count = sum(1 for i in final_items if i.get("language") == "en")
    sources_used = set(i["source"] for i in final_items)
    print(f"  完成! 中文 {zh_count} 条 / 英文 {en_count} 条")
    print(f"  数据源: {', '.join(sorted(sources_used))}")
    print(f"{'='*60}\n")

    return output_path if not preview_only else None


def check_sources():
    """检测所有数据源的可用性"""
    print("\n数据源可用性检测:\n")
    for sid, config in NEWS_SOURCES.items():
        url = config["url"]
        try:
            resp = requests.head(url, headers=HEADERS, timeout=10, allow_redirects=True)
            status = "OK" if resp.status_code < 400 else f"ERR({resp.status_code})"
            print(f"  [{status:^8}] {config['name']}")
        except Exception as e:
            print(f"  [ FAIL   ] {config['name']} — {str(e)[:50]}")
    print()


# ============================================================
# 入口
# ============================================================

if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="蓝顿博客 — AI每日新闻自动抓取工具",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
示例:
  python ai_news_scraper.py              # 抓取今天的新闻
  python ai_news_scraper.py --date 2026-06-03
  python ai_news_scraper.py --preview     # 只预览不保存
  python ai_news_scraper.py --sources     # 检查数据源状态
        """,
    )
    parser.add_argument(
        "--date", "-d",
        default=None,
        help="指定日期 (格式: YYYY-MM-DD)，默认今天",
    )
    parser.add_argument(
        "--preview", "-p",
        action="store_true",
        help="预览模式，仅输出到终端不写文件",
    )
    parser.add_argument(
        "--sources", "-s",
        action="store_true",
        help="检测所有数据源可用性",
    )

    args = parser.parse_args()

    if args.sources:
        check_sources()
        sys.exit(0)

    # 解析日期
    if args.date:
        try:
            target_date = datetime.strptime(args.date, "%Y-%m-%d")
        except ValueError:
            print(f"日期格式错误: {args.date}, 应为 YYYY-MM-DD")
            sys.exit(1)
    else:
        target_date = datetime.now()

    run(target_date, preview_only=args.preview)
