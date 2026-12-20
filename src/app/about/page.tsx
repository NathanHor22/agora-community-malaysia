import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { does } from "@/content/community";

export const metadata: Metadata = {
  title: "Who we are",
  description: "Meet the volunteer developers behind Agora Community Malaysia.",
};

export default function AboutPage() {
  return (
    <main className="page">
      <header className="page-head">
        <p className="kicker">Who we are</p>
        <h1>People who make machines listen.</h1>
        <p className="lede">
          We&rsquo;re students, engineers, founders and tinkerers in Malaysia. We volunteer our time to run
          workshops and hackathons where people learn to build with Agora.
        </p>
      </header>

      <section className="split">
        <div>
          <h2>What Agora does</h2>
          <p>
            When you speak to an AI agent and it answers before the pause gets awkward, something had to carry your
            voice to the model and back in real time. That is Agora&rsquo;s job. Its Conversational AI Engine lets any
            language model hear speech and reply out loud, and lets you interrupt it the way you would a person.
          </p>
          <p>
            It runs on phones and browsers, and now on small boards like the ESP32. That last part is why we
            started with hardware.
          </p>
          <div className="actions">
            <Link className="btn btn-primary" href="/#voice=1">
              Follow a voice through the kit
            </Link>
            <a className="btn" href="https://www.agora.io/en/products/conversational-ai-engine/" rel="noreferrer">
              Agora Conversational AI
            </a>
          </div>
        </div>
        <figure>
          <Image
            src="/photos/DSC09798.jpg"
            alt="A presenter raising an arm while holding a microphone"
            width={1616}
            height={1080}
            sizes="(max-width: 900px) 100vw, 45vw"
          />
        </figure>
      </section>

      <section>
        <h2>What the community does</h2>
        <ul className="does">
          {does.map((d) => (
            <li key={d.title}>
              <Image src={`/photos/${d.photo}.jpg`} alt={d.alt} width={1616} height={1080} sizes="(max-width: 900px) 100vw, 33vw" />
              <h3>{d.title}</h3>
              <p>{d.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Come build with us</h2>
        <p>
          Ask technical questions in Agora&rsquo;s developer Discord. For events in Malaysia, message
          one of the two ambassadors.
        </p>
        <div className="actions">
          <a className="btn btn-primary" href="https://discord.gg/5VuXJM4uaV" rel="noreferrer">
            Join the Agora Discord
          </a>
          <Link className="btn" href="/ambassadors">
            Meet the ambassadors
          </Link>
        </div>
      </section>
    </main>
  );
}
