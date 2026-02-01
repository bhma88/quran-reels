import React, { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import { Surah, EditionData, StyleSettings, Language } from './types';
import { fetchSurahs, fetchAyahData, getAudioUrl } from './services/quranService';
import EditorControls from './components/EditorControls';
import PreviewCanvas from './components/PreviewCanvas';
import { UI_TEXT } from './translations';
import { PlayCircle, Download, Video, Coffee, BookOpen, Layout, Share2, ArrowLeft, Music, StopCircle } from 'lucide-react';

const DEFAULT_SETTINGS: StyleSettings = {
  aspectRatio: '9:16', 
  fontSize: 38,
  fontFamily: 'amiri',
  textColor: '#ffffff',
  textShadow: 'medium',
  textAlign: 'center',
  verticalAlign: 'center',
  backgroundType: 'video',
  backgroundColor: '#0f172a',
  backgroundImage: null,
  backgroundVideo: 'https://videos.pexels.com/video-files/4253164/4253164-hd_1080_1920_30fps.mp4', 
  backgroundVideoPoster: 'https://images.pexels.com/videos/4253164/pictures/preview-0.jpg',
  backgroundOpacity: 0.6,
  showTranslation: true,
  translationFontSize: 16,
  translationColor: '#fbbf24', // Gold
  showSurahInfo: true,
  surahInfoPosition: 'top',
  surahInfoColor: '#ffffff',
  logoUrl: null,
  logoSize: 15,
  logoOpacity: 0.9
};

function App() {
  const [view, setView] = useState<'landing' | 'app'>('landing');
  const [activeTab, setActiveTab] = useState<'content' | 'style' | 'export'>('content');
  const [language, setLanguage] = useState<Language>('ar');
  const [surahs, setSurahs] = useState<Surah[]>([]);
  
  const [selectedSurahId, setSelectedSurahId] = useState<number>(1);
  const [selectedAyahStart, setSelectedAyahStart] = useState<number>(1);
  const [selectedAyahEnd, setSelectedAyahEnd] = useState<number>(1);
  const [reciterId, setReciterId] = useState<string>('Alafasy_128kbps');
  const [translationId, setTranslationId] = useState<string>('en.sahih');
  
  const [ayahData, setAyahData] = useState<{ arabic: EditionData[]; translation: EditionData[] } | null>(null);
  const [settings, setSettings] = useState<StyleSettings>(DEFAULT_SETTINGS);
  
  // Processing States
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  // Needed for image generation fallback
  const [forcePosterMode, setForcePosterMode] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const stopSignalRef = useRef(false);

  const t = UI_TEXT[language];

  useEffect(() => {
    const loadSurahs = async () => {
      const data = await fetchSurahs();
      setSurahs(data);
    };
    loadSurahs();
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    const loadAyah = async () => {
      const data = await fetchAyahData(selectedSurahId, selectedAyahStart, selectedAyahEnd, translationId);
      setAyahData(data);
    };
    const timer = setTimeout(loadAyah, 300);
    return () => clearTimeout(timer);
  }, [selectedSurahId, selectedAyahStart, selectedAyahEnd, translationId, reciterId]);

  const currentSurah = surahs.find(s => s.number === selectedSurahId);

  // --- Helpers ---

  // Play a single URL returning a promise
  const playAudioFile = (url: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (stopSignalRef.current) {
            resolve();
            return;
        }
        const audio = new Audio(url);
        audio.crossOrigin = "anonymous";
        audioRef.current = audio;
        
        audio.onended = () => resolve();
        audio.onerror = (e) => {
            console.error("Audio error", e);
            resolve(); // Skip on error to continue sequence
        };
        
        audio.play().catch(e => {
            console.error("Play error", e);
            resolve();
        });
    });
  };

  const playSequence = async () => {
      stopSignalRef.current = false;
      for (let i = selectedAyahStart; i <= selectedAyahEnd; i++) {
          if (stopSignalRef.current) break;
          const url = getAudioUrl(reciterId, selectedSurahId, i);
          await playAudioFile(url);
      }
  };

  // --- Handlers ---

  const handleDownloadImage = async () => {
    if (!canvasRef.current || !ayahData) return;
    setIsProcessing(true);
    
    // Temporarily force video to show poster image for html2canvas capture
    if (settings.backgroundType === 'video') {
        setForcePosterMode(true);
        // Wait for re-render
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    try {
      const canvas = await html2canvas(canvasRef.current, {
        useCORS: true,
        scale: 2,
        backgroundColor: null,
        // We don't ignore video here, we rely on the conditional rendering in PreviewCanvas
        // that swaps <video> for <img> when forcePosterMode is true
      });
      const link = document.createElement('a');
      link.download = `QuranReels_${ayahData.arabic[0].surah.englishName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error(err);
      alert("Error generating image.");
    } finally {
      setForcePosterMode(false);
      setIsProcessing(false);
    }
  };

  const handleDownloadAudio = () => {
    // For range, maybe download just the first or open a playlist?
    // Currently just opening the first one for simplicity
    const url = getAudioUrl(reciterId, selectedSurahId, selectedAyahStart);
    window.open(url, '_blank');
  };

  const handleRecordVideo = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        alert(t.browserNotSupported);
        return;
      }

      const confirmStart = confirm(t.videoTip);
      if(!confirmStart) return;

      setIsProcessing(true); 

      // 1. Get Stream (User must select the tab)
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: "browser" },
        audio: true,
        selfBrowserSurface: "include"
      } as any);

      // 2. Start Recording
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp9' });
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `QuranReel_${currentSurah?.englishName}_${selectedAyahStart}-${selectedAyahEnd}.webm`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        setIsRecording(false);
        setIsProcessing(false);
        stopSignalRef.current = true; // Ensure audio loop stops
        if(audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsProcessing(false);

      // 3. Play Audio Sequence
      await playSequence();

      // 4. Stop when sequence finishes
      if (mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }

    } catch (err) {
      console.error("Recording error:", err);
      setIsProcessing(false);
      setIsRecording(false);
    }
  };

  const stopRecordingManually = () => {
      stopSignalRef.current = true;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
      }
      if(audioRef.current) {
          audioRef.current.pause();
      }
  };


  // --- Views ---

  if (view === 'landing') {
      return (
          <div className="relative h-screen w-full overflow-hidden flex flex-col items-center justify-between font-ui text-white bg-app-bg">
              {/* Background Video */}
              <video 
                src="https://videos.pexels.com/video-files/4632895/4632895-hd_1920_1080_25fps.mp4" 
                autoPlay muted loop playsInline 
                className="absolute inset-0 w-full h-full object-cover z-0 opacity-40 mix-blend-overlay"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-app-bg via-app-bg/80 to-app-bg z-0"></div>
              
              <div className="relative z-10 w-full p-6 flex justify-between items-center">
                  <span className="font-bold text-app-primary tracking-widest text-sm">NOUN</span>
                  <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} className="text-xs font-bold bg-white/10 px-3 py-1 rounded-full">
                      {language === 'ar' ? 'English' : 'عربي'}
                  </button>
              </div>

              <div className="relative z-10 text-center space-y-6 animate-fadeIn px-6 max-w-lg">
                  <div className="w-20 h-20 mx-auto border border-app-primary/30 rounded-full flex items-center justify-center backdrop-blur-md bg-app-surface/30 mb-4 shadow-[0_0_30px_rgba(251,191,36,0.2)]">
                      <span className="text-3xl font-amiri text-app-primary">﴾﴿</span>
                  </div>
                  <h1 className="text-5xl font-bold tracking-tight text-white font-amiri drop-shadow-lg leading-tight">{t.appTitle}</h1>
                  <p className="text-lg text-gray-400 font-light">{t.landingSubtitle}</p>
                  
                  <button 
                    onClick={() => setView('app')}
                    className="mt-8 group w-full relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-app-primary text-black rounded-xl text-lg font-bold hover:bg-app-accent transition-all duration-300 shadow-xl shadow-app-primary/20"
                  >
                      {t.landingStart}
                      <PlayCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </button>
              </div>

              <div className="relative z-10 p-6 text-xs text-gray-600">
                  {t.landingFooter}
              </div>
          </div>
      )
  }

  return (
    <div className={`flex flex-col h-screen w-full bg-app-bg text-app-text overflow-hidden ${language === 'ar' ? 'font-ui' : 'font-sans'}`}>
      
      {/* Mobile Top Bar */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/5 bg-app-bg/90 backdrop-blur z-20 shrink-0">
         <div className="flex items-center gap-3">
             <button onClick={() => setView('landing')} className="p-2 rounded-full hover:bg-white/5">
                 <ArrowLeft className="w-5 h-5 text-gray-400" />
             </button>
             <h1 className="font-bold text-lg text-app-text">{t.appTitle}</h1>
         </div>
         <a href="https://buymeacoffee.com/bourahh?status=1" target="_blank" className="bg-[#FFDD00] text-black p-2 rounded-full hover:scale-105 transition-transform">
             <Coffee className="w-5 h-5" />
         </a>
      </div>

      {/* Main Content Area (Preview + Controls) */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
         
         {/* Preview Area */}
         <div className="flex-1 relative bg-black/50 overflow-hidden flex items-center justify-center">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-5"></div>
             
             {isRecording && (
                 <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-1 rounded-full text-xs font-bold animate-pulse z-30 shadow-lg flex items-center gap-2">
                     <div className="w-2 h-2 bg-white rounded-full"></div>
                     {t.recording}
                     <button onClick={stopRecordingManually} className="bg-white/20 px-2 py-0.5 rounded ml-2 text-[10px] flex items-center gap-1 hover:bg-white/30">
                        <StopCircle className="w-3 h-3" /> {t.stopRecording}
                     </button>
                 </div>
             )}

             <div className="w-full h-full flex items-center justify-center p-4 scale-[0.85] md:scale-100 transition-transform">
                <PreviewCanvas
                    ref={canvasRef}
                    arabicData={ayahData?.arabic || null}
                    translationData={ayahData?.translation || null}
                    settings={settings}
                    forcePoster={forcePosterMode}
                />
             </div>
         </div>

         {/* Bottom Sheet / Controls Area */}
         <div className={`bg-app-surface border-t border-white/5 flex flex-col transition-all duration-300 ${activeTab === 'content' ? 'h-[45%]' : activeTab === 'style' ? 'h-[40%]' : 'h-[35%]'} shadow-[0_-5px_20px_rgba(0,0,0,0.3)] z-20`}>
             
             {/* Tab Navigation */}
             <div className="flex border-b border-white/5 shrink-0">
                 <button onClick={() => setActiveTab('content')} className={`flex-1 py-3 text-sm font-medium flex justify-center items-center gap-2 border-b-2 transition-all ${activeTab === 'content' ? 'border-app-primary text-app-primary bg-white/5' : 'border-transparent text-gray-400'}`}>
                     <BookOpen className="w-4 h-4" /> {t.tabContent}
                 </button>
                 <button onClick={() => setActiveTab('style')} className={`flex-1 py-3 text-sm font-medium flex justify-center items-center gap-2 border-b-2 transition-all ${activeTab === 'style' ? 'border-app-primary text-app-primary bg-white/5' : 'border-transparent text-gray-400'}`}>
                     <Layout className="w-4 h-4" /> {t.tabStyle}
                 </button>
                 <button onClick={() => setActiveTab('export')} className={`flex-1 py-3 text-sm font-medium flex justify-center items-center gap-2 border-b-2 transition-all ${activeTab === 'export' ? 'border-app-primary text-app-primary bg-white/5' : 'border-transparent text-gray-400'}`}>
                     <Share2 className="w-4 h-4" /> {t.tabExport}
                 </button>
             </div>

             {/* Tab Content */}
             <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                <EditorControls
                    surahs={surahs}
                    selectedSurah={selectedSurahId}
                    selectedAyahStart={selectedAyahStart}
                    selectedAyahEnd={selectedAyahEnd}
                    maxAyahs={currentSurah?.numberOfAyahs || 7}
                    settings={settings}
                    reciter={reciterId}
                    translationId={translationId}
                    language={language}
                    onSurahChange={(id) => { setSelectedSurahId(id); setSelectedAyahStart(1); setSelectedAyahEnd(1); }}
                    onAyahRangeChange={(start, end) => { setSelectedAyahStart(start); setSelectedAyahEnd(end); }}
                    onSettingsChange={setSettings}
                    onReciterChange={setReciterId}
                    onTranslationChange={setTranslationId}
                    activeTab={activeTab}
                />

                {activeTab === 'export' && (
                    <div className="space-y-4 animate-fadeIn">
                        <div className="bg-black/20 rounded-xl p-4 space-y-4">
                            <button
                                onClick={handleDownloadImage}
                                disabled={isProcessing}
                                className="w-full flex items-center justify-between bg-app-surface border border-white/10 hover:border-app-primary text-white p-4 rounded-xl transition-all group"
                            >
                                <span className="font-bold flex items-center gap-3">
                                    <div className="bg-blue-600/20 p-2 rounded-lg text-blue-400 group-hover:text-blue-300"><Download className="w-5 h-5"/></div>
                                    {t.downloadImage}
                                </span>
                            </button>

                            <button
                                onClick={handleRecordVideo}
                                disabled={isProcessing || isRecording}
                                className="w-full flex items-center justify-between bg-gradient-to-r from-app-primary to-app-accent text-black p-4 rounded-xl shadow-lg shadow-amber-500/10 transition-transform active:scale-95 disabled:opacity-50"
                            >
                                <span className="font-bold flex items-center gap-3">
                                    <div className="bg-black/10 p-2 rounded-lg"><Video className="w-5 h-5"/></div>
                                    {isRecording ? t.recording : t.recordVideo}
                                </span>
                            </button>

                             <button
                                onClick={handleDownloadAudio}
                                className="w-full flex items-center justify-between bg-app-surface border border-white/10 hover:border-app-primary text-white p-4 rounded-xl transition-all group"
                            >
                                <span className="font-bold flex items-center gap-3">
                                    <div className="bg-purple-600/20 p-2 rounded-lg text-purple-400 group-hover:text-purple-300"><Music className="w-5 h-5"/></div>
                                    {t.downloadAudio}
                                </span>
                            </button>
                        </div>
                    </div>
                )}
             </div>
         </div>

      </div>
    </div>
  );
}

export default App;