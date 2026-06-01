import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import AgentPanel from "@/components/AgentPanel";

export const metadata: Metadata = {
  title: "GH Agent — AI驱动的GitHub项目发现平台",
  description: "基于 AI 的 GitHub 项目发现与推荐平台，支持热门项目浏览、深度解读、安全扫描、个性化推荐",
  keywords: ["GitHub", "开源", "项目推荐", "AI Agent", "热门项目", "开发者工具"],
  openGraph: {
    title: "GH Agent — AI驱动的GitHub项目发现平台",
    description: "发现值得关注的开发项目，AI 助力技术选型",
    type: "website",
    locale: "zh_CN",
    siteName: "GH Agent",
  },
  twitter: { card: "summary_large_image", title: "GH Agent", description: "AI驱动的GitHub项目发现平台" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="h-full">
      <body className="min-h-screen flex" style={{ background: '#060918' }}>
        {/* Left: Main content — leaves 360px for agent panel */}
        <div className="flex-1 flex flex-col min-w-0 mr-[360px]">
          <Navbar />
          <main className="flex-1 px-6 py-4">
            {children}
          </main>
        </div>
        {/* Right: AI Agent Panel */}
        <AgentPanel />
      </body>
    </html>
  );
}
