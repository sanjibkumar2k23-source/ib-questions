// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "IB Prep Portal",
  description: "Unlock premium Investment Banking Interview resources",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-white text-black antialiased">
      <body className={inter.className}>
        <main className="min-height-screen flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </body>
    </html>
  );
}