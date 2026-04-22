import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QBR Generator — AI-Powered Success Plans",
  description:
    "Generate executive-ready Quarterly Business Reviews and Success Plans for Salesforce and Slack customers using AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
