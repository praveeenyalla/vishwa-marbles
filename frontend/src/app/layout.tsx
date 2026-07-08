import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import CustomCursor from "@/components/CustomCursor";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vishwa Marbles | Premium Granite, Marble & Interior Solutions",
  description: "Experience luxury Italian marble, exotic granites, premium tiles, sanitary ware, and high-end architectural solutions by Vishwa Marbles. Engineered for timeless perfection.",
  keywords: "Vishwa Marbles, Italian Marble, Granite, Tiles, Luxury Interiors, Sanitary Ware, Kitchen Countertops, Quartz Slabs",
  authors: [{ name: "Vishwa Marbles" }],
  viewport: "width=device-width, initial-scale=1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-jet-black text-marble-white marble-bg selection:bg-gold selection:text-jet-black">
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}

