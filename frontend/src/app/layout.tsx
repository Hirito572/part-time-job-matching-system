import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Цагийн ажил зуучлалын систем",
  description: "Ажил хайгч болон ажил олгогчийг цагийн ажлын боломжтой холбоно.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="mn"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
