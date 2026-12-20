// Facts for the Physical AI Hackathon Malaysia 2026.
// Sources: https://luma.com/wui8rm7g and
// https://hackathon.convoai.club/events/physical-ai-hackathon-malaysia-2026

export type Track = "Best Human-AI Experience" | "Best Innovation" | "Social Impact";

export type Project = {
  name: string;
  team: string;
  track: Track;
  line: string;
  members?: string[];
  repo?: string;
  video?: string;
  demo?: string;
  winner?: boolean;
  photo?: string;
};

export const event = {
  title: "Physical AI Hackathon Malaysia 2026",
  tagline: "Conversational AI meets Physical AI",
  date: "2026-11-28",
  dateLabel: "Saturday, 28 November 2026",
  venue: "AWS Office, Level 35, The Gardens North Tower, Mid Valley City, Kuala Lumpur",
  organiser: "Agora",
  partners: ["Espressif Systems", "Amazon Web Services", "GEMOK"],
  builders: 68,
  buildHours: 4.5,
  projects: 33,
  kits: 40,
  luma: "https://luma.com/wui8rm7g",
  showcase: "https://hackathon.convoai.club/events/physical-ai-hackathon-malaysia-2026",
  prize: "RM1,000 per winning team, USD1,000 in Convo AI credits and the winning Mosaico device",
};

export const schedule: { time: string; item: string }[] = [
  { time: "9:00", item: "Check-in" },
  { time: "9:30", item: "Opening and briefing" },
  { time: "9:45", item: "Tech talks from partners" },
  { time: "10:00", item: "Hands-on workshop: ESP-Mosaico + Agora" },
  { time: "11:00", item: "Build session starts" },
  { time: "12:00", item: "Lunch" },
  { time: "3:30", item: "Build session ends, judges review" },
  { time: "5:00", item: "Finalist pitches" },
  { time: "5:30", item: "Prize giving and closing" },
];

export const tracks: { name: Track; brief: string }[] = [
  {
    name: "Best Human-AI Experience",
    brief:
      "People interacting with AI in the physical world naturally: clear voice, responsive behaviour and a well-designed experience.",
  },
  {
    name: "Best Innovation",
    brief:
      "Originality and technical ingenuity, combining Physical AI, Conversational AI and hardware in ways not commonly seen.",
  },
  {
    name: "Social Impact",
    brief:
      "A meaningful real-world challenge such as safety, accessibility, sustainability or everyday usefulness.",
  },
];

export const judges: { name: string; role: string }[] = [
  { name: "Derek Zheng", role: "Director of GSS and Lead of APAC DevRel, Agora" },
  { name: "Hennessy Solis", role: "Solutions Architect and Developer Evangelist, Agora" },
  { name: "Lyn Ong", role: "Strategic Partnerships, Cradle Fund" },
  { name: "Faiz Hassan", role: "Technology and Innovation, Cradle Fund" },
  { name: "Ter Jing Ng", role: "Associate Solutions Architect, AWS" },
  { name: "Hong Bing Sim", role: "Founder, stealth AI startup" },
  { name: "Uzzair Halim", role: "Chairperson, GEMOK Association Malaysia" },
];

export const projects: Project[] = [
  {
    name: "BiCara",
    team: "The Minions",
    track: "Best Human-AI Experience",
    line: "Sign language to speech and speech to signs on one ESP-Mosaico. It recognises 24 signs.",
    members: ["Eya Hia", "Thin Yati Oo", "Elmutaz Hussain", "Thilak A/L Sundaram"],
    repo: "https://github.com/eyahia1712/BiCara",
    video: "https://www.youtube.com/watch?v=EgpPdyGZdf8",
    winner: true,
    photo: "DSC00184",
  },
  {
    name: "geektar",
    team: "GPIO",
    track: "Best Innovation",
    line: "Strum in the air and get voice coaching based on what you play.",
    members: ["Shi Wei Leong"],
    repo: "https://github.com/S-W-Leong/geektar",
    demo: "https://geektar.vercel.app",
    winner: true,
    photo: "DSC00179",
  },
  {
    name: "SpeakEasy",
    team: "Jerky",
    track: "Social Impact",
    line: "A speaking coach for children aged 4 to 6, with a dashboard for their teacher.",
    members: ["Gerald Lee Ming Han"],
    repo: "https://github.com/mikeyliow/speakeasy-agora26",
    winner: true,
    photo: "DSC00172",
  },
  { name: "Wandee", team: "Banana Group", track: "Best Human-AI Experience", line: "An AI travelling companion. Plan less, explore more.", repo: "https://github.com/nahiphog/AgoraHackathon" },
  { name: "Checkit", team: "Physical Vision", track: "Best Human-AI Experience", line: "Say it. Snap it. Checkit.", members: ["Tan Jin Wei", "Almond Heng", "Tan See Wei"], video: "https://youtu.be/IlWB0skELsU" },
  { name: "Foyer", team: "PandaBear", track: "Best Human-AI Experience", line: "A portable AI front desk for event check-in.", repo: "https://github.com/mariiaivanovacs/Agora_foyer_assistant", video: "https://youtu.be/OnyEaMsyxZo" },
  { name: "ShopCheck", team: "SOLO TEAM 2", track: "Best Human-AI Experience", line: "Voice-led shop inspections.", members: ["Abdul Rahman Auf Azhar"], video: "https://www.youtube.com/shorts/-_FGAQH-oxs" },
  { name: "RondaAi", team: "ESP-O-Nage", track: "Best Human-AI Experience", line: "A hands-free evidence badge for city council officers.", members: ["Adib Afifuddin", "Ahmad Danish Aiman Mahathir"], repo: "https://github.com/Dibolically/RondaAI" },
  { name: "SemakAI", team: "DigiByte", track: "Best Human-AI Experience", line: "A voice-first inspection assistant for city council officers." },
  { name: "nutri", team: "Devself", track: "Best Human-AI Experience", line: "A pocket device that reads the food you pick up, with a voice companion at home.", members: ["Irfan Ali bin Nazri", "Shananth Sankaranarayanan"], video: "https://youtu.be/L4qBeOTKgYg" },
  { name: "Aerocub", team: "Team Big Back", track: "Best Innovation", line: "Tamagotchi for the hopeful.", members: ["Gabe Chew Zhan Hong", "Sarvez Elangovan", "Kar Huan", "Lye Wei Lun"], repo: "https://github.com/Malaysia-Hardware-Hacking-Community/aerocub" },
  { name: "Baymax 2.0", team: "Murtabak", track: "Best Innovation", line: "A nurse for every patient and an assistant for every doctor." },
  { name: "BetweenUs", team: "ShyxSeven", track: "Best Innovation", line: "\u201cI\u2019m fine\u201d isn\u2019t always fine.", members: ["Evan Wilshire"], repo: "https://github.com/KingEvan-notReally/BetweenUs" },
  { name: "GigBuddy", team: "Romeo And Juliet", track: "Best Innovation", line: "A hands-free voice co-pilot for repair technicians.", members: ["Tan Hao Wen", "Lim Jia Le"], repo: "https://github.com/johnnytan5/GigBuddy", demo: "https://gig-buddy-taupe.vercel.app/" },
  { name: "Memora AI", team: "ELIZA", track: "Best Innovation", line: "A bedtime companion that talks people with dementia out of wandering.", members: ["Risikesan Yogeswaran"], video: "https://youtu.be/SlMB1P4ZYPA" },
  { name: "ParcESP", team: "Solo Group 2", track: "Best Innovation", line: "Bee precise. Pack with pride.", members: ["Tan Yi Ann", "Ong Jing Hanz", "Zjion Hong Tan"], repo: "https://github.com/hanzong111/ParcESP" },
  { name: "CapyBox", team: "Sunway ASBG", track: "Best Innovation", line: "A smart box that protects your parcels.", members: ["Zen Ben Teo"], repo: "https://github.com/ZenBen5173/capybox", video: "https://youtu.be/83pySb6Psng" },
  { name: "AWAS", team: "Lentils", track: "Social Impact", line: "A flood and fire safety kiosk.", members: ["Samira Nair Vasu Davan"], repo: "https://github.com/samiranairofficial/awas", video: "https://youtu.be/-F_WWYIxt_w" },
  { name: "Bobby", team: "BitByBit", track: "Social Impact", line: "Don\u2019t die alone.", members: ["Muhamad Imran Bin Khasrin"], repo: "https://github.com/exhazordinary/bobby", video: "https://youtu.be/I2Wk6T3np_A" },
  { name: "CareMate", team: "StraitsTec", track: "Social Impact", line: "A companion for the elderly.", members: ["Mikhail Armanuel"] },
  { name: "Cikgu Mosaico", team: "Solo", track: "Social Impact", line: "A learning companion for children.", members: ["Shee Tze Jin"] },
  { name: "Cuba", team: "Cuba", track: "Social Impact", line: "A light for the walk at night, a voice that reaches family.", members: ["Puvindren Supramaniam"], repo: "https://github.com/rockcacing/myjaga" },
  { name: "DemenCare", team: "Chimichanga", track: "Social Impact", line: "Gentle reminders, trusted support, closer connections.", members: ["Syed Muhammad Haidar", "Mohd Adli Syukri", "Umul Edwin", "Khairul Anam Amat Sidiq"], repo: "https://github.com/FoxlyTenTen/DemenCare", video: "https://youtu.be/AcXYGNIZWSU" },
  { name: "DemenClear", team: "Nefalos", track: "Social Impact", line: "A chest-worn AI companion for a person with dementia.", members: ["Tampraphon Lorattanasane", "Felix Wibowo"], repo: "https://github.com/nefalos-tech/demenclear" },
  { name: "Desk Pet", team: "Hackspressif", track: "Social Impact", line: "A desk companion for body-focused repetitive behaviours.", video: "https://youtu.be/Sv7iORvuK9c" },
  { name: "KOPILOT", team: "AAAAi", track: "Social Impact", line: "A bilingual driving companion for fatigue and dashboard warning lights.", members: ["Muhammad Abqary Nasution", "Aaron John Tan"], repo: "https://github.com/aarntn/Agora-AAAAi" },
  { name: "Little Explorer", team: "Lumo Studio", track: "Social Impact", line: "Animal discoveries become learning adventures with an AI owl." },
  { name: "Mocha Play", team: "Yusuf", track: "Social Impact", line: "A playful companion that responds to real movement.", members: ["Frankie Kok", "Max Saad"], repo: "https://github.com/mazemax/conversational-hardware", video: "https://youtu.be/Rx5mPusFZcY" },
  { name: "MoodTune", team: "Solo Group 1", track: "Social Impact", line: "Hear your mood. See your vibe. Find your rhythm.", members: ["Mohd Gauri"] },
  { name: "Nadi.", team: "Rick Roll", track: "Social Impact", line: "A wearable first-aid coach with fall detection and CPR pacing.", members: ["Nong Harith"], repo: "https://github.com/NongIzzHarith/nadi" },
  { name: "Nostra", team: "Elkatekins", track: "Social Impact", line: "Diabetes screening, as easy as breathing.", members: ["Nufaisah Karimah", "Vita Aurellie Rangkuti"], repo: "https://github.com/ElkaTekins/NOSTRA", video: "https://youtu.be/przlS96hLWQ" },
  { name: "Pothole Spotter", team: "Dory Fish", track: "Social Impact", line: "An AI dashcam that spots potholes and streams the evidence live over Agora.", members: ["Tham Kai Ming", "Razi", "Lee Jun Cong"] },
  { name: "SIGNAL", team: "Memoraa", track: "Social Impact", line: "A counter-top assistant for Malaysian Sign Language.", members: ["Roslan"], repo: "https://github.com/LatentOtto/signal-bim", video: "https://youtu.be/au6ejiSo4kY" },
];

export const ambassadors = [
  {
    slug: "nathan-hor",
    name: "Nathan Hor",
    role: "Agora Ambassador, Malaysia",
    line: "Creative technologist and applied AI engineer. Co-founder of Fovea.",
    site: "https://nathanhor.com",
    github: "https://github.com/NathanHor22",
    linkedin: "https://www.linkedin.com/in/nathan-hor/",
  },
  {
    slug: "nigel-tan",
    name: "Nigel Tan",
    role: "Agora Ambassador, Malaysia",
    line: "Designs computer chips. Semiconductor engineer and AI researcher.",
    site: "https://tanjinchun.com",
    github: "https://github.com/jinchuntan",
    linkedin: "https://www.linkedin.com/in/tanjinchun/",
  },
];
