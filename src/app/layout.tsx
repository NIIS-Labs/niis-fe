import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { getCurrentUser } from "@/lib/auth-actions";

const jetbrainMono = JetBrains_Mono({
  variable: "--font-jetbrain-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "niis",
  description: "Full Stack Developer. Keyboard Enthusiast. Linux Ricer",
  verification: {
    google: "_ru9aR-W0luOeeaBeZssbJP2TSg1VcvwKJ8P-ShW4rA",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const currentUser = await getCurrentUser();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'NIIS Developer',
    alternateName: ['niis', 'Thien Portfolio', 'thien0709'],
    url: 'https://niis.is-a.dev',
  }

  return (
    <html lang="vi" className={jetbrainMono.variable} suppressHydrationWarning>
      <body className="font-mono antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider initialUser={currentUser}>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
