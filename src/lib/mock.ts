import { buildBudget } from "./budget";
import { buildBrief } from "./brief";
import { lineCatalog } from "./constants";
import { vendors } from "./seed";
import type { Category, Quote, QuoteLine, Rfq, Store, WeddingProject } from "./types";

const projectId = "ornek-cesme-2027";

function exampleProject(): WeddingProject {
  const draft: WeddingProject = {
    id: projectId,
    coupleName: "Deniz ve Kerem",
    phone: "5550000000",
    district: "cesme",
    dateStart: "2027-09-11",
    dateEnd: "2027-09-11",
    guestCount: 300,
    budgetTotal: 1_500_000,
    flexPercent: 10,
    weddingType: "kir",
    styles: ["modern", "minimal"],
    alcohol: false,
    meal: "yemekli",
    music: "dj",
    weekend: true,
    photoHours: 8,
    wantsVideo: true,
    wantsDrone: true,
    wantsSameDay: false,
    photographerCount: 2,
    priorities: ["mekan", "ikram", "fotograf"],
    budget: [],
    reforecastNote: null,
    createdAt: "2026-12-01T09:00:00.000Z",
  };
  const budget = buildBudget(draft);
  return { ...draft, budget: budget.lines, reforecastNote: budget.note };
}

function quoteLines(
  category: Category,
  included: string[],
  extras: Record<string, number | null> = {},
): QuoteLine[] {
  return lineCatalog[category].map((line) => {
    if (included.includes(line.code)) return { code: line.code, included: true, extraPrice: null };
    return {
      code: line.code,
      included: false,
      extraPrice: line.code in extras ? extras[line.code] : null,
    };
  });
}

function quote(
  id: string,
  rfqId: string,
  vendorId: string,
  total: number,
  lines: QuoteLine[],
  cancelFlexibility: Quote["cancelFlexibility"],
): Quote {
  return {
    id,
    rfqId,
    vendorId,
    total,
    vatIncluded: true,
    depositRate: 30,
    paymentSchedule: "Kapora imzada, kalan düğünden 30 gün önce",
    cancelFlexibility,
    dateChangePolicy: "Aynı sezon içinde bir kez tarih kaydırılabilir.",
    serviceHours: 8,
    deliveryDays: null,
    notes: "",
    lines,
    createdAt: "2026-12-02T09:00:00.000Z",
  };
}

export function mockStore(): Store {
  const project = exampleProject();
  const rfqs: Rfq[] = [
    {
      id: "rfq-mekan",
      projectId,
      category: "mekan",
      vendorIds: ["v-yelken", "v-tas-ev"],
      brief: buildBrief(project, "mekan"),
      createdAt: "2026-12-01T10:00:00.000Z",
    },
    {
      id: "rfq-fotograf",
      projectId,
      category: "fotograf",
      vendorIds: ["v-kuzey", "v-minimal"],
      brief: buildBrief(project, "fotograf"),
      createdAt: "2026-12-01T10:00:00.000Z",
    },
    {
      id: "rfq-ikram",
      projectId,
      category: "ikram",
      vendorIds: ["v-sofra", "v-ege"],
      brief: buildBrief(project, "ikram"),
      createdAt: "2026-12-01T10:00:00.000Z",
    },
  ];

  const quotes: Quote[] = [
    quote(
      "q-yelken",
      "rfq-mekan",
      "v-yelken",
      520_000,
      quoteLines("mekan", ["mekan_kullanim", "ikram", "servis_personeli", "ses_sistemi", "masa_sandalye"]),
      "esnek",
    ),
    quote(
      "q-tas-ev",
      "rfq-mekan",
      "v-tas-ev",
      640_000,
      quoteLines(
        "mekan",
        ["mekan_kullanim", "ikram", "servis_personeli", "masa_sandalye"],
        { ses_sistemi: 45_000 },
      ),
      "orta",
    ),
    quote(
      "q-kuzey",
      "rfq-fotograf",
      "v-kuzey",
      180_000,
      quoteLines("fotograf", ["cekim", "video", "drone", "ikinci"]),
      "esnek",
    ),
    quote(
      "q-minimal",
      "rfq-fotograf",
      "v-minimal",
      95_000,
      quoteLines("fotograf", ["cekim"], { video: null, drone: null, ikinci: 25_000 }),
      "sert",
    ),
    quote(
      "q-sofra",
      "rfq-ikram",
      "v-sofra",
      360_000,
      quoteLines("ikram", ["menu", "servis"]),
      "esnek",
    ),
    quote(
      "q-ege",
      "rfq-ikram",
      "v-ege",
      410_000,
      quoteLines("ikram", ["menu", "servis", "pasta"]),
      "orta",
    ),
  ];

  return {
    projects: [project],
    vendors,
    rfqs,
    quotes,
    bookings: [],
  };
}
