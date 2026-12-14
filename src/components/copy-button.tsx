"use client";

import { useState } from "react";

/** Copies a URL (path resolved against the current origin) and confirms. */
export function CopyButton({
  value,
  label = "Copy link",
  className,
  share,
}: {
  value: string;
  label?: string;
  className?: string;
  /** Use the native share sheet when available. */
  share?: { title: string; text: string };
}) {
  const [copied, setCopied] = useState(false);
  async function go() {
    const url = new URL(value, window.location.origin).toString();
    if (share && navigator.share) {
      try {
        await navigator.share({ ...share, url });
        return;
      } catch {}
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" onClick={go} className={className ?? "btn-secondary"}>
      {copied ? "Copied" : label}
    </button>
  );
}
