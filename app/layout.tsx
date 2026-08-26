import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "I'll Be Attending — Lightup Conference 2.0",
  description:
    "Make your 'I'll be attending' DP for the SEES Lightup Conference 2.0.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="bg-ink text-white min-h-screen">{children}</body>
    </html>
  );
}
