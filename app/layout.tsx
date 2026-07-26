import { TooltipProvider } from "@/components/ui/tooltip";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const incomingHeaders = await headers();
  const host =
    incomingHeaders.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    incomingHeaders.get("host") ||
    "twinsight-lab.dskyu.chatgpt.site";
  const forwardedProtocol =
    incomingHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  const protocol = forwardedProtocol === "http" ? "http" : "https";
  let origin = "https://twinsight-lab.dskyu.chatgpt.site";

  try {
    origin = new URL(`${protocol}://${host}`).origin;
  } catch {
    // Keep the production origin when a malformed forwarding header is received.
  }

  const title = "Twinsight — AI 陪伴双市场多渠道研究";
  const description =
    "汇总国内与英文世界 22 个尝试渠道的 170 条公开证据，按市场、渠道、洞察与原文逐层研究 AI 陪伴产品体验。";
  const image = `${origin}/og.png`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: "Twinsight AI 陪伴双市场多渠道研究",
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
