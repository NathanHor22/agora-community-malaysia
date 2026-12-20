import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Fraunces({ variable: "--font-serif", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: "Agora Community Malaysia", template: "%s | Agora Community Malaysia" },
  description:
    "Builders in Malaysia putting real-time voice into real hardware. See the kit from our first event, the Physical AI Hackathon Malaysia 2026.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${serif.variable}`}>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <header className="site-header">
          <Link className="wordmark" href="/">
            Agora Community <span>Malaysia</span>
          </Link>
          <nav aria-label="Main">
            <Link href="/about">About</Link>
            <Link href="/event">Hackathon</Link>
            <Link href="/ambassadors">Ambassadors</Link>
          </nav>
        </header>
        <div id="content">{children}</div>
        <footer className="site-footer">
          <p>
            A community site run by volunteers. Agora Ambassadors are not employees or official representatives of
            Agora.
          </p>
          <p>
            Event photos by the hackathon crew. Device models drawn from Espressif&rsquo;s published ESP-Mosaico
            documents and our own photos; some dimensions are estimates.
          </p>
        </footer>
      </body>
    </html>
  );
}
