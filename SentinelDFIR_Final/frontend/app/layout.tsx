import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SentinelDFIR | Autonomous IR Platform",
  description: "Autonomous, self-correcting Incident Response platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-950 text-slate-50 antialiased selection:bg-cyan-500/30`}>
        <div className="flex h-screen overflow-hidden border-t border-cyan-500/20">
          {children}
        </div>
      </body>
    </html>
  );
}
