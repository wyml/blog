#!/bin/bash
# AI Daily News — 一键运行脚本
# 用法: ./run_ai_news.sh [YYYY-MM-DD]
# 不带参数默认抓取今天

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PYTHON="C:\Users\11435\.workbuddy\binaries\python\envs\default\Scripts\python.exe"

DATE_ARG=""
if [ -n "$1" ]; then
    DATE_ARG="--date $1"
fi

exec "$PYTHON" "$SCRIPT_DIR/ai_news_scraper.py" $DATE_ARG
