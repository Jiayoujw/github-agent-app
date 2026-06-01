import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import AgentFAB from "@/components/AgentFAB";

export const metadata: Metadata = {
  title: "GH Agent — AI-Powered GitHub Discovery",
  description:
    "Discover, analyze, and track GitHub projects with AI-powered recommendations, security scanning, and deep repository insights.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-screen flex flex-col overflow-hidden bg-bg text-text">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-8 py-6">
            {children}
          </div>
        </main>
        <AgentFAB />
      </body>
    </html>
  );
}
