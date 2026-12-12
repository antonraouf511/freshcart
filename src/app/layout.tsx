import type { Metadata } from "next";
import { Exo, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import MiniNavbar from './_components/MiniNavbar/MiniNavbar';
import Navbar from './_components/Navbar/Navbar';
import Footer from './_components/Footer/Footer';
import { Providers } from './Providers';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const exo = Exo({
  variable: "--font-exo",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "FreshCart",
  description: "Discover amazing products with fast shipping and secure checkout",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${exo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <MiniNavbar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
