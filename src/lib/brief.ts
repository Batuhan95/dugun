import {
  categoryLabel,
  districtLabel,
  mealLabel,
  musicLabel,
  styleLabel,
  weddingTypeLabel,
} from "./constants";
import { tarih, tl } from "./format";
import type { Category, WeddingProject } from "./types";

export function buildBrief(project: WeddingProject, category: Category): string {
  const planned = project.budget.find((line) => line.category === category);
  const styles = project.styles.map((style) => styleLabel[style]).join(" / ");
  const photo = [
    `${project.photoHours} saat fotoğraf`,
    project.wantsVideo ? "video" : null,
    project.wantsDrone ? "drone" : null,
    project.wantsSameDay ? "aynı gün kurgu" : null,
    `${project.photographerCount} fotoğrafçı`,
  ]
    .filter(Boolean)
    .join(", ");

  return [
    `${project.guestCount} kişilik düğün.`,
    `İzmir / ${districtLabel[project.district]}.`,
    `${tarih(project.dateStart)} – ${tarih(project.dateEnd)}.`,
    `${weddingTypeLabel[project.weddingType]}. Stil: ${styles}.`,
    `${mealLabel[project.meal]}. ${project.alcohol ? "Alkol var." : "Alkol yok."}`,
    `Müzik: ${musicLabel[project.music]}.`,
    `Fotoğraf beklentisi: ${photo}.`,
    `${categoryLabel[category]} planı: ${planned ? tl(planned.planned) : "yok"}. Bu rakam kurucu fiyat defteridir.`,
    "Teklifte toplam, KDV, dahil olanlar, hariç olanlar, ekstra fiyat, kapora, iptal ve tarih değişikliği ayrı yazılsın.",
  ].join("\n");
}
