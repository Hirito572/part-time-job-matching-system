import type { Metadata } from "next";
import "./globals.css";
import "./auth/auth.css";

export const metadata: Metadata = {
  title: "Цагийн ажил зуучлалын систем",
  description: "Ажил хайгч болон ажил олгогчийг цагийн ажлын боломжтой холбоно.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn">
      <body className="app-body">{children}</body>
    </html>
  );
}
