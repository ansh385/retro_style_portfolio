import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import CrtEffects from "@/components/CrtEffects";

export const metadata: Metadata = {
  title: "Ansh Dev Terminal — Portfolio",
  description: "A retro CRT terminal developer portfolio for Ansh — projects, skills, and experience.",
  metadataBase: new URL("https://example.com"),
  openGraph: {
    title: "Ansh Dev Terminal",
    description: "A retro CRT terminal developer portfolio.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white">
        <Providers>
          <CrtEffects />
          {children}
        </Providers>
      </body>
    </html>
  );
}
