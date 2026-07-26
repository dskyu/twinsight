import type { ChannelId } from "@/lib/twinsight/types";
import type { ReactNode } from "react";

/**
 * Simplified, single-colour channel marks drawn on a 24x24 grid.
 * Each mark inherits `currentColor`, so the caller sets the brand colour.
 * These are stylised identifiers for the scan UI, not exact brand artwork.
 */
const MARKS: Readonly<Record<ChannelId, ReactNode>> = {
  weibo: (
    <>
      <path d="M9.6 3.4c1.9-1.1 4.4-.7 5.4.9.5.9.4 1.9 0 2.9-.2.5.3.9.8.7 2.3-.9 4.5.5 4.4 2.8 0 .5-.6.8-1 .5-.3-.2-.4-.6-.3-1 .2-1.2-1-2.1-2.4-1.7-.6.2-1.2-.5-1-1.1.4-1 .5-1.9.1-2.5-.6-1-2.4-1.2-3.7-.4-.6.3-1.3-.3-1.1-1 .1-.4.4-.8.8-1.1Z" />
      <path d="M9.9 10c3.6-.4 6.7 1.2 7 3.7.3 2.8-3.1 5.5-7.4 6-4.3.5-8-1.4-8.3-4.2-.3-2.6 2.7-5.1 6.6-5.5Zm-.6 3c-2 .2-3.5 1.4-3.4 2.7.1 1.3 1.9 2.1 3.9 1.9 2-.2 3.5-1.4 3.4-2.7-.2-1.3-1.9-2.1-3.9-1.9Z" />
      <circle cx="8.6" cy="15.9" r="1.1" />
    </>
  ),
  bilibili: (
    <>
      <path d="M7.4 2.3a1 1 0 0 1 1.4 0L11 4.5h2l2.2-2.2a1 1 0 0 1 1.4 1.4l-.8.8h1.4A4.8 4.8 0 0 1 22 9.3v7.2a4.8 4.8 0 0 1-4.8 4.8H6.8A4.8 4.8 0 0 1 2 16.5V9.3a4.8 4.8 0 0 1 4.8-4.8h1.4l-.8-.8a1 1 0 0 1 0-1.4ZM6.8 6.5A2.8 2.8 0 0 0 4 9.3v7.2a2.8 2.8 0 0 0 2.8 2.8h10.4a2.8 2.8 0 0 0 2.8-2.8V9.3a2.8 2.8 0 0 0-2.8-2.8Z" />
      <circle cx="8.6" cy="12" r="1.35" />
      <circle cx="15.4" cy="12" r="1.35" />
    </>
  ),
  zhihu: (
    <>
      <path d="M13.4 3H21v2h-2.5v3.4H21v2h-2.5v6.1l2.2-1.3.8 1.9-4.9 2.9V10.4h-2.3v-2h2.3V5h-2.5c-.3 1.1-.8 2.1-1.4 3l-1.6-1.2c.9-1.3 1.4-2.7 1.6-4.2Z" />
      <path d="M3 7.2h8v2H8.4c0 1-.1 2-.3 2.9H11l-.3 2H7.6c-.2.6-.4 1.1-.7 1.6l3.6 3.6-1.5 1.5-3.3-3.4c-.7.9-1.6 1.6-2.6 2.2l-1-1.8c1.9-1 3.1-2.4 3.6-4.2H3.2l.3-2h2.8c.2-.9.3-1.9.3-2.9H5c-.3.9-.7 1.7-1.2 2.4L2.3 9.7c.9-1.4 1.5-3 1.7-4.7l2 .3c-.1.6-.2 1.2-.4 1.9Z" />
    </>
  ),
  xiaohongshu: (
    <>
      <rect height="18" rx="4.4" width="20" x="2" y="3" />
      <path
        d="M7.4 8.4v7.2M7.4 12h2.6M10 8.9v6.7"
        fill="none"
        stroke="var(--tw-logo-knockout, #0a0b0d)"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
      <path
        d="M13.6 9h4.2M13.6 12.2h4.2M15.7 9v6.6"
        fill="none"
        stroke="var(--tw-logo-knockout, #0a0b0d)"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </>
  ),
  wechat: (
    <>
      <path d="M9.1 3.2c4.3 0 7.8 2.7 7.8 6.1 0 .3 0 .6-.1.9a7.6 7.6 0 0 0-1.4-.1c-3.9 0-7 2.4-7 5.5 0 .4.1.8.2 1.2-.5.1-1 .1-1.5.1-.9 0-1.7-.1-2.5-.3l-2.5 1.3.7-2.2C1.2 14.5 0 12.6 0 10.4 0 6.4 4.1 3.2 9.1 3.2Zm-2.8 3a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm5.5 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z" />
      <path d="M15.4 11.4c4 0 7.2 2.5 7.2 5.5 0 1.7-1 3.2-2.6 4.2l.6 1.8-2.1-1.1c-1 .3-2 .4-3.1.4-4 0-7.2-2.4-7.2-5.3s3.2-5.5 7.2-5.5Zm-2.3 3.3a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9Zm4.6 0a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9Z" />
    </>
  ),
  kr36: (
    <>
      <rect height="18" rx="4.4" width="20" x="2" y="3" />
      <text
        fill="var(--tw-logo-knockout, #0a0b0d)"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="-0.4"
        textAnchor="middle"
        x="12"
        y="15.4"
      >
        36
      </text>
    </>
  ),
  juejin: (
    <>
      <path d="M12 2.6 15.4 5.3 12 8 8.6 5.3 12 2.6Zm0 3.3.9.7-.9.7-.9-.7.9-.7Z" />
      <path d="M12 9.2 20.6 2.9l1.5 1.9L12 12.5 1.9 4.8l1.5-1.9L12 9.2Z" opacity="0.55" />
      <path d="M12 15.4 22.1 7.6l1.5 1.9L12 18.7.4 9.5l1.5-1.9L12 15.4Z" />
    </>
  ),
  reddit: (
    <>
      <path d="M12 8.1c4.4 0 8 2.5 8 5.6s-3.6 5.6-8 5.6-8-2.5-8-5.6 3.6-5.6 8-5.6Zm-3.4 4.3a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Zm6.8 0a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Zm-6.2 4.2a4.9 4.9 0 0 0 5.6 0 .75.75 0 0 1 .9 1.2 6.4 6.4 0 0 1-7.4 0 .75.75 0 1 1 .9-1.2Z" />
      <path d="M13 8.3 14.2 3l4.2 1-.4 1.9-2.6-.6-.8 3.4Z" />
      <circle cx="19.4" cy="3.8" r="2.2" />
      <circle cx="21.3" cy="11.4" r="2.1" />
      <circle cx="2.7" cy="11.4" r="2.1" />
    </>
  ),
  hackernews: (
    <>
      <rect height="18" rx="3" width="18" x="3" y="3" />
      <path
        d="M8.2 7.4 12 12.4l3.8-5M12 12.4v4.6"
        fill="none"
        stroke="var(--tw-logo-knockout, #0a0b0d)"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
      />
    </>
  ),
  youtube: (
    <>
      <path d="M21.6 7.4c-.2-1.5-.9-2.5-2.5-2.7C16.7 4.4 14.4 4.4 12 4.4s-4.7 0-7.1.3c-1.6.2-2.3 1.2-2.5 2.7C2.2 9 2.2 10.6 2.2 12s0 3 .2 4.6c.2 1.5.9 2.5 2.5 2.7 2.4.3 4.7.3 7.1.3s4.7 0 7.1-.3c1.6-.2 2.3-1.2 2.5-2.7.2-1.6.2-3.2.2-4.6s0-3-.2-4.6Z" />
      <path d="M10.1 15.1V8.9L15.6 12Z" fill="var(--tw-logo-knockout, #0a0b0d)" />
    </>
  ),
  github: (
    <path d="M12 2.2a9.8 9.8 0 0 0-3.1 19.1c.5.1.7-.2.7-.5v-1.8c-2.7.6-3.3-1.3-3.3-1.3-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.4-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.2.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 4.9 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.7-4.5 4.9.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A9.8 9.8 0 0 0 12 2.2Z" />
  ),
  producthunt: (
    <>
      <circle cx="12" cy="12" r="9.6" />
      <path
        d="M9.6 17V7h3.6a3 3 0 0 1 0 6H9.6"
        fill="none"
        stroke="var(--tw-logo-knockout, #0a0b0d)"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </>
  ),
  medium: (
    <>
      <ellipse cx="6.4" cy="12" rx="5.4" ry="6.2" />
      <ellipse cx="15.9" cy="12" rx="2.5" ry="5.9" />
      <ellipse cx="21.3" cy="12" rx="1.1" ry="5.4" />
    </>
  ),
  x: (
    <path d="M17.2 3h3.3l-7.2 8.2L21.8 21h-6.6l-4.6-6-5.3 6H2l7.7-8.8L2.2 3h6.8l4.2 5.5ZM16 19.1h1.8L7.9 4.8H6L16 19.1Z" />
  ),
};

export function ChannelLogo({
  className,
  id,
  size = 20,
}: {
  className?: string;
  id: ChannelId;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      focusable="false"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      {MARKS[id]}
    </svg>
  );
}
