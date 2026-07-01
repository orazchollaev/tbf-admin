/** Dosya yükleme bölüm (menu) ve tip sabitleri — fileApi query parametreleri. */
export const FILE_MENU = {
  team: "team",
  person: "person",
  tournament: "tournament",
  news: "news",
  media: "media",
  about: "about",
  partners: "partners",
  documents: "documents",
} as const;

export const FILE_TYPE = {
  image: "image",
  video: "video",
  file: "document",
} as const;
