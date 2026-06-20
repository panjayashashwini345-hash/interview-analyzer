// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Novus Insight Analyzer",
  description: "Extract structured product insights from user interviews instantly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        
        {/* MANDATORY HACKATHON ANALYTICS INTEGRATION */}
        <Script
          src="https://cdn.novus.ai/analytics.js"
          data-pid="YOUR_PROJECT_ID" // 👈 Replace with your real Novus project ID
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}