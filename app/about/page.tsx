import type { Metadata } from "next";
import Image from "next/image";
import type { ComponentType } from "react";
import {
  ComputerDesktopIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  HeartIcon,
  RectangleStackIcon,
  SparklesIcon,
  UserIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import { Card, Typography } from "@heroui/react";
import { renderMarkdown } from "@/lib/markdown";
import { SocialLinks } from "@/components/social-links";
import { getAboutPage } from "@/lib/posts";

export const metadata: Metadata = {
  title: "关于",
  description: "记录技术、生活与成长",
};

type IconType = ComponentType<{ className?: string }>;

/** 章节标题 → 图标 */
const SECTION_ICONS: Record<string, IconType> = {
  个人信息: UserIcon,
  技术栈: WrenchScrewdriverIcon,
  兴趣与爱好: HeartIcon,
  近期动态: SparklesIcon,
  作品展示: RectangleStackIcon,
  联系方式: EnvelopeIcon,
  常驻装备: ComputerDesktopIcon,
};

/** 把 About 正文拆成：引言 + 若干章节 + 结尾寄语 */
function splitAboutBody(body: string) {
  // 去掉与页面标题重复的一级标题
  let text = body.replace(/^\s*#\s+[^\n]+\n+/, "");

  // 结尾寄语（分隔线 + 斜体一行）
  let closing = "";
  const closingMatch = text.match(/\n---\s*\n+\s*\*([^*]+)\*\s*$/);
  if (closingMatch) {
    closing = closingMatch[1].trim();
    text = text.slice(0, closingMatch.index);
  }

  const [intro, ...rawSections] = text.split(/^## /m);
  const sections = rawSections.map((part) => {
    const newline = part.indexOf("\n");
    return {
      title: part.slice(0, newline).trim(),
      markdown: part.slice(newline + 1).trim(),
    };
  });

  return { intro: intro.trim(), sections, closing };
}

export default async function AboutPage() {
  const about = getAboutPage();
  const { intro, sections, closing } = splitAboutBody(about.body);

  const introHtml = await renderMarkdown(intro);
  const sectionHtml = await Promise.all(
    sections.map(async (section) => ({
      ...section,
      html: await renderMarkdown(section.markdown),
    })),
  );

  return (
    <div className="flex flex-col gap-8">
      <header className="about-heading">
        <Image
          src="/images/avatar.png"
          alt={`${about.title} 的头像`}
          width={112}
          height={112}
          className="about-avatar"
          priority
        />
        <div className="flex flex-col gap-1">
          <div className="field-kicker"><span className="signal-dot" /> ABOUT / 关于</div>
          <h1>{about.title}<span>.</span></h1>
          {about.subtitle && (
            <Typography.Paragraph color="muted">
              {about.subtitle}
            </Typography.Paragraph>
          )}
        </div>
      </header>

      <div className="about-social">
        <span className="social-caption">FIND ME / 社交媒体</span>
        <SocialLinks />
      </div>

      {intro && (
        <Typography.Prose>
          <div dangerouslySetInnerHTML={{ __html: introHtml }} />
        </Typography.Prose>
      )}

      <section className="about-sections">
        {sectionHtml.map(({ title, html }, index) => {
          const Icon = SECTION_ICONS[title] ?? DocumentTextIcon;
          return (
            <Card key={title} className="about-section">
              <Card.Header>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-full bg-accent/10 text-accent">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <Card.Title>{title}</Card.Title>
                  <span className="about-section-number">{String(index + 1).padStart(2, "0")}</span>
                </div>
              </Card.Header>
              <Card.Content>
                <Typography.Prose>
                  <div dangerouslySetInnerHTML={{ __html: html }} />
                </Typography.Prose>
              </Card.Content>
            </Card>
          );
        })}
      </section>

      {closing && (
        <p className="text-center text-sm text-muted">{closing}</p>
      )}
    </div>
  );
}
