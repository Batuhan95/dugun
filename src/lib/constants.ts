import type {
  BudgetCategory,
  CancelFlexibility,
  Category,
  District,
  Meal,
  Music,
  StyleTag,
  WeddingType,
} from "./types";

export const categoryLabel: Record<BudgetCategory, string> = {
  mekan: "Mekan",
  fotograf: "Fotoğraf ve video",
  ikram: "İkram",
  diger: "Diğer giderler",
};

export const styleLabel: Record<StyleTag, string> = {
  modern: "Modern",
  minimal: "Minimal",
  klasik: "Klasik",
  luxury: "Luxury",
  rustic: "Rustic",
  bohem: "Bohem",
};

export const districtLabel: Record<District, string> = {
  cesme: "Çeşme",
  alacati: "Alaçatı",
  urla: "Urla",
  seferihisar: "Seferihisar",
  foca: "Foça",
  merkez: "İzmir merkez",
};

export const weddingTypeLabel: Record<WeddingType, string> = {
  kir: "Kır düğünü",
  sahil: "Sahil düğünü",
  otel: "Otel düğünü",
  salon: "Salon düğünü",
  destination: "Destination",
};

export const mealLabel: Record<Meal, string> = {
  yemekli: "Yemekli",
  kokteyl: "Kokteyl",
};

export const musicLabel: Record<Music, string> = {
  dj: "DJ",
  canli: "Canlı müzik",
  ikisi: "DJ ve canlı müzik",
  yok: "Müzik yok",
};

export const cancelLabel: Record<CancelFlexibility, string> = {
  esnek: "Esnek",
  orta: "Orta",
  sert: "Sert",
};

export const nearbyDistricts: Record<District, District[]> = {
  cesme: ["alacati"],
  alacati: ["cesme"],
  urla: ["seferihisar"],
  seferihisar: ["urla"],
  foca: [],
  merkez: [],
};

export const lineCatalog: Record<Category, { code: string; label: string }[]> = {
  mekan: [
    { code: "mekan_kullanim", label: "Mekan kullanımı" },
    { code: "ikram", label: "İkram" },
    { code: "servis_personeli", label: "Servis personeli" },
    { code: "ses_sistemi", label: "Ses sistemi" },
    { code: "masa_sandalye", label: "Masa ve sandalye" },
    { code: "ekstra_saat", label: "Ekstra saat" },
    { code: "alkol", label: "Alkol" },
  ],
  fotograf: [
    { code: "cekim", label: "Fotoğraf çekimi" },
    { code: "video", label: "Video" },
    { code: "drone", label: "Drone" },
    { code: "same_day", label: "Aynı gün kurgu" },
    { code: "ikinci", label: "İkinci fotoğrafçı" },
    { code: "dis_cekim", label: "Dış mekan çekimi" },
  ],
  ikram: [
    { code: "menu", label: "Menü" },
    { code: "servis", label: "Servis" },
    { code: "pasta", label: "Pasta" },
    { code: "alkol", label: "Alkol" },
    { code: "ekstra_saat", label: "Ekstra saat" },
  ],
};

export const formError: Record<string, string> = {
  isim: "Çiftin adını yazın.",
  telefon: "Telefon yazın.",
  tarih: "Bitiş tarihi başlangıçtan önce olamaz.",
  davetli: "Davetli sayısı en az 20 olmalı.",
  butce: "Toplam bütçe en az 100.000 TL olmalı.",
  stil: "En az bir stil seçin.",
  oncelik: "Üç öncelik birbirinden farklı olmalı.",
  firma: "Talep için en az bir firma seçin.",
  teklif: "Toplam fiyat sıfırdan büyük olmalı.",
  bosluk: "Zorunlu satır eksik. Yine de seçmek için uyarı kutusunu işaretleyin.",
  kayit: "Teklif bulunamadı.",
};
