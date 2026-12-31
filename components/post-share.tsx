"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDownTrayIcon, ShareIcon, XMarkIcon, LinkIcon } from "@heroicons/react/24/outline";
import type { SharePosterData } from "@/lib/share-poster";

type Poster = { blob: Blob; url: string; width: number; height: number };

export function PostShare({ title, summary, date, url }: SharePosterData) {
  const dialog = useRef<HTMLDialogElement>(null);
  const objectUrl = useRef<string | null>(null);
  const mounted = useRef(false);
  const linkInput = useRef<HTMLInputElement>(null);
  const [poster, setPoster] = useState<Poster | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [canShareFile, setCanShareFile] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, []);

  const fileName = `LandonBlue-${date}-分享海报.png`;

  async function generate() {
    if (loading || poster) return;
    setError("");
    setLoading(true);
    try {
      const { createSharePoster } = await import("@/lib/share-poster");
      const result = await createSharePoster({ title, summary, date, url });
      if (!mounted.current) return;
      const imageUrl = URL.createObjectURL(result.blob);
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = imageUrl;
      setPoster({ ...result, url: imageUrl });
      const file = new File([result.blob], fileName, { type: "image/png" });
      try {
        setCanShareFile(typeof navigator.share === "function" && navigator.canShare?.({ files: [file] }) === true);
      } catch {
        setCanShareFile(false);
      }
    } catch {
      if (mounted.current) setError("暂时无法生成海报，请重试，或复制文章链接。");
    } finally {
      if (mounted.current) setLoading(false);
    }
  }

  function open() {
    setFeedback("");
    dialog.current?.showModal();
    void generate();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("文章链接已复制");
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setFeedback("已选中文章链接，可手动复制");
    }
  }

  async function shareImage() {
    if (!poster) return;
    try {
      await navigator.share({
        files: [new File([poster.blob], fileName, { type: "image/png" })],
        title,
      });
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setFeedback("系统分享暂不可用，请下载海报后分享");
      }
    }
  }

  return (
    <>
      <button type="button" className="post-share-trigger" onClick={open}>
        <ShareIcon aria-hidden="true" />
        分享海报
      </button>
      <dialog
        ref={dialog}
        className="post-share-dialog"
        aria-labelledby="post-share-heading"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="post-share-inner">
          <header className="post-share-heading">
            <div>
              <p className="post-share-kicker">BLUE FIELD NOTES / SHARE</p>
              <h2 id="post-share-heading">分享这篇手记</h2>
            </div>
            <button type="button" className="post-share-close" aria-label="关闭分享" onClick={() => dialog.current?.close()}>
              <XMarkIcon aria-hidden="true" />
            </button>
          </header>
          <div className="post-share-preview" aria-busy={loading}>
            {poster ? (
              <Image src={poster.url} width={poster.width} height={poster.height} unoptimized alt={`${title} 的分享海报，含摘要和文章二维码`} />
            ) : (
              <div className="post-share-placeholder" role="status">
                <span className="post-share-kicker">LANDONBLUE</span>
                <p>{loading ? "正在生成海报…" : error || "海报预览"}</p>
                {error && <button type="button" className="post-share-secondary" onClick={() => void generate()}>重新生成</button>}
              </div>
            )}
          </div>
          <p className="post-share-caption">长按图片保存，或下载高清 PNG。二维码直达原文。</p>
          <div className="post-share-actions">
            {poster && (
              <a className="post-share-primary" href={poster.url} download={fileName}>
                <ArrowDownTrayIcon aria-hidden="true" /> 下载海报
              </a>
            )}
            {canShareFile && (
              <button type="button" className="post-share-primary" onClick={() => void shareImage()}>
                <ShareIcon aria-hidden="true" /> 系统分享
              </button>
            )}
            <button type="button" className="post-share-secondary" onClick={() => void copyLink()}>
              <LinkIcon aria-hidden="true" /> 复制链接
            </button>
          </div>
          <input ref={linkInput} className="post-share-link" aria-label="文章链接" value={url} readOnly onFocus={(event) => event.currentTarget.select()} />
          <p className="post-share-feedback" role="status">{feedback}</p>
        </div>
      </dialog>
    </>
  );
}
