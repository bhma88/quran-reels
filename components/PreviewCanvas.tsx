import React, { forwardRef } from 'react';
import { StyleSettings, EditionData } from '../types';
import { ASPECT_RATIOS } from '../constants';

interface PreviewCanvasProps {
  arabicData: EditionData[] | null;
  translationData: EditionData[] | null;
  settings: StyleSettings;
  forcePoster?: boolean; // New prop to handle html2canvas capture logic
}

const PreviewCanvas = forwardRef<HTMLDivElement, PreviewCanvasProps>(({
  arabicData,
  translationData,
  settings,
  forcePoster = false
}, ref) => {

  const ratioClass = ASPECT_RATIOS.find(r => r.id === settings.aspectRatio)?.class || 'aspect-[9/16]';
  
  const getShadow = () => {
      switch(settings.textShadow) {
          case 'light': return 'drop-shadow-sm';
          case 'medium': return 'drop-shadow-md';
          case 'heavy': return 'drop-shadow-xl';
          default: return '';
      }
  };

  const getVerticalAlign = () => {
      switch(settings.verticalAlign) {
          case 'start': return 'justify-start pt-24';
          case 'end': return 'justify-end pb-24';
          default: return 'justify-center';
      }
  };

  if (!arabicData || arabicData.length === 0) {
    return (
      <div className={`w-full ${ratioClass} max-w-sm bg-app-surface/50 flex flex-col gap-4 items-center justify-center text-app-muted rounded-2xl border-2 border-dashed border-app-surface mx-auto`}>
        <div className="animate-pulse w-12 h-12 rounded-full bg-app-surface"></div>
        <span className="text-sm opacity-50">جاري تحميل الآيات...</span>
      </div>
    );
  }

  // Ensure surah info exists before rendering
  const surahInfo = arabicData[0].surah;
  if (!surahInfo) {
      return (
        <div className={`w-full ${ratioClass} max-w-sm bg-app-surface/50 flex items-center justify-center text-app-muted rounded-2xl mx-auto`}>
            ...
        </div>
      );
  }

  // Combine text for ranges
  const combinedArabic = arabicData.map(a => 
    `${a.text} <span class="font-amiri text-[0.6em] opacity-80 mx-1 inline-block border rounded-full px-1 border-current relative -top-1 leading-none text-app-primary">${a.numberInSurah.toLocaleString('ar-EG')}</span>`
  ).join(' ');

  const combinedTranslation = translationData?.map(t => 
    `${t.text} (${t.numberInSurah})`
  ).join(' ');

  // Decide background logic
  const isVideo = settings.backgroundType === 'video' && settings.backgroundVideo;
  const showVideo = isVideo && !forcePoster;
  const showPoster = isVideo && forcePoster;

  // Determine background image style
  let bgImageStyle = 'none';
  if (settings.backgroundType === 'image' && settings.backgroundImage) {
      bgImageStyle = `url(${settings.backgroundImage})`;
  } else if (showPoster && settings.backgroundVideoPoster) {
      bgImageStyle = `url(${settings.backgroundVideoPoster})`;
  }

  return (
    <div className="flex justify-center items-center w-full h-full p-4 md:p-8">
      <div
        ref={ref}
        id="ayah-canvas"
        className={`relative w-full max-w-[450px] ${ratioClass} shadow-2xl overflow-hidden flex flex-col items-center ${getVerticalAlign()} px-6 md:px-10 transition-all duration-300 ease-in-out group bg-black mx-auto`}
        style={{
          backgroundColor: settings.backgroundColor,
          backgroundImage: bgImageStyle,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Video Background Layer */}
        {showVideo && (
            <video 
                src={settings.backgroundVideo!} 
                className="absolute inset-0 w-full h-full object-cover z-0" 
                autoPlay 
                muted 
                loop 
                playsInline
                crossOrigin="anonymous" 
            />
        )}

        {/* Overlay */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{ backgroundColor: settings.backgroundColor, opacity: settings.backgroundOpacity }}
        />

        {/* Custom Logo */}
        {settings.logoUrl && (
            <img 
                src={settings.logoUrl} 
                className="absolute top-6 left-6 z-20"
                style={{ 
                    width: `${settings.logoSize}%`,
                    opacity: settings.logoOpacity
                }}
                alt="Logo"
            />
        )}

        {/* Info Header (Top) */}
        {settings.showSurahInfo && settings.surahInfoPosition === 'top' && (
             <div className="absolute top-12 left-0 right-0 z-20 flex justify-center opacity-90" style={{ color: settings.surahInfoColor }}>
                <div className="flex flex-col items-center gap-1">
                    <span className="font-amiri text-xl drop-shadow-md">سورة {surahInfo.name}</span>
                    <div className="w-12 h-0.5 bg-current opacity-50 rounded-full"></div>
                </div>
             </div>
        )}

        {/* Content Container */}
        <div className={`relative z-10 w-full flex flex-col gap-6 ${getShadow()}`} style={{ textAlign: settings.textAlign }}>

          {/* Arabic Text */}
          <div
            dir="rtl"
            className={`leading-relaxed w-full font-${settings.fontFamily}`}
            style={{ fontSize: `${settings.fontSize}px`, lineHeight: 1.7, color: settings.textColor }}
            dangerouslySetInnerHTML={{ __html: combinedArabic }}
          />

          {/* Translation */}
          {settings.showTranslation && translationData && (
            <div
              className="mt-2 font-light opacity-90 leading-relaxed font-ui tracking-wide"
              style={{ fontSize: `${settings.translationFontSize}px`, color: settings.translationColor || settings.textColor }}
            >
              {combinedTranslation}
            </div>
          )}

        </div>

        {/* Info Footer (Bottom) */}
        {settings.showSurahInfo && settings.surahInfoPosition === 'bottom' && (
             <div className="absolute bottom-16 left-0 right-0 z-20 flex justify-center opacity-90" style={{ color: settings.surahInfoColor }}>
                <div className="flex flex-col items-center gap-1">
                     <div className="w-12 h-0.5 bg-current opacity-50 rounded-full"></div>
                    <span className="font-amiri text-lg drop-shadow-md">سورة {surahInfo.name}</span>
                </div>
             </div>
        )}
        
        {/* Branding Watermark - Styled Minimal */}
        <div className="absolute bottom-4 flex w-full justify-center opacity-40 mix-blend-plus-lighter z-20">
             <span className="text-[9px] tracking-[0.2em] font-light text-white uppercase">Quran Reels Noun</span>
        </div>
      </div>
    </div>
  );
});

PreviewCanvas.displayName = 'PreviewCanvas';

export default PreviewCanvas;