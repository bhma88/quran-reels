import { QuranApiResponse, Surah, EditionData } from "../types";

const BASE_URL = "https://api.alquran.cloud/v1";

export const fetchSurahs = async (): Promise<Surah[]> => {
  try {
    const response = await fetch(`${BASE_URL}/surah`);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data: QuranApiResponse<Surah[]> = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error fetching surahs:", error);
    return [];
  }
};

// Modified to support Range (Start to End)
export const fetchAyahData = async (
  surahNumber: number,
  startAyah: number,
  endAyah: number,
  translationId: string = 'en.sahih'
): Promise<{ arabic: EditionData[]; translation: EditionData[] } | null> => {
  try {
    // If start == end, fetch single, otherwise fetch range
    const isRange = startAyah !== endAyah;
    const path = isRange 
        ? `surah/${surahNumber}:${startAyah}-${endAyah}` 
        : `ayah/${surahNumber}:${startAyah}`;

    // We make two requests because the 'editions' endpoint for ranges behaves differently sometimes
    // Or we can use the multi-edition endpoint.
    // The reliable way for range with multiple editions in one go:
    // http://api.alquran.cloud/v1/surah/1:1-3/editions/quran-uthmani,en.sahih
    
    const url = `${BASE_URL}/${path}/editions/quran-uthmani,${translationId}`;
    
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.status === 'OK' && result.data && result.data.length >= 2) {
        let arabicData: EditionData[] = [];
        let translationData: EditionData[] = [];

        // Check if the response structure implies a range (contains 'ayahs' array in edition object)
        if (result.data[0].ayahs && Array.isArray(result.data[0].ayahs)) {
             // It was a range response
             // Ensure we extract surah info correctly. It might be on the ayah object itself, or on the parent, or the first ayah.
             const arabicSurahInfo = result.data[0].surah || (result.data[0].ayahs.length > 0 ? result.data[0].ayahs[0].surah : null);
             const transSurahInfo = result.data[1].surah || (result.data[1].ayahs.length > 0 ? result.data[1].ayahs[0].surah : null);

             arabicData = result.data[0].ayahs.map((a: any) => ({ 
                 ...a, 
                 edition: result.data[0].edition, 
                 surah: a.surah || arabicSurahInfo 
             }));
             
             translationData = result.data[1].ayahs.map((a: any) => ({ 
                 ...a, 
                 edition: result.data[1].edition, 
                 surah: a.surah || transSurahInfo 
             }));
        } else {
             // Single ayah response, wrap in array
             arabicData = [result.data[0]];
             translationData = [result.data[1]];
        }
        
        return {
            arabic: arabicData,
            translation: translationData
        };
    }
    return null;
  } catch (error) {
    console.error("Error fetching ayah:", error);
    return null;
  }
};

export interface SearchResult {
  surah: { number: number; name: string; englishName: string };
  number: number;
  numberInSurah: number;
  text: string;
}

export const searchQuran = async (query: string, language: 'en' | 'ar' = 'en'): Promise<SearchResult[]> => {
  if (!query || !query.trim()) return [];

  try {
    const edition = language === 'ar' ? 'quran-simple' : 'en.sahih';
    const response = await fetch(`${BASE_URL}/search/${encodeURIComponent(query)}/all/${edition}`);
    
    if (response.status === 404) return [];
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const data: QuranApiResponse<{ count: number; matches: SearchResult[] }> = await response.json();
    
    if(data.status === 'OK' && data.data) {
        return data.data.matches;
    }
    return [];
  } catch (error) {
    console.error("Error searching quran:", error);
    return [];
  }
}

export const getAudioUrl = (reciterId: string, surah: number, ayah: number): string => {
  const surahStr = surah.toString().padStart(3, '0');
  const ayahStr = ayah.toString().padStart(3, '0');
  return `https://everyayah.com/data/${reciterId}/${surahStr}${ayahStr}.mp3`;
};