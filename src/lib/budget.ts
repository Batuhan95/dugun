import { categoryLabel } from "./constants";
import { roundToThousand, tl } from "./format";
import { bandFor } from "./price-book";
import { categories, type BudgetLine, type Category, type WeddingProject } from "./types";

function priorityFactor(project: WeddingProject, category: Category): number {
  const rank = project.priorities.indexOf(category);
  if (rank === 0) return 1.12;
  if (rank === 1) return 1.04;
  return 1;
}

export function buildBudget(project: WeddingProject): {
  lines: BudgetLine[];
  note: string;
} {
  const drafts = categories.map((category) => {
    const band = bandFor(project, category);
    const target = Math.min(
      band.high,
      Math.max(band.low, band.mid * priorityFactor(project, category)),
    );
    return { category, ...band, target };
  });

  let overflow = drafts.reduce((sum, draft) => sum + draft.target, 0) - project.budgetTotal;
  if (overflow > 0) {
    const cutOrder = [...project.priorities].reverse();
    for (const category of cutOrder) {
      if (overflow <= 0) break;
      const draft = drafts.find((item) => item.category === category);
      if (!draft) continue;
      const room = draft.target - draft.low;
      const cut = Math.min(Math.max(room, 0), overflow);
      draft.target -= cut;
      overflow -= cut;
    }
  }

  const rounded = drafts.map((draft) => ({
    ...draft,
    planned: roundToThousand(draft.target),
  }));

  let categorySum = rounded.reduce((sum, draft) => sum + draft.planned, 0);
  if (categorySum > project.budgetTotal) {
    let extra = categorySum - project.budgetTotal;
    for (const category of [...project.priorities].reverse()) {
      if (extra <= 0) break;
      const draft = rounded.find((item) => item.category === category);
      if (!draft) continue;
      const floor = roundToThousand(draft.low);
      const room = draft.planned - floor;
      const cut = Math.min(Math.max(room, 0), extra);
      draft.planned -= cut;
      extra -= cut;
    }
    categorySum = rounded.reduce((sum, draft) => sum + draft.planned, 0);
  }

  const shortfall = Math.max(0, categorySum - project.budgetTotal);
  const other = shortfall > 0 ? 0 : project.budgetTotal - categorySum;

  const lines: BudgetLine[] = [
    ...rounded.map((draft) => ({
      category: draft.category,
      planned: draft.planned,
      low: Math.round(draft.low),
      high: Math.round(draft.high),
      spent: 0,
      basis: `${draft.basis} Öncelik sırası ${project.priorities.indexOf(draft.category) + 1}. Hedef, bandın içinde önceliğe göre kaydırıldı.`,
    })),
    {
      category: "diger",
      planned: other,
      low: 0,
      high: other,
      spent: 0,
      basis:
        "Mekan, fotoğraf ve ikram defter hedeflerinden sonra kalan tutar. Organizasyon, müzik, çiçek ve gelinlik bu sürümde ayrı kategori değil.",
    },
  ];

  const note =
    shortfall > 0
      ? `Üç kategorinin defter tabanı toplam bütçeyi ${tl(shortfall)} aşıyor. Diğer giderlere pay ayrılmadı.`
      : "Üç kategori kurucu defterinden geldi. Kalan tutar diğer giderlere yazıldı. Yüzde şablonu kullanılmadı.";

  return { lines, note };
}

export function reforecast(
  project: WeddingProject,
  bookedCategory: Category,
  amount: number,
): { lines: BudgetLine[]; note: string } {
  const lines = project.budget.map((line) => ({ ...line }));
  const booked = lines.find((line) => line.category === bookedCategory);
  if (!booked) return { lines, note: "Kategori bulunamadı." };

  const overrun = amount - booked.planned;
  booked.spent = amount;

  if (overrun <= 0) {
    return {
      lines,
      note: `${categoryLabel[bookedCategory]} ${tl(amount)} ile kapandı. Plandaki tutar ${tl(booked.planned)} idi. Diğer kategoriler aynı bırakıldı.`,
    };
  }

  let left = overrun;
  const other = lines.find((line) => line.category === "diger");
  if (other) {
    const take = Math.min(other.planned, left);
    other.planned -= take;
    left -= take;
  }

  for (const category of [...project.priorities].reverse()) {
    if (left <= 0) break;
    if (category === bookedCategory) continue;
    const line = lines.find((item) => item.category === category);
    if (!line || line.spent > 0) continue;
    const floor = roundToThousand(line.low);
    const room = Math.max(0, line.planned - floor);
    const cut = Math.min(room, left);
    line.planned -= cut;
    left -= cut;
  }

  const uncovered =
    left > 0
      ? ` ${tl(left)} hiçbir açık kategoriden karşılanamadı. Defter tabanının altına inilmedi.`
      : " Fark, önce diğer giderlerden, sonra düşük öncelikli açık kategorilerden düşüldü.";

  return {
    lines,
    note: `${categoryLabel[bookedCategory]} planı ${tl(overrun)} aşıldı.${uncovered}`,
  };
}
