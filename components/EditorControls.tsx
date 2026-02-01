import React, { useState } from 'react';
import { StyleSettings, Surah, Language } from '../types';
import { ASPECT_RATIOS, FONTS, RECITERS, TRANSLATIONS } from '../constants';
import { Search, ImagePlus, Video as VideoIcon, Upload, Music, ChevronDown, ChevronUp } from 'lucide-react';
import { searchQuran, SearchResult } from '../services/quranService';
import { searchPexelsImages, searchPexelsVideos, PexelsPhoto, PexelsVideo } from '../services/pexelsService';
import { UI_TEXT } from '../translations';

interface EditorControlsProps {
  surahs: Surah[];
  selectedSurah: number;
  selectedAyahStart: number;
  selectedAyahEnd: number;
  maxAyahs: number;
  settings: StyleSettings;
  reciter: string;
  translationId: string;
  language: Language;
  onSurahChange: (val: number) => void;
  onAyahRangeChange: (start: number, end: number) => void;
  onSettingsChange: (newSettings: StyleSettings) => void;
  onReciterChange: (val: string) => void;
  onTranslationChange: (val: string) => void;
  activeTab: 'content' | 'style' | 'export';
}

const EditorControls: React.FC<EditorControlsProps> = ({
  surahs,
  selectedSurah,
  selectedAyahStart,
  selectedAyahEnd,
  maxAyahs,
  settings,
  reciter,
  translationId,
  language,
  onSurahChange,
  onAyahRangeChange,
  onSettingsChange,
  onReciterChange,
  onTranslationChange,
  activeTab
}) => {
  const t = UI_TEXT[language];
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  const [pexelsQuery, setPexelsQuery] = useState('');
  const [pexelsImages, setPexelsImages] = useState<PexelsPhoto[]>([]);
  const [pexelsVideos, setPexelsVideos] = useState<PexelsVideo[]>([]);
  const [isSearchingPexels, setIsSearchingPexels] = useState(false);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('video');

  const performQuranSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    const isArabic = /[\u0600-\u06FF]/.test(searchQuery);
    const results = await searchQuran(searchQuery, isArabic ? 'ar' : 'en');
    setSearchResults(results.slice(0, 10)); 
    setIsSearching(false);
  };

  const selectSearchResult = (res: SearchResult) => {
    onSurahChange(res.surah.number);
    onAyahRangeChange(res.numberInSurah, res.numberInSurah);
    setSearchResults([]);
    setSearchQuery('');
  };

  const performPexelsSearch = async (queryOverride?: string) => {
    const q = queryOverride || pexelsQuery;
    if (!q.trim()) return;
    setIsSearchingPexels(true);
    
    let searchTerm = q;
    const map: Record<string, string> = {
        'طبيعة': 'nature', 'سماء': 'sky', 'بحر': 'ocean', 'مسجد': 'mosque', 
        'غيوم': 'clouds', 'قرآن': 'quran', 'اسلام': 'islamic', 'مكة': 'mecca',
        'زهور': 'flowers', 'جبال': 'mountains', 'ظلام': 'dark', 'نجوم': 'stars'
    };
    if (map[searchTerm]) searchTerm = map[searchTerm];

    if (mediaType === 'image') {
        const results = await searchPexelsImages(searchTerm);
        setPexelsImages(results);
    } else {
        const results = await searchPexelsVideos(searchTerm);
        setPexelsVideos(results);
    }
    setIsSearchingPexels(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'bg' | 'logo') => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      if (type === 'bg') {
          onSettingsChange({ ...settings, backgroundImage: url, backgroundType: 'image', backgroundVideo: null });
      } else {
          onSettingsChange({ ...settings, logoUrl: url });
      }
    }
  };

  if (activeTab !== 'content' && activeTab !== 'style') return null;

  return (
    <div className="space-y-6 pb-20">
      
      {activeTab === 'content' && (
        <div className="space-y-6 animate-fadeIn">
            {/* Search */}
            <div className="space-y-2">
                <div className="relative">
                    <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && performQuranSearch()}
                        placeholder={t.searchPlaceholder}
                        className="w-full bg-app-surface border border-app-surface focus:border-app-primary rounded-xl px-4 py-3 text-sm text-app-text placeholder:text-app-muted outline-none transition-all"
                    />
                    <button 
                        onClick={performQuranSearch}
                        className="absolute left-2 top-1/2 -translate-y-1/2 text-app-muted hover:text-app-primary p-2"
                    >
                        {isSearching ? '...' : <Search className="w-5 h-5" />}
                    </button>
                </div>
                
                {searchResults.length > 0 && (
                    <div className="bg-app-surface border border-white/5 rounded-xl overflow-hidden shadow-2xl z-20">
                        {searchResults.map((res, idx) => (
                            <button key={idx} onClick={() => selectSearchResult(res)} className="w-full text-start text-sm p-3 hover:bg-white/5 border-b border-white/5 flex justify-between items-center text-gray-300">
                                <span className="truncate w-3/4 font-amiri">{res.text}</span>
                                <span className="text-app-primary font-bold text-xs">{res.surah.name} ({res.numberInSurah})</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Selection Grid */}
            <div className="grid grid-cols-2 gap-3">
                 <div className="space-y-1">
                     <label className="text-xs text-app-muted px-1">{t.surah}</label>
                     <select
                        value={selectedSurah}
                        onChange={(e) => onSurahChange(parseInt(e.target.value))}
                        className="w-full bg-app-surface border border-white/5 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-app-primary font-amiri text-app-text appearance-none"
                    >
                        {surahs.map((s) => (
                        <option key={s.number} value={s.number}>
                            {s.number}. {language === 'ar' ? s.name : s.englishName}
                        </option>
                        ))}
                    </select>
                 </div>
                 
                 <div className="space-y-1">
                     <label className="text-xs text-app-muted px-1">{t.ayahRange}</label>
                     <div className="flex bg-app-surface border border-white/5 rounded-lg overflow-hidden">
                        <input
                        type="number"
                        min={1}
                        max={maxAyahs}
                        value={selectedAyahStart}
                        onChange={(e) => onAyahRangeChange(Math.min(parseInt(e.target.value) || 1, maxAyahs), Math.max(parseInt(e.target.value) || 1, selectedAyahEnd))}
                        className="w-1/2 bg-transparent text-center text-sm py-2.5 outline-none text-app-text border-l border-white/5"
                        placeholder={t.from}
                        />
                         <input
                        type="number"
                        min={selectedAyahStart}
                        max={maxAyahs}
                        value={selectedAyahEnd}
                        onChange={(e) => onAyahRangeChange(selectedAyahStart, Math.min(parseInt(e.target.value) || selectedAyahStart, maxAyahs))}
                        className="w-1/2 bg-transparent text-center text-sm py-2.5 outline-none text-app-text"
                        placeholder={t.to}
                        />
                     </div>
                 </div>
            </div>

            {/* Reciter & Translation */}
            <div className="space-y-4">
                 <div className="space-y-1">
                    <label className="text-xs text-app-muted px-1">{t.audio}</label>
                    <select
                        value={reciter}
                        onChange={(e) => onReciterChange(e.target.value)}
                        className="w-full bg-app-surface border border-white/5 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-app-primary font-ui text-app-text"
                    >
                        {RECITERS.map(r => <option key={r.id} value={r.id}>{language === 'ar' ? r.nameAr : r.name}</option>)}
                    </select>
                 </div>

                 <div className="space-y-1">
                     <div className="flex justify-between px-1">
                         <label className="text-xs text-app-muted">{t.translation}</label>
                         <div className="flex items-center gap-2">
                            <span className="text-[10px] text-app-muted">{settings.showTranslation ? t.show : t.hide}</span>
                             <input type="checkbox" checked={settings.showTranslation} onChange={(e) => onSettingsChange({...settings, showTranslation: e.target.checked})} className="accent-app-primary"/>
                         </div>
                     </div>
                    <select
                        value={translationId}
                        onChange={(e) => onTranslationChange(e.target.value)}
                        disabled={!settings.showTranslation}
                        className="w-full bg-app-surface border border-white/5 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-app-primary text-app-text disabled:opacity-50"
                    >
                        {TRANSLATIONS.map(tr => <option key={tr.id} value={tr.id}>{tr.name}</option>)}
                    </select>
                 </div>
            </div>
        </div>
      )}

      {activeTab === 'style' && (
        <div className="space-y-6 animate-fadeIn">
           {/* Background Section */}
           <div className="space-y-3">
               <label className="text-xs font-bold text-app-primary uppercase tracking-wider px-1">{t.background}</label>
               
               <div className="bg-app-surface rounded-xl p-3 space-y-3">
                   {/* Tabs */}
                   <div className="flex gap-1 bg-black/20 p-1 rounded-lg">
                       <button onClick={() => setMediaType('video')} className={`flex-1 text-xs py-1.5 rounded-md transition-all ${mediaType === 'video' ? 'bg-app-primary text-black font-bold' : 'text-gray-400 hover:text-white'}`}>{t.bgType.video}</button>
                       <button onClick={() => setMediaType('image')} className={`flex-1 text-xs py-1.5 rounded-md transition-all ${mediaType === 'image' ? 'bg-app-primary text-black font-bold' : 'text-gray-400 hover:text-white'}`}>{t.bgType.image}</button>
                   </div>

                   {/* Search */}
                   <div className="flex gap-2">
                       <input 
                           type="text"
                           value={pexelsQuery}
                           onChange={(e) => setPexelsQuery(e.target.value)}
                           onKeyDown={(e) => e.key === 'Enter' && performPexelsSearch()}
                           placeholder={t.pexelsPlaceholder}
                           className="flex-1 bg-black/20 border border-white/5 rounded-lg px-3 py-2 text-xs outline-none focus:border-app-primary text-white"
                       />
                       <button onClick={() => performPexelsSearch()} disabled={isSearchingPexels} className="bg-white/10 text-white px-3 rounded-lg hover:bg-white/20 transition-colors">
                           <Search className="w-4 h-4" />
                       </button>
                   </div>

                   {/* Grid */}
                   <div className="grid grid-cols-4 gap-2 max-h-32 overflow-y-auto no-scrollbar">
                        {mediaType === 'image' ? pexelsImages.map(photo => (
                            <button
                                key={photo.id}
                                onClick={() => onSettingsChange({ ...settings, backgroundImage: photo.src.large2x, backgroundType: 'image', backgroundVideo: null })}
                                className="aspect-square rounded-lg overflow-hidden border border-white/5 hover:border-app-primary transition-all"
                            >
                                <img src={photo.src.medium} className="w-full h-full object-cover" />
                            </button>
                        )) : pexelsVideos.map(video => (
                            <button
                                key={video.id}
                                onClick={() => onSettingsChange({ 
                                    ...settings, 
                                    backgroundVideo: video.video_files.find(v => v.quality === 'hd')?.link || video.video_files[0].link,
                                    backgroundVideoPoster: video.image,
                                    backgroundType: 'video', 
                                    backgroundImage: null 
                                })}
                                className="aspect-[9/16] rounded-lg overflow-hidden border border-white/5 hover:border-app-primary relative group transition-all"
                            >
                                <img src={video.image} className="w-full h-full object-cover opacity-80 group-hover:opacity-100" />
                                <div className="absolute inset-0 flex items-center justify-center"><VideoIcon className="w-3 h-3 text-white drop-shadow-md"/></div>
                            </button>
                        ))}
                   </div>

                   <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <label className="text-xs text-gray-400 flex items-center gap-2 cursor-pointer hover:text-white">
                            <Upload className="w-3 h-3" /> {t.uploadImage}
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'bg')} />
                        </label>
                        <div className="flex items-center gap-2 w-1/2">
                             <span className="text-[10px] text-gray-500">Opacity</span>
                             <input type="range" min="0" max="0.9" step="0.05" value={settings.backgroundOpacity} onChange={(e) => onSettingsChange({ ...settings, backgroundOpacity: parseFloat(e.target.value) })} className="flex-1 accent-app-primary h-1 bg-white/10 rounded-lg appearance-none"/>
                        </div>
                   </div>
               </div>
           </div>

           {/* Typography */}
           <div className="space-y-3">
               <label className="text-xs font-bold text-app-primary uppercase tracking-wider px-1">{t.typography}</label>
               <div className="bg-app-surface rounded-xl p-3 space-y-3">
                   <select
                        value={settings.fontFamily}
                        onChange={(e) => onSettingsChange({ ...settings, fontFamily: e.target.value as any })}
                        className="w-full bg-black/20 border border-white/5 rounded-lg px-3 py-2 text-sm outline-none text-white"
                    >
                        {FONTS.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>

                    <div className="flex items-center gap-3">
                        <input type="color" value={settings.textColor} onChange={(e) => onSettingsChange({ ...settings, textColor: e.target.value })} className="h-8 w-10 rounded bg-transparent border-0 cursor-pointer"/>
                        <input type="range" min="20" max="100" value={settings.fontSize} onChange={(e) => onSettingsChange({ ...settings, fontSize: parseInt(e.target.value) })} className="flex-1 accent-app-primary h-1 bg-white/10 rounded-lg appearance-none"/>
                        <span className="text-xs w-6 text-center text-gray-400">{settings.fontSize}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div className="flex bg-black/20 rounded-lg p-1">
                             {['right', 'center', 'left'].map(a => (
                                 <button key={a} onClick={() => onSettingsChange({...settings, textAlign: a as any})} className={`flex-1 py-1 rounded text-xs transition-all ${settings.textAlign === a ? 'bg-white/10 text-white' : 'text-gray-500'}`}>
                                     {(t.aligns as any)[a]}
                                 </button>
                             ))}
                        </div>
                        <div className="flex bg-black/20 rounded-lg p-1">
                             {['start', 'center', 'end'].map(a => (
                                 <button key={a} onClick={() => onSettingsChange({...settings, verticalAlign: a as any})} className={`flex-1 py-1 rounded text-xs transition-all ${settings.verticalAlign === a ? 'bg-white/10 text-white' : 'text-gray-500'}`}>
                                     {a === 'start' ? t.top : a === 'end' ? t.bottom : t.mid}
                                 </button>
                             ))}
                        </div>
                    </div>
               </div>
           </div>

           {/* Branding */}
           <div className="space-y-3">
               <label className="text-xs font-bold text-app-primary uppercase tracking-wider px-1">{t.logoSettings}</label>
               <div className="bg-app-surface rounded-xl p-3 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs text-white cursor-pointer bg-black/20 px-3 py-2 rounded-lg hover:bg-black/40 transition-colors">
                        <ImagePlus className="w-4 h-4 text-app-primary" /> {t.uploadLogo}
                        <input type="file" accept="image/png,image/jpeg" className="hidden" onChange={(e) => handleFileChange(e, 'logo')} />
                    </label>

                    {settings.logoUrl && (
                        <div className="flex items-center gap-2 w-1/2">
                            <span className="text-[10px] text-gray-500">Size</span>
                            <input type="range" min="5" max="30" value={settings.logoSize} onChange={(e) => onSettingsChange({ ...settings, logoSize: parseInt(e.target.value) })} className="flex-1 accent-app-primary h-1 bg-white/10 rounded-lg appearance-none"/>
                        </div>
                    )}
               </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default EditorControls;