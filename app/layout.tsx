import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QueueFlow",
  description:
    "An intelligent platform for halal restaurant queue management in Japan.",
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
