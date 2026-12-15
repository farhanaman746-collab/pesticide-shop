import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kisan Agro | Herbicide Shop",
  description:
    "Genuine, effective herbicides at fair prices for wheat, rice, cotton, maize and sugarcane.",
  openGraph: {
    title: "Kisan Agro | Herbicide Shop",
    description:
      "Genuine, effective herbicides at fair prices for wheat, rice, cotton, maize and sugarcane.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink">
        <CartProvider>
          <Suspense
            fallback={
              <header className="border-b border-[#e3decb] bg-cream/90">
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
                  <span className="font-display text-[1.45rem] font-bold text-forest-800">Kisan Agro</span>
                  <span className="hidden gap-6 text-sm font-medium text-stone-600 sm:flex">
                    <Link href="/">Home</Link>
                    <Link href="/products">Products</Link>
                    <Link href="/categories">Categories</Link>
                    <Link href="/cart">Cart</Link>
                  </span>
                </div>
              </header>
            }
          >
            <Header />
          </Suspense>
          <div className="flex flex-1 flex-col">{children}</div>
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </CartProvider>
      </body>
    </html>
  );
}
