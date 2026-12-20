import type { Metadata } from "next";
import Image from "next/image";
import { event, judges, projects, schedule, tracks } from "@/content/event";

export const metadata: Metadata = {
  title: "Physical AI Hackathon Malaysia 2026",
  description: "One Saturday, 68 builders, 33 projects that talk. What happened at our first event.",
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_");

const gallery: { file: string; alt: string }[] = [
  { file: "DSC09771", alt: "The opening briefing, with the event title on screen" },
  { file: "DSC09953", alt: "Three builders working with laptops and a kit" },
  { file: "DSC09877", alt: "Two teammates studying the device together" },
  { file: "DSC00038", alt: "Two teammates laughing during the build session" },
  { file: "DSC09979", alt: "Two people seated opposite each other in a lounge" },
  { file: "DSC00160", alt: "A team of four pitching to the judges" },
  { file: "DSC00157", alt: "A participant demonstrating chest compressions on the floor" },
  { file: "DSC00042", alt: "Two participants posing with hand gestures at a table" },
];

export default function EventPage() {
  return (
    <main className="page">
      <header className="page-head">
        <p className="kicker">{event.dateLabel}</p>
        <h1>{event.title}</h1>
        <p className="lede">
          Agora brought the conversational AI, Espressif brought a brand-new board, AWS lent a room on the 35th floor,
          and GEMOK fed everyone. {event.builders} builders did the rest.
        </p>
        <dl className="facts">
          <div>
            <dt>Builders</dt>
            <dd>{event.builders}</dd>
          </div>
          <div>
            <dt>Projects</dt>
            <dd>{event.projects}</dd>
          </div>
          <div>
            <dt>Hours to build</dt>
            <dd>4.5</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd className="small">{event.venue}</dd>
          </div>
        </dl>
      </header>

      <figure className="wide-photo">
        <Image
          src="/photos/DSC00189.jpg"
          alt="A group posing with three award boards"
          width={1616}
          height={1080}
          preload
          sizes="100vw"
        />
      </figure>

      <section className="split">
        <div>
          <h2>How the day went</h2>
          <ol className="schedule">
            {schedule.map((s) => (
              <li key={s.time}>
                <time>{s.time}</time>
                <span>{s.item}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h2>Three tracks</h2>
          <ul className="tracks">
            {tracks.map((t) => (
              <li key={t.name}>
                <strong>{t.name}</strong>
                <span>{t.brief}</span>
              </li>
            ))}
          </ul>
          <p className="note">Each winning team took home {event.prize}.</p>
        </div>
      </section>

      <section>
        <h2>The day in pictures</h2>
        <ul className="gallery">
          {gallery.map((g) => (
            <li key={g.file}>
              <Image src={`/photos/${g.file}.jpg`} alt={g.alt} width={1616} height={1080} sizes="(max-width: 700px) 100vw, 50vw" />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>All {projects.length} projects</h2>
        {tracks.map((t) => (
          <div key={t.name} className="track-block">
            <h3>{t.name}</h3>
            <ul className="projects">
              {projects
                .filter((p) => p.track === t.name)
                .map((p) => (
                  <li key={p.name} id={slug(p.name)} data-winner={p.winner || undefined}>
                    {p.winner && <span className="badge">Winner</span>}
                    <strong>{p.name}</strong>
                    <span className="team">
                      Team {p.team}
                      {p.members ? `: ${p.members.join(", ")}` : ""}
                    </span>
                    <span>{p.line}</span>
                    <span className="links">
                      {p.repo && (
                        <a className="btn btn-small" href={p.repo} rel="noreferrer">
                          Code
                        </a>
                      )}
                      {p.video && (
                        <a className="btn btn-small" href={p.video} rel="noreferrer">
                          Video
                        </a>
                      )}
                      {p.demo && (
                        <a className="btn btn-small" href={p.demo} rel="noreferrer">
                          Live demo
                        </a>
                      )}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        <p className="note">
          Project details come from the{" "}
          <a href={event.showcase} rel="noreferrer">
            official hackathon showcase
          </a>
          .
        </p>
      </section>

      <section>
        <h2>Judges</h2>
        <ul className="people">
          {judges.map((j) => (
            <li key={j.name}>
              <strong>{j.name}</strong>
              <span>{j.role}</span>
            </li>
          ))}
        </ul>
        <p className="note">With thanks to our partners: {event.partners.join(", ")}.</p>
      </section>
    </main>
  );
}
