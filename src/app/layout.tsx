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

        {/* AUTOMATED NOVUS / PENDO HACKATHON SDK TRACKING */}
        <Script id="pendo-install" strategy="afterInteractive">
          {`
            (function(p,e,n,d,o){var v,w,x,y,z;o=p[d]=p[d]||{};o._q=o._q||[];
            v=['initialize','identify','updateOptions','pageLoad','track','trackAgent'];for(w=0,x=v.length;w<x;w++)(function(m){
            o[m]=o[m]||function(){o._q[m==='v'? 'unshift':'push']([m].concat([].slice.call(arguments,0)))};})(v[w]);
            y=e.createElement(n);y.async=!0;y.src='https://cdn.pendo.io/agent/static/86a6c650-f8cc-49ab-b734-2dc8a96134a6/pendo.js';
            z=e.getElementsByTagName(n)[0];z.parentNode.insertBefore(y,z);})(window,document,'script','pendo');

            pendo.initialize({ visitor: { id: '' } });
          `}
        </Script>
      </body>
    </html>
  );
}