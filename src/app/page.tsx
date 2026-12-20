import { promises as fs } from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import "./home.css";
import { Motion, Reel, Reveal } from "@/components/Motion";
import Bench from "@/components/Bench";
import PhotoDesk from "@/components/PhotoDesk";
import type { Manifest } from "@/components/types";
import { desk, does } from "@/content/community";
import { ambassadors, event, projects, tracks } from "@/content/event";
import { MODEL_PARTS } from "@/content/parts";

async function loadManifests(): Promise<Manifest[]> {
  "use cache";
  const dir = path.join(process.cwd(), "public", "models");
  const out: Manifest[] = [];
  for (const part of MODEL_PARTS) {
    try {
      await fs.access(path.join(dir, `${part}.glb`));
      const raw = await fs.readFile(path.join(dir, `${part}.json`), "utf8");
      out.push({ ...(JSON.parse(raw) as Manifest), part });
    } catch {
      // The model for this part has not been exported yet.
    }
  }
  return out;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_");

export default async function Home() {
  const manifests = await loadManifests();
  const winners = projects.filter((p) => p.winner);

  return (
    <main>
      <Motion />
      <div className="arrival">
        <PhotoDesk items={desk} />
        <div className="film community">
          <Reel name="community" />
          <div className="film-title">
            <p className="kicker">Who we are</p>
            <h2 id="about-title" className="display">
              <Reveal>People who make machines listen.</Reveal>
            </h2>
          </div>
        </div>
      </div>

      <section className="home-section" id="about" aria-labelledby="about-title">
        <div className="split">
          <div>
            <h3 className="display"><Reveal>Agora Community Malaysia</Reveal></h3>
            <p className="lede">
              We&rsquo;re a volunteer community of developers, students, engineers and founders in Malaysia. We
              run workshops and hackathons, share what we make, and help each other get a first device talking.
            </p>
          </div>
          <div className="agora-note">
            <h3>What Agora is</h3>
            <p>
              Agora carries live voice and video between apps and devices. We use its Conversational AI Engine to
              build devices that can listen, reply out loud and let you interrupt them mid-sentence.
            </p>
            <a
              className="btn"
              href="https://www.agora.io/en/products/conversational-ai-engine/"
              rel="noreferrer"
            >
              Agora Conversational AI
            </a>
          </div>
        </div>

        <h3 className="section-sub">What we do</h3>
        <ul className="does">
          {does.map((d) => (
            <li key={d.title}>
              <Image
                src={`/photos/${d.photo}.jpg`}
                alt={d.alt}
                width={1616}
                height={1080}
                sizes="(max-width: 900px) 100vw, 33vw"
              />
              <h3>{d.title}</h3>
              <p>{d.body}</p>
            </li>
          ))}
        </ul>
      </section>
      <section id="hackathon" aria-labelledby="hackathon-title">
        <div className="film building">
          <Reel name="building" />
          <div className="film-title">
            <p className="kicker">Our first event</p>
            <h2 id="hackathon-title" className="display"><Reveal>{event.title}</Reveal></h2>
            <p className="film-caption">28 November 2026 · AWS Office, Kuala Lumpur</p>
          </div>
        </div>
        <div className="home-section recap">
          <p className="lede">
            Everyone started with the same ESP-Mosaico kit and had four and a half hours to build
            something that could talk back.
          </p>
          <dl className="facts">
            {[
              ["Builders", event.builders],
              ["Projects", event.projects],
              ["Hours to build", event.buildHours],
              ["Tracks", tracks.length],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <span className="visually-hidden">{value}</span>
                  <span aria-hidden="true">{value}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <Bench manifests={manifests} />
        <div className="film demos">
          <Reel name="demos" />
          <div className="film-title">
            <p className="kicker">Live demos</p>
            <h3 className="display"><Reveal>What we built</Reveal></h3>
          </div>
        </div>
      </section>

      <section className="home-section winners" aria-labelledby="winners-title">
        <p className="kicker">One winner per track</p>
        <h2 id="winners-title" className="display">
          <Reveal>Meet the winning teams</Reveal>
        </h2>
        <ul>
          {winners.map((w) => (
            <li key={w.name}>
              <Link href={`/event#${slug(w.name)}`}>
                <Image
                  src={`/photos/${w.photo}.jpg`}
                  alt={`Team ${w.team} with their ${w.track} award`}
                  width={1616}
                  height={1080}
                  sizes="(max-width: 900px) 100vw, 33vw"
                />
                <span className="track">{w.track}</span>
                <strong>{w.name}</strong>
                <span>Team {w.team}</span>
                <span>{w.line}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="actions">
          <Link className="btn btn-primary" href="/event">
            See all {event.projects} projects
          </Link>
        </div>
      </section>

      <section className="home-section" aria-labelledby="join-title">
        <div className="split feature">
          <div>
            <p className="kicker">Get involved</p>
            <h2 id="join-title" className="display">
              <Reveal>Come build with us.</Reveal>
            </h2>
            <p className="lede">
              Message either of our volunteer ambassadors to run a workshop, bring Agora to your campus or ask
              about our next event.
            </p>
            <div className="actions">
              <a className="btn" href="https://discord.gg/5VuXJM4uaV" rel="noreferrer">
                Join the Agora Discord
              </a>
            </div>
          </div>
          <Image
            src="/photos/DSC00189.jpg"
            alt="The hackathon community together with the three winning teams"
            width={1616}
            height={1080}
            sizes="(max-width: 900px) 100vw, 45vw"
          />
        </div>
        <ul className="roster">
          {ambassadors.map((a) => (
            <li key={a.slug}>
              <h3>{a.name}</h3>
              <p className="kicker">{a.role}</p>
              <p>{a.line}</p>
              <div className="actions">
                <a className="btn btn-primary" href={a.linkedin} rel="noreferrer">
                  LinkedIn
                </a>
                <Link className="btn" href={`/ambassadors#${a.slug}`}>
                  More about {a.name.split(" ")[0]}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
