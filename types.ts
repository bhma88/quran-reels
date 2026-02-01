export type Language = 'ar' | 'en';

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean | any;
}

export interface QuranApiResponse<T> {
  code: number;
  status: string;
  data: T;
}

export interface EditionData {
  number: number;
  text: string;
  edition: {
    identifier: string;
    language: string;
    name: string;
    englishName: string;
    format: string;
    type: string;
  };
  surah: Surah;
  numberInSurah: number;
}

export interface Reciter {
  id: string; // subfolder name on everyayah
  name: string;
  nameAr: string;
}

export interface Translation {
  id: string;
  name: string;
  language: string;
}

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:5';

export interface StyleSettings {
  aspectRatio: AspectRatio;
  fontSize: number;
  fontFamily: string;
  textColor: string;
  textShadow: 'none' | 'light' | 'medium' | 'heavy';
  textAlign: 'center' | 'right' | 'left';
  verticalAlign: 'start' | 'center' | 'end';
  
  // Background
  backgroundType: 'image' | 'video' | 'color';
  backgroundColor: string;
  backgroundImage: string | null;
  backgroundVideo: string | null; // URL to mp4
  backgroundVideoPoster: string | null; // URL to jpg for download/fallback
  backgroundOpacity: number; // Overlay opacity

  // Content
  showTranslation: boolean;
  translationFontSize: number;
  translationColor: string;
  showSurahInfo: boolean;
  surahInfoPosition: 'top' | 'bottom';
  surahInfoColor: string;
  
  // Logo
  logoUrl: string | null;
  logoSize: number; // percentage or px
  logoOpacity: number;
}
