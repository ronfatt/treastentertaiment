import type { Metadata } from "next";
import { Bebas_Neue, Manrope } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GuestBootstrap from "@/components/GuestBootstrap";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope"
});

const bebas = Bebas_Neue({
  subsets: ["latin"],
  variable: "--font-bebas",
  weight: "400"
});

export const metadata: Metadata = {
  title: "TREAST Streaming",
  description: "TREAST entertainment streaming style web app"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${bebas.variable} font-sans`}>
        <div className="min-h-screen">
          <GuestBootstrap />
          <Navbar />
          <main className="mx-auto w-full max-w-app px-4 py-6 sm:px-6">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
