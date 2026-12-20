// Photos and parts scattered on the opening desk, and what the community does.

export type DeskPhoto = {
  kind: "photo";
  id: string;
  alt: string;
  // Desktop: left and top as % of the desk, width in vw, tilt in degrees.
  x: number;
  y: number;
  w: number;
  r: number;
  // Phone layout; leave out to hide on phones.
  m?: { x: number; y: number; w: number };
};

export const desk: DeskPhoto[] = [
  {
    kind: "photo",
    id: "DSC00053",
    alt: "Teammates smiling and holding up their working kit",
    x: 2,
    y: 15,
    w: 22,
    r: -6,
    m: { x: -4, y: 10, w: 43 },
  },
  {
    kind: "photo",
    id: "DSC00038",
    alt: "Two teammates laughing during the build session",
    x: 77,
    y: 13,
    w: 20,
    r: 5,
    m: { x: 64, y: 10, w: 41 },
  },
  {
    kind: "photo",
    id: "DSC09953",
    alt: "Three builders smiling at a table with laptops",
    x: 82,
    y: 45,
    w: 20,
    r: -4,
  },
  {
    kind: "photo",
    id: "DSC09877",
    alt: "Two teammates in white shirts looking closely at a handheld device",
    x: -2,
    y: 47,
    w: 19,
    r: 5,
  },
  {
    kind: "photo",
    id: "DSC09886",
    alt: "Two builders testing their device together",
    x: 9,
    y: 78,
    w: 15,
    r: -6,
  },
  {
    kind: "photo",
    id: "DSC00115",
    alt: "A smiling participant holds up the device at the team table",
    x: 77,
    y: 77,
    w: 16,
    r: 4,
  },
];

export const does = [
  {
    title: "We teach",
    body: "Hands-on workshops where you leave with a device that answers when you speak to it. No hardware experience needed.",
    photo: "DSC09773",
    alt: "Participants with laptops facing a slide during the workshop",
  },
  {
    title: "We build together",
    body: "Hackathons with real kits on the table, mentors walking the room and a deadline that makes things ship.",
    photo: "DSC09932",
    alt: "A team at their laptops deep in discussion",
  },
  {
    title: "We show our work",
    body: "Every project gets a pitch, a repo and a place on the showcase, so the next builder starts from where you stopped.",
    photo: "DSC00113",
    alt: "A presenter smiling at the kit in their hand during a pitch",
  },
];
