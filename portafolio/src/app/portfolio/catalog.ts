export type ExperienceReference = {
  id: string;
  name: string;
  icon: string;
  concept: string;
  applied: string;
  examples: string[];
  versions?: string;
  stack: string[];
  sources: { label: string; url: string }[];
  code: { label: string; url: string }[];
};

export type Topic = "Todos" | "Frontend" | "Backend y datos" | "IA";
export type MediaAsset = {
  title: string;
  url: string;
  kind: "pdf" | "image" | "video";
};
// Only reviewed, same-site assets belong here; never accept a URL from chat or query parameters.
export const mediaAssets: Record<string, MediaAsset> = {
  cvEs: {
    title: "CV 2027 · Español",
    url: "/cv/CV_2027_Donato_Aquino_Barrios.pdf",
    kind: "pdf",
  },
  cvEn: {
    title: "CV 2027 · Inglés",
    url: "/cv/CV_2027_Donato_Aquino_Barrios_EN.pdf",
    kind: "pdf",
  },
};
