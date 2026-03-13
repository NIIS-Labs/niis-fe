import type { Metadata } from "next";
import { Geist_Mono, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainMono = JetBrains_Mono({
  variable: "--font-jetbrain-mono",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "niis",
  description: "Full Stack Developer. Keyboard Enthusiast. Linux Ricer",
  verification: {
    google: "_ru9aR-W0luOeeaBeZssbJP2TSg1VcvwKJ8P-ShW4rA",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'NIIS Developer',
    alternateName: ['niis', 'Thien Portfolio', 'thien0709'],
    url: 'https://niis.is-a.dev',
  }

  return (
    <html lang="en">
      <body
        className={`${jetbrainMono.variable} ${geistMono.variable} font-mono antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        
        {children}
      </body>
    </html>
  );
}
