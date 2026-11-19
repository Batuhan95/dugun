import { districtLabel, weddingTypeLabel } from "./constants";
import type { Category, WeddingProject } from "./types";

/**
 * Kurucu fiyat defteri. Kasım 2026 taslağı.
 * Gerçekleşmiş rezervasyon verisi yoktur. Piyasa ortalaması değildir.
 */

const districtFactor = {
  cesme: 1.05,
  alacati: 1.12,
  urla: 1,
  seferihisar: 0.92,
  foca: 0.88,
  merkez: 0.8,
} as const;

const venueBase = {
  cesme: 200_000,
  alacati: 240_000,
  urla: 160_000,
  seferihisar: 130_000,
  foca: 120_000,
  merkez: 70_000,
} as const;

const venuePerGuest = {
  cesme: 850,
  alacati: 950,
  urla: 650,
  seferihisar: 500,
  foca: 480,
  merkez: 250,
} as const;

const typeFactor = {
  kir: 1,
  sahil: 1.08,
  otel: 1.12,
  salon: 0.45,
  destination: 1.2,
} as const;

export type Season = "peak" | "shoulder" | "low";

export function monthOf(iso: string): number {
  return Number(iso.slice(5, 7));
}

export function seasonOf(month: number): Season {
  if (month >= 6 && month <= 9) return "peak";
  if (month === 4 || month === 5 || month === 10) return "shoulder";
  return "low";
}

const seasonFactor: Record<Season, number> = {
  peak: 1,
  shoulder: 0.86,
  low: 0.72,
};

export function seasonLabel(season: Season): string {
  if (season === "peak") return "yüksek sezon";
  if (season === "shoulder") return "ara sezon";
  return "düşük sezon";
}

export function projectSeason(project: WeddingProject): {
  season: Season;
  spanned: boolean;
} {
  const start = seasonOf(monthOf(project.dateStart));
  const end = seasonOf(monthOf(project.dateEnd));
  const rank = { low: 0, shoulder: 1, peak: 2 };
  const season = rank[end] > rank[start] ? end : start;
  return { season, spanned: start !== end };
}

export type Band = {
  low: number;
  mid: number;
  high: number;
  basis: string;
};

function clampBand(low: number, mid: number, high: number): {
  low: number;
  mid: number;
  high: number;
} {
  const orderedLow = Math.min(low, mid, high);
  const orderedHigh = Math.max(low, mid, high);
  const orderedMid = Math.min(Math.max(mid, orderedLow), orderedHigh);
  return { low: orderedLow, mid: orderedMid, high: orderedHigh };
}

export function bandFor(project: WeddingProject, category: Category): Band {
  const { season, spanned } = projectSeason(project);
  const seasonText = seasonLabel(season);
  const spanNote = spanned ? " Tarih aralığı iki sezona yayıldığı için yüksek olan kullanıldı." : "";
  const dayNote = project.weekend ? "Hafta sonu." : "Hafta içi katsayısı uygulandı.";
  const place = project.district;

  if (category === "mekan") {
    const factor =
      districtFactor[place] *
      typeFactor[project.weddingType] *
      seasonFactor[season] *
      (project.weekend ? 1 : 0.84);
    const base = venueBase[place];
    const per = venuePerGuest[place];
    const guests = project.guestCount;
    const raw = clampBand(
      (base * 0.7 + per * 0.7 * guests) * factor,
      (base + per * guests) * factor,
      (base * 1.35 + per * 1.45 * guests) * factor,
    );
    return {
      ...raw,
      basis: `Mekan bandı: ${districtLabel[place]}, ${weddingTypeLabel[project.weddingType]}, ${seasonText}. ${dayNote}${spanNote} Kurucu defteri, piyasa iddiası değil.`,
    };
  }

  if (category === "ikram") {
    const perPerson = project.alcohol
      ? { low: 950, mid: 1300, high: 1850 }
      : project.meal === "kokteyl"
        ? { low: 450, mid: 700, high: 1100 }
        : { low: 800, mid: 1150, high: 1600 };
    const factor = districtFactor[place] * seasonFactor[season];
    const guests = project.guestCount;
    const mealName = project.meal === "kokteyl" ? "kokteyl" : "yemekli";
    const alcoholName = project.alcohol ? "alkollü" : "alkolsüz";
    return {
      low: perPerson.low * guests * factor,
      mid: perPerson.mid * guests * factor,
      high: perPerson.high * guests * factor,
      basis: `İkram bandı: ${guests} davetli, ${mealName}, ${alcoholName}, ${seasonText}, ilçe katsayısı ${districtFactor[place]}.${spanNote} Kurucu defteri, piyasa iddiası değil.`,
    };
  }

  let low = 45_000;
  let mid = 75_000;
  let high = 160_000;
  const adders: string[] = ["8 saatlik çekim tabanı"];
  if (project.wantsVideo) {
    low += 20_000;
    mid += 35_000;
    high += 55_000;
    adders.push("video");
  }
  if (project.wantsDrone) {
    low += 10_000;
    mid += 18_000;
    high += 30_000;
    adders.push("drone");
  }
  if (project.photographerCount >= 2) {
    low += 15_000;
    mid += 22_000;
    high += 40_000;
    adders.push("ikinci fotoğrafçı");
  }
  if (project.wantsSameDay) {
    low += 8_000;
    mid += 15_000;
    high += 25_000;
    adders.push("aynı gün kurgu");
  }
  if (project.guestCount > 250) {
    mid += 8_000;
    high += 15_000;
    adders.push("250 üstü davetli");
  }
  if (season === "peak") {
    mid *= 1.05;
    high *= 1.08;
    adders.push("yüksek sezon");
  }
  return {
    low,
    mid,
    high,
    basis: `Fotoğraf bandı: ${adders.join(", ")}. Çekim süresi ${project.photoHours} saat. Kurucu defteri, piyasa iddiası değil.`,
  };
}
