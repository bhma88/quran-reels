export interface PexelsPhoto {
  id: number;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    landscape: string;
    portrait: string;
  };
  alt: string;
  photographer: string;
}

export interface PexelsVideo {
  id: number;
  image: string; // Thumbnail
  video_files: {
    id: number;
    quality: string; // hd, sd
    file_type: string;
    link: string;
  }[];
  user: {
    name: string;
  };
}

const API_KEY = 'CLUa8CLPpBJZYdRcsg97vi65VHONZM1MTwfDcb4o5wMXbdFdA9kyVRHC';

export const searchPexelsImages = async (query: string, page: number = 1): Promise<PexelsPhoto[]> => {
  try {
    const response = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=12&page=${page}`, {
      headers: { Authorization: API_KEY }
    });
    if (!response.ok) throw new Error('Failed to fetch from Pexels');
    const data = await response.json();
    return data.photos;
  } catch (error) {
    console.error("Error fetching pexels images:", error);
    return [];
  }
};

export const searchPexelsVideos = async (query: string, page: number = 1): Promise<PexelsVideo[]> => {
  try {
    const response = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=12&page=${page}&orientation=portrait`, {
      headers: { Authorization: API_KEY }
    });
    if (!response.ok) throw new Error('Failed to fetch videos from Pexels');
    const data = await response.json();
    return data.videos;
  } catch (error) {
    console.error("Error fetching pexels videos:", error);
    return [];
  }
};

export const getCuratedPexelsImages = async (page: number = 1): Promise<PexelsPhoto[]> => {
    try {
        const response = await fetch(`https://api.pexels.com/v1/curated?per_page=12&page=${page}`, {
          headers: { Authorization: API_KEY }
        });
        if (!response.ok) throw new Error('Failed to fetch from Pexels');
        const data = await response.json();
        return data.photos;
      } catch (error) {
        console.error("Error fetching pexels images:", error);
        return [];
      }
}