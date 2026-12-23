import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Hanken_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/providers";
import { Nav } from "@/components/layout/nav";
import { Footer } from "@/components/layout/footer";
import { CommandPalette } from "@/components/ui/command-palette";
import { JsonLd, personId } from "@/components/ui/json-ld";
import { ogImage, profile, projects, research, siteUrl } from "@/content/site";
import { openGraph } from "@/lib/metadata";
import "./globals.css";

// geist for display + mono, hanken for body warmth
const display = Geist({
  variable: "--font-display-src",
  subsets: ["latin"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-mono-src",
  subsets: ["latin"],
  display: "swap",
});

const body = Hanken_Grotesk({
  variable: "--font-body-src",
  subsets: ["latin"],
  display: "swap",
});

const description =
  "Sunny Patel is a software developer who works the whole stack, from real-time web apps to the systems and infrastructure underneath. Honours CS at Ontario Tech.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sunny Patel · Software Developer",
    template: "%s · Sunny Patel",
  },
  description,
  keywords: [
    "Sunny Patel",
    "Sunny Jayendra Patel",
    "Sunny J Patel",
    "Software Developer",
    "Full-stack",
    "Systems",
    "Cloud",
    "React",
    "Three.js",
    "Ontario Tech",
  ],
  authors: [{ name: "Sunny Patel", url: siteUrl }],
  creator: "Sunny Patel",
  alternates: { canonical: "./" },
  openGraph,
  twitter: { card: "summary_large_image", images: [ogImage.url] },
};

export const viewport: Viewport = {
  themeColor: "#0b0d0f",
  colorScheme: "dark",
};

// structured data so an already-indexed personal brand can surface a rich result
const structuredData = {
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: "Sunny Patel",
      alternateName: ["Sunny Jayendra Patel", "Sunny J Patel"],
      url: siteUrl,
      jobTitle: "Software Developer",
      email: profile.email,
      description,
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Ontario Tech University",
      },
      address: {
        "@type": "PostalAddress",
        addressRegion: "Ontario",
        addressCountry: "CA",
      },
      image: `${siteUrl}/assets/portrait.jpg`,
      sameAs: [profile.socials.github, profile.socials.linkedin, research.orcid],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Sunny Patel",
      author: { "@id": personId },
    },
  ],
};

// just the searchable text, so the browser never downloads every case study
const searchable = projects.map((p) => ({
  slug: p.slug,
  name: p.name,
  keywords: `${p.oneLiner} ${p.stack.join(" ")}`,
}));

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      style={{ backgroundColor: "#0b0d0f" }}
      className={`${display.variable} ${mono.variable} ${body.variable}`}
    >
      <body className="min-h-dvh font-body antialiased">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <JsonLd data={structuredData} />
        <Providers>
          <Nav />
          {children}
          <Footer />
        </Providers>
        <CommandPalette projects={searchable} paper={research.title} />
        <Analytics />
      </body>
    </html>
  );
}
