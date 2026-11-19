export const categories = ["mekan", "fotograf", "ikram"] as const;
export type Category = (typeof categories)[number];

export const styles = [
  "modern",
  "minimal",
  "klasik",
  "luxury",
  "rustic",
  "bohem",
] as const;
export type StyleTag = (typeof styles)[number];

export const districts = [
  "cesme",
  "alacati",
  "urla",
  "seferihisar",
  "foca",
  "merkez",
] as const;
export type District = (typeof districts)[number];

export const weddingTypes = ["kir", "sahil", "otel", "salon", "destination"] as const;
export type WeddingType = (typeof weddingTypes)[number];

export type Meal = "yemekli" | "kokteyl";
export type Music = "dj" | "canli" | "ikisi" | "yok";
export type CancelFlexibility = "esnek" | "orta" | "sert";

export type BudgetCategory = Category | "diger";

export type BudgetLine = {
  category: BudgetCategory;
  planned: number;
  low: number;
  high: number;
  spent: number;
  basis: string;
};

export type WeddingProject = {
  id: string;
  coupleName: string;
  phone: string;
  district: District;
  dateStart: string;
  dateEnd: string;
  guestCount: number;
  budgetTotal: number;
  flexPercent: number;
  weddingType: WeddingType;
  styles: StyleTag[];
  alcohol: boolean;
  meal: Meal;
  music: Music;
  weekend: boolean;
  photoHours: number;
  wantsVideo: boolean;
  wantsDrone: boolean;
  wantsSameDay: boolean;
  photographerCount: number;
  priorities: [Category, Category, Category];
  budget: BudgetLine[];
  reforecastNote: string | null;
  createdAt: string;
};

export type Vendor = {
  id: string;
  name: string;
  category: Category;
  districts: District[];
  styles: StyleTag[];
  startingPrice: number;
  capacityMin: number;
  capacityMax: number;
  responseHours: number;
  rating: number | null;
  reviewCount: number;
  cancelRate: number | null;
  calendarConfirmed: boolean;
  busyDates: string[];
  summary: string;
  includes: string[];
  excludes: string[];
};

export type Rfq = {
  id: string;
  projectId: string;
  category: Category;
  vendorIds: string[];
  brief: string;
  createdAt: string;
};

export type QuoteLine = {
  code: string;
  included: boolean;
  extraPrice: number | null;
};

export type Quote = {
  id: string;
  rfqId: string;
  vendorId: string;
  total: number;
  vatIncluded: boolean;
  depositRate: number;
  paymentSchedule: string;
  cancelFlexibility: CancelFlexibility;
  dateChangePolicy: string;
  serviceHours: number;
  deliveryDays: number | null;
  notes: string;
  lines: QuoteLine[];
  createdAt: string;
};

export type Booking = {
  id: string;
  projectId: string;
  category: Category;
  quoteId: string;
  vendorId: string;
  amount: number;
  createdAt: string;
};

export type Store = {
  projects: WeddingProject[];
  vendors: Vendor[];
  rfqs: Rfq[];
  quotes: Quote[];
  bookings: Booking[];
};
