import { cancelLabel, lineCatalog } from "./constants";
import { tl } from "./format";
import type { Category, Quote, Vendor, WeddingProject } from "./types";

const VAT = 0.2;

export type LineView = {
  code: string;
  label: string;
  required: boolean;
  state: "dahil" | "ekstra" | "eksik" | "gerekmez";
  extra: number | null;
};

export type PricedQuote = {
  quote: Quote;
  vendor: Vendor;
  base: number;
  extras: number;
  tco: number | null;
  unknown: string[];
  rows: LineView[];
};

export function requiredCodes(project: WeddingProject, category: Category): string[] {
  if (category === "mekan") {
    const codes = ["mekan_kullanim", "masa_sandalye"];
    if (project.meal === "yemekli") codes.push("ikram");
    if (project.guestCount >= 80) codes.push("servis_personeli");
    if (project.music !== "yok") codes.push("ses_sistemi");
    if (project.alcohol) codes.push("alkol");
    return codes;
  }
  if (category === "fotograf") {
    const codes = ["cekim"];
    if (project.wantsVideo) codes.push("video");
    if (project.wantsDrone) codes.push("drone");
    if (project.wantsSameDay) codes.push("same_day");
    if (project.photographerCount >= 2) codes.push("ikinci");
    return codes;
  }
  const codes = ["menu", "servis"];
  if (project.alcohol) codes.push("alkol");
  return codes;
}

export function priceQuote(
  project: WeddingProject,
  category: Category,
  quote: Quote,
  vendor: Vendor,
): PricedQuote {
  const required = new Set(requiredCodes(project, category));
  const rows: LineView[] = lineCatalog[category].map((line) => {
    const submitted = quote.lines.find((item) => item.code === line.code);
    const isRequired = required.has(line.code);
    if (!isRequired && !submitted) {
      return {
        code: line.code,
        label: line.label,
        required: false,
        state: "gerekmez",
        extra: null,
      };
    }
    if (!submitted) {
      return {
        code: line.code,
        label: line.label,
        required: isRequired,
        state: "eksik",
        extra: null,
      };
    }
    if (submitted.included) {
      return {
        code: line.code,
        label: line.label,
        required: isRequired,
        state: "dahil",
        extra: null,
      };
    }
    return {
      code: line.code,
      label: line.label,
      required: isRequired,
      state: "ekstra",
      extra: submitted.extraPrice,
    };
  });

  const unknown = rows
    .filter(
      (row) =>
        row.required &&
        (row.state === "eksik" || (row.state === "ekstra" && row.extra === null)),
    )
    .map((row) => row.label);

  const extras = rows.reduce((sum, row) => {
    if (row.state === "ekstra" && row.extra !== null && row.required) return sum + row.extra;
    return sum;
  }, 0);

  const base = quote.vatIncluded ? quote.total : Math.round(quote.total * (1 + VAT));
  const tco = unknown.length === 0 ? base + extras : null;

  return { quote, vendor, base, extras, tco, unknown, rows };
}

function flexibility(quote: Quote): number {
  if (quote.cancelFlexibility === "esnek") return 3;
  if (quote.cancelFlexibility === "orta") return 2;
  return 1;
}

export function recommendation(priced: PricedQuote[]): string {
  if (priced.length === 0) return "Bu kategoride henüz teklif yok.";

  const complete = priced.filter((item) => item.tco !== null);
  if (complete.length === 0) {
    const missing = priced
      .map((item) => `${item.vendor.name}: ${item.unknown.join(", ")}`)
      .join(" ");
    return `Zorunlu satırların hepsi fiyatlanmadığı için gerçek toplam yok. Bir firma önermiyorum. ${missing}`;
  }

  const ranked = [...complete].sort(
    (a, b) => a.tco! - b.tco! || flexibility(b.quote) - flexibility(a.quote),
  );
  const best = ranked[0];
  const cheaperFace = priced
    .filter((item) => item.quote.id !== best.quote.id && item.base < best.base)
    .sort((a, b) => a.base - b.base)[0];

  const sentences: string[] = [];
  if (cheaperFace) {
    sentences.push(
      `${cheaperFace.vendor.name} ilk bakışta ${tl(best.base - cheaperFace.base)} daha düşük bir toplam yazmış.`,
    );
    if (cheaperFace.tco === null) {
      sentences.push(
        `${cheaperFace.unknown.join(", ")} satırında fiyat yok. Gerçek toplam bilinmiyor.`,
      );
    } else if (cheaperFace.tco > best.tco!) {
      sentences.push(
        `Eksik satırlar eklenince ${cheaperFace.vendor.name} ${tl(cheaperFace.tco)} oluyor. ${best.vendor.name} için hesaplanan toplam ${tl(best.tco!)}.`,
      );
    }
  }

  sentences.push(
    `${best.vendor.name} önerilir. Hesaplanan toplam ${tl(best.tco!)}; zorunlu satırlar fiyatlı. İptal koşulu ${cancelLabel[best.quote.cancelFlexibility].toLocaleLowerCase("tr-TR")}.`,
  );
  sentences.push(
    "Bu bir sıralama satışından çıkmadı. KDV hariç tutarlara %20 eklendi; indirimli oran olabilir, vergi görüşü değildir.",
  );
  return sentences.join(" ");
}
