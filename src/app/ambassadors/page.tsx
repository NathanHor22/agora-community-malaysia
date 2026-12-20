import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ambassadors } from "@/content/event";

export const metadata: Metadata = {
  title: "Ambassadors",
  description: "The two Agora Ambassadors in Malaysia, and how to reach them.",
};

export default function AmbassadorsPage() {
  return (
    <main className="page">
      <header className="page-head">
        <div className="split feature">
          <div>
            <p className="kicker">Two people to ask</p>
            <h1>Ambassadors</h1>
            <p className="lede">
              Nathan and Nigel hosted our first hackathon. Both volunteer their time to help developers in Malaysia
              build with real-time voice, video and conversational AI. Reach out to plan a workshop or campus event.
            </p>
          </div>
          <Image
            src="/photos/DSC09963.jpg"
            alt="Agora and AWS event sign reading Conversational AI meets Physical AI"
            width={1616}
            height={1080}
            sizes="(max-width: 900px) 100vw, 45vw"
          />
        </div>
      </header>

      <ul className="roster">
        {ambassadors.map((a) => (
          <li key={a.slug} id={a.slug}>
            <h2>{a.name}</h2>
            <p className="kicker">{a.role}</p>
            <p>{a.line}</p>
            <div className="actions">
              <a className="btn btn-primary" href={a.linkedin} rel="noreferrer">
                LinkedIn
              </a>
              <a className="btn" href={a.github} rel="noreferrer">
                GitHub
              </a>
              <a className="btn" href={a.site} rel="noreferrer">
                Website
              </a>
            </div>
          </li>
        ))}
      </ul>

      <section>
        <h2>Want to be the third?</h2>
        <p>
          The programme is open to students, developers, founders, organisers and teachers anywhere. Ambassadors get
          developer credits, a direct line to Agora&rsquo;s developer relations team and early access to events.
        </p>
        <div className="actions">
          <a className="btn btn-primary" href="https://www.agora.io/en/developers/ambassador-program/" rel="noreferrer">
            Read about the programme
          </a>
          <Link className="btn" href="/event">
            See what we ran first
          </Link>
        </div>
      </section>
    </main>
  );
}
