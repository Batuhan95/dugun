"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { buildBrief } from "../lib/brief";
import { buildBudget, reforecast } from "../lib/budget";
import { priceQuote } from "../lib/compare";
import { lineCatalog } from "../lib/constants";
import { readStore, updateStore } from "../lib/store";
import {
  categories,
  districts,
  styles,
  weddingTypes,
  type CancelFlexibility,
  type Category,
  type District,
  type Meal,
  type Music,
  type QuoteLine,
  type StyleTag,
  type WeddingProject,
  type WeddingType,
} from "../lib/types";

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function checked(formData: FormData, key: string): boolean {
  return formData.get(key) === "on";
}

function isCategory(value: string): value is Category {
  return (categories as readonly string[]).includes(value);
}

function isDistrict(value: string): value is District {
  return (districts as readonly string[]).includes(value);
}

function isWeddingType(value: string): value is WeddingType {
  return (weddingTypes as readonly string[]).includes(value);
}

function isStyle(value: string): value is StyleTag {
  return (styles as readonly string[]).includes(value);
}

function fail(path: string, code: string): never {
  redirect(`${path}?hata=${code}`);
}

function readProject(formData: FormData): Omit<WeddingProject, "id" | "budget" | "reforecastNote" | "createdAt"> {
  const coupleName = text(formData, "coupleName");
  const phone = text(formData, "phone");
  const district = text(formData, "district");
  const dateStart = text(formData, "dateStart");
  const dateEnd = text(formData, "dateEnd");
  const guestCount = Number(formData.get("guestCount"));
  const budgetTotal = Number(formData.get("budgetTotal"));
  const flexPercent = Number(formData.get("flexPercent"));
  const weddingType = text(formData, "weddingType");
  const meal = text(formData, "meal") === "kokteyl" ? "kokteyl" : "yemekli";
  const musicValue = text(formData, "music");
  const music: Music =
    musicValue === "canli" || musicValue === "ikisi" || musicValue === "yok" ? musicValue : "dj";
  const pickedStyles = formData.getAll("styles").map(String).filter(isStyle);
  const priorityValues = [text(formData, "priority1"), text(formData, "priority2"), text(formData, "priority3")];

  if (!coupleName) fail("/proje/yeni", "isim");
  if (!phone) fail("/proje/yeni", "telefon");
  if (!isDistrict(district) || !isWeddingType(weddingType)) fail("/proje/yeni", "tarih");
  if (!dateStart || !dateEnd || dateEnd < dateStart) fail("/proje/yeni", "tarih");
  if (!Number.isFinite(guestCount) || guestCount < 20) fail("/proje/yeni", "davetli");
  if (!Number.isFinite(budgetTotal) || budgetTotal < 100_000) fail("/proje/yeni", "butce");
  if (pickedStyles.length === 0) fail("/proje/yeni", "stil");
  if (
    priorityValues.some((value) => !isCategory(value)) ||
    new Set(priorityValues).size !== 3
  ) {
    fail("/proje/yeni", "oncelik");
  }

  const priorities = priorityValues as [Category, Category, Category];
  const mealTyped: Meal = meal;

  return {
    coupleName,
    phone,
    district,
    dateStart,
    dateEnd,
    guestCount,
    budgetTotal,
    flexPercent: Number.isFinite(flexPercent) ? Math.min(Math.max(flexPercent, 0), 30) : 0,
    weddingType,
    styles: pickedStyles,
    alcohol: checked(formData, "alcohol"),
    meal: mealTyped,
    music,
    weekend: checked(formData, "weekend"),
    photoHours: Math.min(Math.max(Number(formData.get("photoHours")) || 8, 2), 16),
    wantsVideo: checked(formData, "wantsVideo"),
    wantsDrone: checked(formData, "wantsDrone"),
    wantsSameDay: checked(formData, "wantsSameDay"),
    photographerCount: Math.min(Math.max(Number(formData.get("photographerCount")) || 1, 1), 4),
    priorities,
  };
}

async function persistProject(input: ReturnType<typeof readProject>): Promise<string> {
  const id = crypto.randomUUID();
  const draft = {
    ...input,
    id,
    budget: [],
    reforecastNote: null,
    createdAt: new Date().toISOString(),
  } as WeddingProject;
  const budget = buildBudget(draft);
  draft.budget = budget.lines;
  draft.reforecastNote = budget.note;
  await updateStore((store) => {
    store.projects.push(draft);
  });
  return id;
}

export async function createProject(formData: FormData) {
  const id = await persistProject(readProject(formData));
  redirect(`/proje/${id}`);
}

export async function createCesmeExample() {
  const formData = new FormData();
  formData.set("coupleName", "Deniz ve Kerem");
  formData.set("phone", "5550000000");
  formData.set("district", "cesme");
  formData.set("dateStart", "2027-09-11");
  formData.set("dateEnd", "2027-09-11");
  formData.set("guestCount", "300");
  formData.set("budgetTotal", "1500000");
  formData.set("flexPercent", "10");
  formData.set("weddingType", "kir");
  formData.append("styles", "modern");
  formData.append("styles", "minimal");
  formData.set("meal", "yemekli");
  formData.set("music", "dj");
  formData.set("weekend", "on");
  formData.set("photoHours", "8");
  formData.set("wantsVideo", "on");
  formData.set("wantsDrone", "on");
  formData.set("photographerCount", "2");
  formData.set("priority1", "mekan");
  formData.set("priority2", "ikram");
  formData.set("priority3", "fotograf");
  const id = await persistProject(readProject(formData));
  redirect(`/proje/${id}`);
}

export async function sendRfq(formData: FormData) {
  const projectId = text(formData, "projectId");
  const category = text(formData, "category");
  const vendorIds = formData.getAll("vendorId").map(String);
  const back = `/proje/${projectId}/kategori/${category}`;
  if (!isCategory(category)) fail(back, "firma");
  if (vendorIds.length === 0) fail(back, "firma");

  await updateStore((store) => {
    const project = store.projects.find((item) => item.id === projectId);
    if (!project) return;
    const known = new Set(
      store.vendors.filter((vendor) => vendor.category === category).map((vendor) => vendor.id),
    );
    const accepted = vendorIds.filter((id) => known.has(id));
    if (accepted.length === 0) return;
    const existing = store.rfqs.find(
      (rfq) => rfq.projectId === projectId && rfq.category === category,
    );
    if (existing) {
      existing.vendorIds = [...new Set([...existing.vendorIds, ...accepted])];
      existing.brief = buildBrief(project, category);
      return;
    }
    store.rfqs.push({
      id: crypto.randomUUID(),
      projectId,
      category,
      vendorIds: accepted,
      brief: buildBrief(project, category),
      createdAt: new Date().toISOString(),
    });
  });

  revalidatePath(back);
  redirect(`/proje/${projectId}/teklifler?kategori=${category}`);
}

export async function submitQuote(formData: FormData) {
  const vendorId = text(formData, "vendorId");
  const rfqId = text(formData, "rfqId");
  const back = `/firma/${vendorId}`;
  const total = Number(formData.get("total"));
  if (!Number.isFinite(total) || total <= 0) fail(back, "teklif");

  const store = await readStore();
  const rfq = store.rfqs.find((item) => item.id === rfqId && item.vendorIds.includes(vendorId));
  if (!rfq) fail(back, "kayit");

  const cancelValue = text(formData, "cancelFlexibility");
  const cancelFlexibility: CancelFlexibility =
    cancelValue === "esnek" || cancelValue === "sert" ? cancelValue : "orta";

  const lines: QuoteLine[] = lineCatalog[rfq.category].map((line) => {
    const included = checked(formData, `inc_${line.code}`);
    const raw = text(formData, `extra_${line.code}`);
    const extra = raw === "" ? null : Number(raw);
    return {
      code: line.code,
      included,
      extraPrice: included ? null : extra !== null && Number.isFinite(extra) ? extra : null,
    };
  });

  const deliveryRaw = text(formData, "deliveryDays");
  const quote = {
    id: crypto.randomUUID(),
    rfqId,
    vendorId,
    total,
    vatIncluded: checked(formData, "vatIncluded"),
    depositRate: Math.min(Math.max(Number(formData.get("depositRate")) || 0, 0), 100),
    paymentSchedule: text(formData, "paymentSchedule") || "Yazılmadı",
    cancelFlexibility,
    dateChangePolicy: text(formData, "dateChangePolicy") || "Yazılmadı",
    serviceHours: Math.max(Number(formData.get("serviceHours")) || 0, 0),
    deliveryDays: deliveryRaw === "" ? null : Number(deliveryRaw),
    notes: text(formData, "notes"),
    lines,
    createdAt: new Date().toISOString(),
  };

  await updateStore((current) => {
    current.quotes = current.quotes.filter(
      (item) => !(item.rfqId === rfqId && item.vendorId === vendorId),
    );
    current.quotes.push(quote);
  });

  revalidatePath(back);
  revalidatePath(`/proje/${rfq.projectId}/teklifler`);
  redirect(`${back}?gonderildi=1`);
}

export async function bookQuote(formData: FormData) {
  const quoteId = text(formData, "quoteId");
  const store = await readStore();
  const quote = store.quotes.find((item) => item.id === quoteId);
  const rfq = quote ? store.rfqs.find((item) => item.id === quote.rfqId) : undefined;
  const project = rfq ? store.projects.find((item) => item.id === rfq.projectId) : undefined;
  const vendor = quote ? store.vendors.find((item) => item.id === quote.vendorId) : undefined;
  const back = project && rfq ? `/proje/${project.id}/teklifler?kategori=${rfq.category}` : "/";
  if (!quote || !rfq || !project || !vendor) fail(back, "kayit");

  const priced = priceQuote(project, rfq.category, quote, vendor);
  if (priced.tco === null && !checked(formData, "acceptGaps")) fail(back, "bosluk");
  const amount = priced.tco ?? priced.base;

  await updateStore((current) => {
    const live = current.projects.find((item) => item.id === project.id);
    if (!live) return;
    current.bookings = current.bookings.filter(
      (item) => !(item.projectId === live.id && item.category === rfq.category),
    );
    current.bookings.push({
      id: crypto.randomUUID(),
      projectId: live.id,
      category: rfq.category,
      quoteId: quote.id,
      vendorId: vendor.id,
      amount,
      createdAt: new Date().toISOString(),
    });
    const fresh = buildBudget(live);
    live.budget = fresh.lines;
    live.reforecastNote = fresh.note;
    const mine = current.bookings
      .filter((item) => item.projectId === live.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    for (const booking of mine) {
      const next = reforecast(live, booking.category, booking.amount);
      live.budget = next.lines;
      live.reforecastNote = next.note;
    }
  });

  revalidatePath(`/proje/${project.id}`);
  redirect(`/proje/${project.id}`);
}
