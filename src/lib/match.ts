import { districtLabel, nearbyDistricts, styleLabel } from "./constants";
import type { Category, Vendor, WeddingProject } from "./types";

export type ScorePart = {
  key: string;
  label: string;
  weight: number;
  score: number;
  reason: string;
};

export type Match = {
  vendor: Vendor;
  total: number;
  parts: ScorePart[];
};

function overlaps(project: WeddingProject, vendor: Vendor): boolean {
  return vendor.busyDates.some(
    (date) => date >= project.dateStart && date <= project.dateEnd,
  );
}

export function scoreVendor(project: WeddingProject, vendor: Vendor): Match {
  const planned =
    project.budget.find((line) => line.category === vendor.category)?.planned ?? 0;
  const capacityOk =
    project.guestCount >= vendor.capacityMin &&
    project.guestCount <= vendor.capacityMax;

  let budgetScore = 3;
  let budgetReason = `Başlangıç fiyatı ${planned.toLocaleString("tr-TR")} TL üzerindeki kategori planının belirgin üstünde.`;
  if (!capacityOk) {
    budgetScore = 6;
    budgetReason = `Kapasite ${vendor.capacityMin}–${vendor.capacityMax} kişi. ${project.guestCount} davetli bu aralığın dışında.`;
  } else if (vendor.startingPrice <= planned) {
    budgetScore = 25;
    budgetReason = "Başlangıç fiyatı bu kategori planının içinde.";
  } else if (vendor.startingPrice <= planned * 1.2) {
    budgetScore = 16;
    budgetReason = "Başlangıç fiyatı planın en fazla %20 üstünde.";
  } else if (vendor.startingPrice <= planned * 1.5) {
    budgetScore = 8;
    budgetReason = "Başlangıç fiyatı planın %20–50 üstünde.";
  }

  let locationScore = 0;
  let locationReason = `${districtLabel[project.district]} hizmet bölgesinde değil.`;
  if (vendor.districts.includes(project.district)) {
    locationScore = 20;
    locationReason = `${districtLabel[project.district]} bölgesinde hizmet veriyor.`;
  } else if (
    vendor.districts.some((district) =>
      nearbyDistricts[project.district].includes(district),
    )
  ) {
    locationScore = 10;
    locationReason = "Seçilen ilçenin komşu hattında hizmet veriyor.";
  }

  let calendarScore = 8;
  let calendarReason = "Takvim teyit edilmedi. Müsaitlik puanı tam verilmedi.";
  if (vendor.calendarConfirmed && overlaps(project, vendor)) {
    calendarScore = 0;
    calendarReason = "İşaretlenen tarih aralığında dolu günü var.";
  } else if (vendor.calendarConfirmed) {
    calendarScore = 15;
    calendarReason = "Firma takviminde bu aralık dolu görünmüyor.";
  }

  const overlap = vendor.styles.filter((style) => project.styles.includes(style));
  const styleScore =
    project.styles.length === 0
      ? 0
      : Math.round((overlap.length / project.styles.length) * 15);
  const styleReason =
    overlap.length === 0
      ? "Seçilen stillerle etiket örtüşmesi yok."
      : `Stil örtüşmesi: ${overlap.map((style) => styleLabel[style]).join(", ")}.`;

  const ratingScore =
    vendor.rating === null ? 5 : Math.round((vendor.rating / 5) * 10);
  const ratingReason =
    vendor.rating === null
      ? "Yorum puanı yok. Nötr puan verildi, ceza uygulanmadı."
      : `Yorum puanı 5 üzerinden ${vendor.rating.toFixed(1)} (${vendor.reviewCount} yorum).`;

  const responseScore =
    vendor.responseHours <= 12 ? 10 : vendor.responseHours <= 24 ? 7 : vendor.responseHours <= 48 ? 4 : 1;
  const responseReason = `Deftere işlenen yanıt süresi ${vendor.responseHours} saat.`;

  let cancelScore = 2.5;
  let cancelReason = "İptal oranı yok. Nötr puan verildi.";
  if (vendor.cancelRate !== null && vendor.cancelRate < 0.05) {
    cancelScore = 5;
    cancelReason = "İptal oranı %5’in altında.";
  } else if (vendor.cancelRate !== null && vendor.cancelRate < 0.12) {
    cancelScore = 3;
    cancelReason = "İptal oranı %5 ile %12 arasında.";
  } else if (vendor.cancelRate !== null) {
    cancelScore = 1;
    cancelReason = "İptal oranı %12’nin üstünde.";
  }

  const parts: ScorePart[] = [
    { key: "butce", label: "Bütçe uyumu", weight: 25, score: budgetScore, reason: budgetReason },
    { key: "lokasyon", label: "Lokasyon", weight: 20, score: locationScore, reason: locationReason },
    { key: "tarih", label: "Tarih", weight: 15, score: calendarScore, reason: calendarReason },
    { key: "stil", label: "Stil", weight: 15, score: styleScore, reason: styleReason },
    { key: "yorum", label: "Yorum", weight: 10, score: ratingScore, reason: ratingReason },
    { key: "yanit", label: "Yanıt süresi", weight: 10, score: responseScore, reason: responseReason },
    { key: "iptal", label: "İptal", weight: 5, score: cancelScore, reason: cancelReason },
  ];

  const total = Math.round(parts.reduce((sum, part) => sum + part.score, 0));
  return { vendor, total, parts };
}

export function rankVendors(
  project: WeddingProject,
  vendors: Vendor[],
  category: Category,
): Match[] {
  return vendors
    .filter((vendor) => vendor.category === category)
    .map((vendor) => scoreVendor(project, vendor))
    .sort((a, b) => b.total - a.total);
}
