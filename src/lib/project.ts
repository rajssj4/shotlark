export type Layout = "portrait" | "editorial" | "bold" | "blank";
export type Format =
  | "iphone69"
  | "iphone65"
  | "iphone61_portrait"
  | "iphone61_landscape"
  | "iphone61_plus_portrait"
  | "iphone61_plus_landscape"
  | "iphone63_portrait"
  | "iphone63_landscape"
  | "iphone_preview_portrait"
  | "iphone_preview_landscape"
  | "android"
  | "ipad"
  | "ipad129_portrait"
  | "ipad129_landscape"
  | "ipad13_portrait"
  | "ipad13_landscape"
  | "ipad_preview_portrait"
  | "ipad_preview_landscape";
export type Shot = {
  id: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  background: string;
  foreground: string;
  accent: string;
  layout: Layout;
  fontSize: number;
  deviceScale: number;
  frame: boolean;
  image: string | null;
  demo: number;
  screenshotFit?: "contain" | "cover";
  screenshotBackground?: string;
};
export type Project = {
  version: 1;
  name: string;
  format: Format;
  shots: Shot[];
};
export const formats = {
  iphone69: {
    name: "iPhone 6.9 inch",
    label: "iPhone · 6.9 inch",
    width: 1320,
    height: 2868,
  },
  iphone65: {
    name: "iPhone 6.5 inch",
    label: "iPhone · 6.5 inch",
    width: 1242,
    height: 2688,
  },
  iphone61_portrait: {
    name: "iPhone 6.1 inch",
    label: "iPhone 6.1 inch · portrait",
    width: 1179,
    height: 2556,
  },
  iphone61_landscape: {
    name: "iPhone 6.1 inch landscape",
    label: "iPhone 6.1 inch · landscape",
    width: 2556,
    height: 1179,
  },
  iphone61_plus_portrait: {
    name: "iPhone 6.1 inch alternate",
    label: "iPhone 6.1 inch · alternate portrait",
    width: 1206,
    height: 2622,
  },
  iphone61_plus_landscape: {
    name: "iPhone 6.1 inch alternate landscape",
    label: "iPhone 6.1 inch · alternate landscape",
    width: 2622,
    height: 1206,
  },
  iphone63_portrait: {
    name: "iPhone 6.3 inch",
    label: "iPhone 6.3 inch · portrait",
    width: 1206,
    height: 2622,
  },
  iphone63_landscape: {
    name: "iPhone 6.3 inch landscape",
    label: "iPhone 6.3 inch · landscape",
    width: 2622,
    height: 1206,
  },
  iphone_preview_portrait: {
    name: "iPhone app preview",
    label: "iPhone app preview · portrait",
    width: 886,
    height: 1920,
  },
  iphone_preview_landscape: {
    name: "iPhone app preview landscape",
    label: "iPhone app preview · landscape",
    width: 1920,
    height: 886,
  },
  android: {
    name: "Android",
    label: "Android · portrait",
    width: 1080,
    height: 1920,
  },
  ipad: {
    name: "iPad",
    label: "iPad · 13 inch",
    width: 2048,
    height: 2732,
  },
  ipad129_portrait: {
    name: "iPad 12.9 inch",
    label: "iPad 12.9 inch · portrait",
    width: 2048,
    height: 2732,
  },
  ipad129_landscape: {
    name: "iPad 12.9 inch landscape",
    label: "iPad 12.9 inch · landscape",
    width: 2732,
    height: 2048,
  },
  ipad13_portrait: {
    name: "iPad 13 inch alternate",
    label: "iPad 13 inch · alternate portrait",
    width: 2064,
    height: 2752,
  },
  ipad13_landscape: {
    name: "iPad 13 inch alternate landscape",
    label: "iPad 13 inch · alternate landscape",
    width: 2752,
    height: 2064,
  },
  ipad_preview_portrait: {
    name: "iPad app preview",
    label: "iPad app preview · portrait",
    width: 1200,
    height: 1600,
  },
  ipad_preview_landscape: {
    name: "iPad app preview landscape",
    label: "iPad app preview · landscape",
    width: 1600,
    height: 1200,
  },
};
export const palettes = [
  { name: "Sunday paper", background: "#eee9db", foreground: "#273d35", accent: "#acbb86" },
  { name: "After hours", background: "#263d36", foreground: "#f1eddd", accent: "#d4e596" },
  { name: "Hot off the press", background: "#ed6746", foreground: "#33221d", accent: "#ffe6ac" },
  { name: "Blue note", background: "#dce6f2", foreground: "#244bc1", accent: "#aac5e9" },
  { name: "Butter club", background: "#eee9a4", foreground: "#453f25", accent: "#c3bf6b" },
  { name: "Lilac hour", background: "#e3dcf0", foreground: "#483763", accent: "#b1a0ce" },
];
export const layouts: { id: Layout; name: string; description: string }[] = [
  { id: "editorial", name: "The editorial", description: "A little character. A lot of presence." },
  { id: "portrait", name: "The classic", description: "Clear, confident, beautifully simple." },
  { id: "bold", name: "The statement", description: "Big words. Bigger first impression." },
  { id: "blank", name: "Blank screen", description: "Just your screenshot. Sized for the store." },
];
export function createShot(id: string, index = 0): Shot {
  return {
    id,
    title: ["A little less rush.\nA little more you.", "Small rituals.\nWonderful days.", "Find your\nkind of balance.", "Look at you,\ngrowing."][index % 4],
    subtitle: ["Make space for what makes you feel good.", "Build a rhythm that feels like you.", "Good things happen at your own pace.", "Every small step is worth celebrating."][index % 4],
    eyebrow: ["YOUR DAY, REIMAGined", "LITTLE THINGS, BIG DIFFERENCE", "AT YOUR OWN PACE", "PROGRESS OVER PERFECTION"][index % 4],
    ...palettes[index % palettes.length],
    layout: index === 2 ? "bold" : "editorial",
    fontSize: 57,
    deviceScale: 100,
    frame: true,
    image: null,
    demo: index % 3,
    screenshotFit: "contain",
    screenshotBackground: "#ffffff",
  };
}
export const initialProject: Project = {
  version: 1,
  name: "Sunday — a softer kind of day",
  format: "iphone",
  shots: Array.from({ length: 4 }, (_, i) => createShot(`sunday-${i + 1}`, i)),
};
const color = (s: unknown) => typeof s === "string" && /^#[\da-f]{6}$/i.test(s);
const bounded = (value: unknown, min: number, max: number) =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max;
export function isProject(value: unknown): value is Project {
  if (!value || typeof value !== "object") return false;
  const p = value as Project;
  return (
    p.version === 1 &&
    typeof p.name === "string" &&
    p.name.length <= 100 &&
    Object.hasOwn(formats, p.format) &&
    Array.isArray(p.shots) &&
    p.shots.length > 0 &&
    p.shots.length <= 10 &&
    new Set(p.shots.map((s) => s?.id)).size === p.shots.length &&
    p.shots.every(
      (s) =>
        s &&
        typeof s.id === "string" &&
        /^[a-zA-Z0-9-]{1,64}$/.test(s.id) &&
        typeof s.title === "string" &&
        s.title.length <= 100 &&
        typeof s.subtitle === "string" &&
        s.subtitle.length <= 150 &&
        typeof s.eyebrow === "string" &&
        s.eyebrow.length <= 50 &&
        color(s.background) &&
        color(s.foreground) &&
        color(s.accent) &&
        layouts.some((l) => l.id === s.layout) &&
        bounded(s.fontSize, 35, 76) &&
        bounded(s.deviceScale, 65, 115) &&
        bounded(s.demo, 0, 2) &&
        Number.isInteger(s.demo) &&
        typeof s.frame === "boolean" &&
        (s.screenshotFit === undefined ||
          s.screenshotFit === "contain" ||
          s.screenshotFit === "cover") &&
        (s.screenshotBackground === undefined ||
          color(s.screenshotBackground)) &&
        (s.image === null ||
          (typeof s.image === "string" &&
            s.image.length <= 15_000_000 &&
            /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(
              s.image,
            ))),
    )
  );
}
export function wrapText(text: string, maxCharacters: number): string[] {
  return text.split("\n").flatMap((paragraph) => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      if (line && `${line} ${word}`.length > maxCharacters) {
        lines.push(line);
        line = "";
      }
      if (word.length > maxCharacters) {
        if (line) {
          lines.push(line);
          line = "";
        }
        for (let i = 0; i < word.length; i += maxCharacters) {
          const part = word.slice(i, i + maxCharacters);
          if (part.length === maxCharacters) lines.push(part);
          else line = part;
        }
      } else line += (line ? " " : "") + word;
    }
    if (line || !lines.length) lines.push(line);
    return lines;
  });
}
