import { rawTracks } from "./catalog";

export type Track = {
  id: number;
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  style: string;
  keyName: string;
  mode: "Maior" | "Menor" | "Dominante" | "Não informado";
  bpm: number | null;
  level: "Iniciante" | "Intermediário" | "Avançado" | "Não informado";
  color: string;
};

type ParsedKey = {
  keyName: string;
  mode: Track["mode"];
};

const explicitKeyPatterns = [
  /(?:\bkey\s+(?:of\s+)?|\bin\s+)([A-G])\s*([#b♯♭]?)(?:\s*(major|minor|maj|min|m7|maj7|m(?!ajor)|7|dorian|mixolydian|aeolian))?/i,
  /(?:^|[^A-Za-z0-9])([A-G])\s*([#b♯♭]?)\s*(m7|maj7|minor|major|maj|min|m|7|dorian|mixolydian|aeolian)(?=$|[^A-Za-z0-9])/i,
  /\b([A-G])\s*([#b♯♭]?)\s+(blues)\b/i,
  /\(([A-G])\s*([#b♯♭]?)\s+\d{2,3}(?:\.\d+)?\s*bpm\)/i,
];

function normalizeKey(note: string, accidental: string) {
  const raw = `${note.toUpperCase()}${accidental.replace("♯", "#").replace("♭", "b")}`;
  const enharmonic: Record<string, string> = {
    "C#": "C♯",
    "Db": "C♯",
    "D#": "E♭",
    "Eb": "E♭",
    "F#": "F♯",
    "Gb": "F♯",
    "G#": "A♭",
    "Ab": "A♭",
    "A#": "B♭",
    "Bb": "B♭",
  };
  return enharmonic[raw] ?? raw;
}

function inferMode(quality: string | undefined, title: string, style: string): Track["mode"] {
  const descriptor = quality?.toLowerCase() ?? "";
  if (/minor|\bmin\b|^m7?$|dorian|aeolian/.test(descriptor)) return "Menor";
  if (/^7$|blues|mixolydian|dominant/.test(descriptor)) return "Dominante";
  if (/major|maj/.test(descriptor)) return "Maior";
  if (/minor|\b[A-G][#b♯♭]?m(?:7)?\b|dorian|aeolian/i.test(title)) return "Menor";
  if (/blues|mixolydian|dominant/i.test(title) || style === "Blues") return "Dominante";
  return "Maior";
}

function parseKey(title: string, style: string): ParsedKey {
  const metadataTitle = title.replace(/#[A-Za-z][A-Za-z0-9_]*/g, "");
  for (const pattern of explicitKeyPatterns) {
    const match = metadataTitle.match(pattern);
    if (match) {
      return {
        keyName: normalizeKey(match[1], match[2] ?? ""),
        mode: inferMode(match[3], title, style),
      };
    }
  }
  return { keyName: "Não informada", mode: "Não informado" };
}

function inferBpm(title: string) {
  const match = title.match(/(\d{2,3}(?:\.\d+)?)\s*bpm/i);
  return match ? Math.round(Number(match[1])) : null;
}

export const tracks: Track[] = rawTracks.map((track, index) => {
  const bpm = inferBpm(track.title);
  const parsedKey = parseKey(track.title, track.style);
  return {
    ...track,
    id: index + 1,
    ...parsedKey,
    bpm,
    level: bpm === null ? "Não informado" : bpm < 85 ? "Iniciante" : bpm < 125 ? "Intermediário" : "Avançado",
  };
});

export const styleOptions = Array.from(new Set(tracks.map((track) => track.style)));
export const keyOptions = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B", "Não informada"];
