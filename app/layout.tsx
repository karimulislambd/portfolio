import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { profile } from "@/lib/data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const metaDescription =
  "Software Engineer (AI/ML) specializing in computer vision, explainable AI, and LLM systems — with seven live projects, including the Study Abroad Finder platform, and three research publications.";

export const metadata: Metadata = {
  // The address link previews (Open Graph image) are built on: Render sets RENDER_EXTERNAL_URL; Vercel uses the default.
  metadataBase: new URL(process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || "https://karimul.vercel.app"),
  title: `${profile.name} — ${profile.role}`,
  description: metaDescription,
  openGraph: {
    title: `${profile.name} — ${profile.role}`,
    description: metaDescription,
    type: "website",
    url: "/",
    siteName: profile.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — ${profile.role}`,
    description: metaDescription,
  },
};

// Runs before paint to set the theme (no flash of the wrong mode).
const themeInit = `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {children}
      </body>
    </html>
  );
}
