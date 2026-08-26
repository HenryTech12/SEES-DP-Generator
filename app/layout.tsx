import type { Metadata } from "next";
import { JetBrains_Mono, Poppins } from "next/font/google";
import CircuitBackground from "@/components/CircuitBackground";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-mono",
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
    <html lang="en" className={`${poppins.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen text-white antialiased">
        <CircuitBackground />
        {children}
      </body>
    </html>
  );
}
