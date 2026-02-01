import { Reciter, Translation } from "./types";

export const RECITERS: Reciter[] = [
  { id: 'Alafasy_128kbps', name: 'Mishary Rashid Alafasy', nameAr: 'مشاري راشد العفاسي' },
  { id: 'Abdul_Basit_Murattal_192kbps', name: 'Abdul Basit (Murattal)', nameAr: 'عبد الباسط عبد الصمد (مرتل)' },
  { id: 'Abdul_Basit_Mujawwad_128kbps', name: 'Abdul Basit (Mujawwad)', nameAr: 'عبد الباسط عبد الصمد (مجود)' },
  { id: 'Minshawy_Murattal_128kbps', name: 'Al-Minshawi (Murattal)', nameAr: 'محمد صديق المنشاوي (مرتل)' },
  { id: 'Husary_128kbps', name: 'Mahmoud Khalil Al-Husary', nameAr: 'محمود خليل الحصري' },
  { id: 'Ghamadi_40kbps', name: 'Saad Al-Ghamdi', nameAr: 'سعد الغامدي' },
  { id: 'Hudhaify_128kbps', name: 'Ali Al-Hudhaify', nameAr: 'علي الحذيفي' },
  { id: 'Sudais_192kbps', name: 'Abdurrahmaan As-Sudais', nameAr: 'عبد الرحمن السديس' },
  { id: 'Shuraym_128kbps', name: 'Saood ash-Shuraym', nameAr: 'سعود الشريم' },
  { id: 'MaherAlMuaiqly_128kbps', name: 'Maher Al Muaiqly', nameAr: 'ماهر المعيقلي' },
  { id: 'Yasser_Ad-Dussary_128kbps', name: 'Yasser Al-Dosari', nameAr: 'ياسر الدوسري' },
];

export const FONTS = [
  { id: 'amiri', name: 'Amiri (Classic)' },
  { id: 'amiriQuran', name: 'Amiri Quran' },
  { id: 'naskh', name: 'Noto Naskh' },
  { id: 'kufi', name: 'Reem Kufi' },
  { id: 'scheherazade', name: 'Scheherazade New' },
  { id: 'aref', name: 'Aref Ruqaa' },
  { id: 'lateef', name: 'Lateef' },
  { id: 'katibeh', name: 'Katibeh' },
];

export const TRANSLATIONS: Translation[] = [
  { id: 'en.sahih', name: 'English (Sahih International)', language: 'en' },
  { id: 'ur.jalandhry', name: 'Urdu (Jalandhry)', language: 'ur' },
  { id: 'fr.hamidullah', name: 'French (Hamidullah)', language: 'fr' },
  { id: 'es.basim', name: 'Spanish (Basim)', language: 'es' },
  { id: 'id.indonesian', name: 'Indonesian', language: 'id' },
  { id: 'tr.ates', name: 'Turkish (Ates)', language: 'tr' },
  { id: 'ru.kuliev', name: 'Russian (Kuliev)', language: 'ru' },
  { id: 'de.aburida', name: 'German (Abu Rida)', language: 'de' },
  { id: 'hi.hindi', name: 'Hindi', language: 'hi' },
];

export const ASPECT_RATIOS = [
  { id: '1:1', label: 'Square (1:1)', class: 'aspect-square' },
  { id: '16:9', label: 'YouTube (16:9)', class: 'aspect-video' },
  { id: '9:16', label: 'TikTok/Reels (9:16)', class: 'aspect-[9/16]' },
  { id: '4:5', label: 'Instagram (4:5)', class: 'aspect-[4/5]' },
];