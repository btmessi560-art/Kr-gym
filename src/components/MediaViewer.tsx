import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Pause, Play, Trash2, Film } from 'lucide-react';
import type { Lang } from '../types';
import { deleteCustomMedia, getCustomMedia, saveCustomMedia } from '../utils/mediaDb';

interface MediaViewerProps {
  mediaKey: string; // e.g. 'ex:Barbell_Squat' or 'eq:leg-extension'
  images: string[]; // full verified image URLs (0 or 2 frames)
  alt: string;
  lang: Lang;
  source?: string;
  license?: string;
  allowUpload?: boolean;
  compact?: boolean; // true for card thumbnails
  autoPlay?: boolean;
  className?: string;
  onMediaChanged?: () => void;
}

export function MediaViewer({
  mediaKey,
  images,
  alt,
  lang,
  source,
  license,
  allowUpload = false,
  compact = false,
  autoPlay = false,
  className = '',
  onMediaChanged,
}: MediaViewerProps) {
  const isAr = lang === 'ar';
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [customKind, setCustomKind] = useState<'image' | 'video' | null>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(() => {
    if (!autoPlay) return false;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [loadedUrls, setLoadedUrls] = useState<Record<string, boolean>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setFailedUrls({});
    setFrame(0);
  }, [mediaKey]);

  // Load any user-uploaded media from IndexedDB
  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    getCustomMedia(mediaKey).then((rec) => {
      if (!active) return;
      if (rec) {
        objectUrl = URL.createObjectURL(rec.blob);
        setCustomUrl(objectUrl);
        setCustomKind(rec.kind);
      } else {
        setCustomUrl(null);
        setCustomKind(null);
      }
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mediaKey]);

  // Alternate start/end frames for GIF-like loop
  const validImages = images.filter((u) => !failedUrls[u]);
  useEffect(() => {
    if (!playing || validImages.length < 2 || customUrl) return;
    const id = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % validImages.length);
    }, 850);
    return () => window.clearInterval(id);
  }, [playing, validImages.length, customUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const rec = await saveCustomMedia(mediaKey, file);
      if (customUrl) URL.revokeObjectURL(customUrl);
      const url = URL.createObjectURL(rec.blob);
      setCustomUrl(url);
      setCustomKind(rec.kind);
      onMediaChanged?.();
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'UNSUPPORTED_TYPE') {
        setUploadError(
          isAr
            ? 'نوع الملف غير مدعوم. استخدم JPG / PNG / WebP / GIF / MP4 / WebM.'
            : 'Unsupported file type. Use JPG, PNG, WebP, GIF, MP4, or WebM.'
        );
      } else if (code === 'FILE_TOO_LARGE') {
        setUploadError(
          isAr ? 'حجم الملف أكبر من ٢٥ ميجابايت.' : 'File exceeds the 25 MB limit.'
        );
      } else {
        setUploadError(isAr ? 'تعذر حفظ الملف.' : 'Could not save file.');
      }
    }
  };

  const handleRemoveCustom = async () => {
    await deleteCustomMedia(mediaKey);
    if (customUrl) URL.revokeObjectURL(customUrl);
    setCustomUrl(null);
    setCustomKind(null);
    onMediaChanged?.();
  };

  const activeIndex = validImages.length > 0 ? frame % validImages.length : 0;
  const activeSrc = validImages[activeIndex];
  const isActiveLoaded = activeSrc ? Boolean(loadedUrls[activeSrc]) : false;

  const renderPlaceholder = () => (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#0b0b0f] p-4 text-center">
      <Film className={`${compact ? 'h-6 w-6' : 'h-9 w-9'} text-zinc-500`} aria-hidden="true" />
      <p className={`${compact ? 'text-xs' : 'text-sm'} font-semibold text-zinc-300`}>
        {isAr ? 'الوسائط قريباً' : 'Media coming soon'}
      </p>
      {!compact && (
        <p className="max-w-xs text-xs text-zinc-400">
          {isAr
            ? 'لا نعرض صوراً غير مطابقة. يمكنك رفع صورتك أو مقطع MP4 لهذا العنصر.'
            : 'We never show mismatched photos. You can upload your own photo or MP4 clip for this item.'}
        </p>
      )}
    </div>
  );

  return (
    <div className={`space-y-2 ${className}`}>
      <div
        className={`relative overflow-hidden rounded-xl border border-white/10 ${
          compact ? 'aspect-[4/3] bg-[#0b0b0f]' : 'h-64 bg-black sm:h-80'
        }`}
      >
        {customUrl ? (
          customKind === 'video' ? (
            <video
              src={customUrl}
              controls={!compact}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full bg-black object-contain"
            />
          ) : (
            <img
              src={customUrl}
              alt={alt}
              loading="lazy"
              className="h-full w-full bg-black object-contain"
            />
          )
        ) : activeSrc ? (
          <>
            {!isActiveLoaded && (
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center bg-[#111117] text-[11px] font-medium text-zinc-400"
              >
                {isAr ? 'جارٍ تحميل الصورة...' : 'Loading photo...'}
              </div>
            )}
            <img
              src={activeSrc}
              alt={alt}
              loading="lazy"
              referrerPolicy="no-referrer"
              onLoad={() =>
                setLoadedUrls((prev) => ({
                  ...prev,
                  [activeSrc]: true,
                }))
              }
              onError={() =>
                setFailedUrls((prev) => ({
                  ...prev,
                  [activeSrc]: true,
                }))
              }
              className={`h-full w-full transition-opacity duration-200 ${
                compact ? 'object-cover object-center' : 'bg-black object-contain'
              } ${isActiveLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          </>
        ) : (
          renderPlaceholder()
        )}

        {/* Play/Pause loop button for real start/end exercise photos */}
        {!customUrl && validImages.length >= 2 && !compact && (
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? (isAr ? 'إيقاف الحركة' : 'Pause loop') : (isAr ? 'تشغيل الحركة' : 'Play loop')}
              className="kr-btn inline-flex min-h-[40px] items-center gap-2 bg-[#07070a]/90 px-3 text-xs text-white"
            >
              {playing ? <Pause className="h-4 w-4 text-[#ff1a2c]" /> : <Play className="h-4 w-4 text-[#ff1a2c]" />}
              <span>{playing ? (isAr ? 'إيقاف' : 'Pause') : (isAr ? 'تشغيل' : 'Play')}</span>
            </button>
            <span dir="ltr" className="rounded-lg bg-[#07070a]/85 px-2.5 py-1 text-xs font-semibold text-zinc-200 tabular-nums">
              {activeIndex + 1} / {validImages.length}
            </span>
          </div>
        )}
      </div>

      {/* Upload & Source Controls (shown in detail dialogs) */}
      {allowUpload && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
              onChange={handleFileChange}
              className="sr-only"
              aria-label={isAr ? 'رفع صورة أو فيديو' : 'Upload photo or MP4 clip'}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="kr-btn inline-flex min-h-[40px] items-center gap-2 px-3 text-xs"
            >
              <ImagePlus className="h-4 w-4 text-[#ff1a2c]" />
              <span>
                {customUrl
                  ? isAr
                    ? 'استبدال الصورة / MP4'
                    : 'Replace photo / MP4'
                  : isAr
                    ? 'رفع صورة أو فيديو MP4'
                    : 'Upload photo / MP4'}
              </span>
            </button>
            {customUrl && (
              <button
                type="button"
                onClick={handleRemoveCustom}
                className="kr-btn inline-flex min-h-[40px] items-center gap-1.5 px-3 text-xs text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isAr ? 'حذف الملف المرفوع' : 'Remove custom'}</span>
              </button>
            )}
          </div>

          {!customUrl && source && (
            <span className="text-[11px] text-zinc-400">
              {isAr ? 'المصدر:' : 'Source:'}{' '}
              <bdi dir="ltr">
                {source}
                {license ? ` · ${license}` : ''}
              </bdi>
            </span>
          )}
          {customUrl && (
            <span className="text-[11px] text-[#ff1a2c]">
              {isAr ? 'وسائطك المحفوظة محلياً' : 'Your saved local media'}
            </span>
          )}
        </div>
      )}

      {uploadError && (
        <p role="alert" className="text-xs font-medium text-red-300">
          {uploadError}
        </p>
      )}
    </div>
  );
}
