// Community stories attached to each selectable part of the kit, and the
// route one spoken sentence takes through the hardware.

// The box and cable model (public/models/kit.glb) is left off the bench so the device stays the subject.
export const MODEL_PARTS = ["host_shell", "host_boards", "camera", "interaction"] as const;

export type Story = {
  title: string;
  body: string;
  photo?: string;
  photoAlt?: string;
  projects?: string[];
};

// Keyed by the group name used in the Blender files.
export const stories: Record<string, Story> = {
  host_glass: {
    title: "The screen everyone crowded around",
    body: "A 2.16 inch AMOLED touch display. On the day it showed sign-language cards at one table and a pothole count at another.",
    photo: "DSC00008",
    photoAlt: "An ESP-Mosaico running the SignBridge app at a team table",
    projects: ["BiCara", "Pothole Spotter"],
  },
  host_amoled: {
    title: "480 by 480 pixels of feedback",
    body: "The panel behind the glass. It is the layer that lights up: 480 by 480 pixels, each one its own tiny lamp.",
    photo: "DSC09876",
    photoAlt: "The camera app running on the ESP-Mosaico display",
  },
  host_coreboard: {
    title: "Where the conversation happens",
    body: "The ESP32-S31, the microphone, the audio codec and the amplifier all live on this board. This is the board a voice passes through on its way to Agora and back.",
    photo: "DSC09953",
    photoAlt: "Three builders smiling at a table with laptops",
    projects: ["SpeakEasy", "geektar", "GigBuddy", "KOPILOT", "Nadi."],
  },
  host_baseboard: {
    title: "The board that makes it modular",
    body: "Two sockets, left and right. Plug in a camera or a sensor board and the device finds out what it has become.",
    photo: "DSC09881",
    photoAlt: "A participant photographing the assembled kit",
  },
  host_speaker: {
    title: "The agent's voice",
    body: "A small oval speaker. It coached children through their first sentences, talked a guitarist through a chord and paced chest compressions.",
    photo: "DSC00157",
    photoAlt: "A participant demonstrating chest compressions on the floor",
    projects: ["SpeakEasy", "geektar", "Nadi."],
  },
  host_battery: {
    title: "Just enough power to leave the desk",
    body: "A 65 mAh cell, about the size of a fingernail, keeps the device alive when the cable comes out.",
  },
  host_shell_front: {
    title: "Forty-five millimetres square",
    body: "The whole computer fits in a palm. Up to forty kits were on the tables, and the room handed in 33 projects by half past three.",
    photo: "DSC09877",
    photoAlt: "Two teammates studying the device together",
  },
  host_keys: {
    title: "Hold to talk",
    body: "Three orange keys. A long press on the top one starts a conversation, which is how most demos began.",
    photo: "DSC09874",
    photoAlt: "The ESP-Mosaico held in two hands, showing its key guide on screen",
  },
  host_backplate: {
    title: "Four screws and four magnets",
    body: "The back plate comes off with four screws and has pockets for four small magnets.",
  },
  camera: {
    title: "The camera that gave the agent eyes",
    body: "It plugs into the left side and flips to face you or the world. The winning project used it to read sign language.",
    photo: "DSC00184",
    photoAlt: "The Best Human-AI Experience winners with their award board",
    projects: ["BiCara", "Pothole Spotter", "SIGNAL", "Checkit", "nutri"],
  },
  interaction: {
    title: "Lights, touch and a motion sensor",
    body: "The board on the right: LEDs, two touch keys, a light sensor, infrared and a motion detector that notices when someone walks up.",
    photo: "DSC00053",
    photoAlt: "Three teammates smiling, one holding up the lit kit",
  },
  kit: {
    title: "Opened at 11 in the morning",
    body: "An orange honeycomb tray, a quick-start card and a cable. The workshop at 10 covered the basics, and the build started at 11.",
    photo: "DSC09868",
    photoAlt: "An opened ESP-Mosaico box with a welcome card and orange tray",
  },
};

export function storyFor(group: string): Story | undefined {
  if (stories[group]) return stories[group];
  const prefix = Object.keys(stories).find((k) => group.startsWith(k));
  return prefix ? stories[prefix] : undefined;
}

export type RouteStep = {
  id: string;
  title: string;
  body: string;
  // Matched against component part numbers / labels / object names in the model manifests.
  match: string[];
  cloud?: boolean;
};

export const voiceRoute: RouteStep[] = [
  {
    id: "mic",
    title: "You say something",
    body: "One microphone beside the USB-C port picks up your voice through a pinhole in the case.",
    match: ["LMA2718", "mic"],
  },
  {
    id: "codec",
    title: "Sound becomes numbers",
    body: "The ES8311 codec samples the microphone 16,000 times a second and hands the audio to the processor.",
    match: ["ES8311", "codec"],
  },
  {
    id: "soc",
    title: "The chip cleans it up",
    body: "The ESP32-S31 removes the echo of its own speaker and packs your voice into small packets.",
    match: ["ESP32-S31", "soc"],
  },
  {
    id: "antenna",
    title: "Out over Wi-Fi",
    body: "A ceramic antenna the size of a grain of rice sends the packets to the nearest Agora edge.",
    match: ["KH-3216", "antenna"],
  },
  {
    id: "cloud",
    title: "Agora listens, thinks and answers",
    body: "On Agora's real-time network, the Conversational AI Engine turns speech into text, asks a language model, and turns the answer back into speech. You can interrupt it mid-sentence.",
    match: ["KH-3216", "antenna"],
    cloud: true,
  },
  {
    id: "amp",
    title: "The answer comes back",
    body: "The codec turns the reply into an analogue signal and the NS4150B amplifier gives it enough power to move a speaker.",
    match: ["NS4150", "amp"],
  },
  {
    id: "speaker",
    title: "The device speaks",
    body: "Agora’s network exists to keep that round trip short enough to feel like a conversation.",
    match: ["speaker"],
  },
];
