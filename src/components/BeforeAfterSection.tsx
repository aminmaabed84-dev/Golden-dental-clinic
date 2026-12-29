import {
  ArrowLeftRight,
  ArrowUpRight,
  ImagePlus,
  Instagram,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { CLINIC_INFO } from '../data/content';
import type { Lang } from '../types';

const SAMPLE_SMILE_URL = '/src/assets/images/dental_smile_macro_1798561764044.jpg';

interface BeforeAfterSectionProps {
  lang: Lang;
}

const COPY: Record<
  Lang,
  {
    kicker: string;
    title: string;
    subtitle: string;
    beforeTag: string;
    beforeSub: string;
    afterTag: string;
    afterSub: string;
    shadeBeforeLabel: string;
    shadeAfterLabel: string;
    uploadBefore: string;
    uploadAfter: string;
    replaceBefore: string;
    replaceAfter: string;
    swapBtn: string;
    centerBtn: string;
    resetPreviewBtn: string;
    dragHint: string;
    previewBadge: string;
    customBadge: string;
    previewNote: string;
    localOnlyNote: string;
    dropOverlayLeft: string;
    dropOverlayRight: string;
    instagramCta: string;
    invalidFileError: string;
  }
> = {
  ar: {
    kicker: 'تبييض وتجميل الأسنان · مقارنة تفاعلية',
    title: 'نتائج العلاج قبل وبعد',
    subtitle:
      'اسحب الفاصل العمودي يمينًا ويسارًا للمقارنة السلسة بين درجة الأسنان الدافئة قبل التبييض والإشراقة الطبيعية المتوازنة بعد العلاج.',
    beforeTag: 'BEFORE',
    beforeSub: 'قبل العلاج',
    afterTag: 'AFTER',
    afterSub: 'بعد العلاج',
    shadeBeforeLabel: 'A3.5 · قبل التبييض',
    shadeAfterLabel: 'B1 · بعد التبييض',
    uploadBefore: 'رفع صورة BEFORE',
    uploadAfter: 'رفع صورة AFTER',
    replaceBefore: 'تغيير BEFORE',
    replaceAfter: 'تغيير AFTER',
    swapBtn: 'تبديل الصورتين',
    centerBtn: 'المنتصف 50%',
    resetPreviewBtn: 'العودة للمعاينة',
    dragHint: 'اسحب الفاصل يمينًا ويسارًا للمقارنة',
    previewBadge: 'معاينة توضيحية للتبييض',
    customBadge: 'صور العيادة المرفوعة',
    previewNote: 'صورة توضيحية تقريبية لتأثير التبييض — يمكنك رفع صور حالات العيادة الحقيقية في أي وقت.',
    localOnlyNote: 'تُعاين الصور المرفوعة محليًا في متصفحك فقط ولا تُرفع إلى أي خادم.',
    dropOverlayLeft: 'أفلت هنا كصورة BEFORE',
    dropOverlayRight: 'أفلت هنا كصورة AFTER',
    instagramCta: 'أعمال العيادة في إنستغرام',
    invalidFileError: 'يرجى اختيار ملف صورة صالح (JPG, PNG, WebP).',
  },
  fr: {
    kicker: 'Blanchiment & esthétique · Comparaison interactive',
    title: 'Résultats Avant & Après',
    subtitle:
      'Faites glisser le séparateur vertical pour comparer avec fluidité la teinte naturelle avant éclaircissement et l’éclat équilibré obtenu après le soin.',
    beforeTag: 'BEFORE',
    beforeSub: 'Avant le soin',
    afterTag: 'AFTER',
    afterSub: 'Après le soin',
    shadeBeforeLabel: 'A3.5 · Avant soin',
    shadeAfterLabel: 'B1 · Après soin',
    uploadBefore: 'Charger BEFORE',
    uploadAfter: 'Charger AFTER',
    replaceBefore: 'Remplacer BEFORE',
    replaceAfter: 'Remplacer AFTER',
    swapBtn: 'Inverser',
    centerBtn: 'Centre 50%',
    resetPreviewBtn: 'Revenir à l’aperçu',
    dragHint: 'Glissez le séparateur pour comparer',
    previewBadge: 'Aperçu illustratif d’éclaircissement',
    customBadge: 'Photos cliniques importées',
    previewNote:
      'Simulation visuelle indicative du blanchiment — importez vos vraies photos cliniques ci-dessous à tout moment.',
    localOnlyNote: 'Aperçu local dans votre navigateur uniquement — aucune image n’est publiée ni transmise.',
    dropOverlayLeft: 'Déposer en BEFORE',
    dropOverlayRight: 'Déposer en AFTER',
    instagramCta: 'Voir les cas sur Instagram',
    invalidFileError: 'Veuillez sélectionner un fichier image valide (JPG, PNG, WebP).',
  },
};

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Generates pixel-aligned BEFORE (warm A3.5 enamel) and AFTER (luminous natural B1 enamel)
 * frames strictly targeting enamel pixels inside the mouth ellipse so lips, gums, skin,
 * and studio lighting stay completely natural and identical across both sides.
 */
function buildAlignedWhiteningPair(img: HTMLImageElement): { before: string; after: string } | null {
  const maxW = 1280;
  const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!sCtx) return null;
  sCtx.drawImage(img, 0, 0, w, h);

  const srcData = sCtx.getImageData(0, 0, w, h);
  const base = srcData.data;

  const beforeImage = sCtx.createImageData(w, h);
  const afterImage = sCtx.createImageData(w, h);
  const bData = beforeImage.data;
  const aData = afterImage.data;

  for (let y = 0; y < h; y++) {
    const ny = (y / h - 0.51) / 0.30; // mouth vertical window
    const ny2 = ny * ny;

    for (let x = 0; x < w; x++) {
      const nx = (x / w - 0.50) / 0.43; // mouth horizontal window
      const dist2 = nx * nx + ny2;
      const idx = (y * w + x) * 4;

      const r = base[idx];
      const g = base[idx + 1];
      const b = base[idx + 2];
      const a = base[idx + 3];

      // Outside mouth ellipse: copy verbatim (skin & outer lips untouched)
      if (dist2 >= 1.25) {
        bData[idx] = r;
        bData[idx + 1] = g;
        bData[idx + 2] = b;
        bData[idx + 3] = a;
        aData[idx] = r;
        aData[idx + 1] = g;
        aData[idx + 2] = b;
        aData[idx + 3] = a;
        continue;
      }

      const spatial = 1 - smoothstep(0.62, 1.22, dist2);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const rgDiff = r - g;

      // Enamel signature: bright, low red-excess vs pink gums/lips, neutral/warm-ivory balance
      const wLum = smoothstep(78, 134, lum);
      const wNotRed = 1 - smoothstep(26, 46, rgDiff);
      const wBlueRatio = smoothstep(0.50, 0.70, b / Math.max(r, 1));
      const mask = spatial * wLum * wNotRed * wBlueRatio;

      if (mask <= 0.004) {
        bData[idx] = r;
        bData[idx + 1] = g;
        bData[idx + 2] = b;
        bData[idx + 3] = a;
        aData[idx] = r;
        aData[idx + 1] = g;
        aData[idx + 2] = b;
        aData[idx + 3] = a;
        continue;
      }

      // BEFORE: authentic warm A3.5 tea/coffee-tinted enamel with gentle unpolished warmth
      const befR = r * 0.94 + 4;
      const befG = g * 0.84;
      const befB = b * 0.61;

      bData[idx] = Math.min(255, Math.max(0, r + (befR - r) * mask));
      bData[idx + 1] = Math.min(255, Math.max(0, g + (befG - g) * mask));
      bData[idx + 2] = Math.min(255, Math.max(0, b + (befB - b) * mask));
      bData[idx + 3] = a;

      // AFTER: luminous natural pearl-ivory B1 enamel with soft highlight rolloff (not artificial cyan-white)
      const neutral = Math.min(250, lum * 1.13 + 10);
      const aftR = Math.min(250, neutral * 1.005);
      const aftG = Math.min(249, neutral * 0.998);
      const aftB = Math.min(247, neutral * 0.975);

      const mAfter = mask * 0.88;
      aData[idx] = Math.min(255, Math.max(0, r + (aftR - r) * mAfter));
      aData[idx + 1] = Math.min(255, Math.max(0, g + (aftG - g) * mAfter));
      aData[idx + 2] = Math.min(255, Math.max(0, b + (aftB - b) * mAfter));
      aData[idx + 3] = a;
    }
  }

  sCtx.putImageData(beforeImage, 0, 0);
  const before = srcCanvas.toDataURL('image/jpeg', 0.92);

  sCtx.putImageData(afterImage, 0, 0);
  const after = srcCanvas.toDataURL('image/jpeg', 0.92);

  return { before, after };
}

export function BeforeAfterSection({ lang }: BeforeAfterSectionProps) {
  const t = COPY[lang];

  const [previewPair, setPreviewPair] = useState<{ before: string; after: string } | null>(null);
  const [customBeforeUrl, setCustomBeforeUrl] = useState<string | null>(null);
  const [customAfterUrl, setCustomAfterUrl] = useState<string | null>(null);
  const [customBeforeName, setCustomBeforeName] = useState<string | null>(null);
  const [customAfterName, setCustomAfterName] = useState<string | null>(null);
  const [sliderValue, setSliderValue] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [dropSide, setDropSide] = useState<'before' | 'after' | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const beforeLayerRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const beforeLabelRef = useRef<HTMLDivElement>(null);
  const afterLabelRef = useRef<HTMLDivElement>(null);
  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);

  const positionRef = useRef(50);
  const draggingRef = useRef(false);
  const hasIntroSweptRef = useRef(false);
  const customBeforeRef = useRef<string | null>(null);
  const customAfterRef = useRef<string | null>(null);

  useEffect(() => {
    customBeforeRef.current = customBeforeUrl;
  }, [customBeforeUrl]);

  useEffect(() => {
    customAfterRef.current = customAfterUrl;
  }, [customAfterUrl]);

  // Process the studio macro smile photograph once into aligned BEFORE / AFTER enamel frames
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      try {
        const pair = buildAlignedWhiteningPair(img);
        if (pair && active) {
          setPreviewPair(pair);
        }
      } catch {
        // Fallback smoothly to original macro image
      }
    };
    img.src = SAMPLE_SMILE_URL;
    return () => {
      active = false;
    };
  }, []);

  // Revoke custom object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (customBeforeRef.current) URL.revokeObjectURL(customBeforeRef.current);
      if (customAfterRef.current) URL.revokeObjectURL(customAfterRef.current);
    };
  }, []);

  /**
   * Updates split position directly on GPU-composited styles
   * for zero-jank 60fps dragging on desktop and mobile.
   */
  const applyPosition = useCallback((nextPct: number, syncAriaState = false) => {
    const clamped = Math.max(0, Math.min(100, nextPct));
    positionRef.current = clamped;

    if (beforeLayerRef.current) {
      beforeLayerRef.current.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
    }
    if (dividerRef.current) {
      dividerRef.current.style.left = `${clamped.toFixed(2)}%`;
      dividerRef.current.setAttribute('aria-valuenow', String(Math.round(clamped)));
    }
    if (beforeLabelRef.current) {
      beforeLabelRef.current.style.opacity = clamped < 12 ? '0' : '1';
    }
    if (afterLabelRef.current) {
      afterLabelRef.current.style.opacity = clamped > 88 ? '0' : '1';
    }

    if (syncAriaState) {
      setSliderValue(Math.round(clamped));
    }
  }, []);

  // Subtle entrance sweep (62% -> 50%) when the slider first enters the viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el || hasIntroSweptRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasIntroSweptRef.current) return;
        hasIntroSweptRef.current = true;
        observer.disconnect();

        const start = performance.now();
        const duration = 950;
        const animate = (now: number) => {
          if (draggingRef.current) return;
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          const pct = 62 - 12 * eased;
          applyPosition(pct, p === 1);
          if (p < 1) {
            rafId = window.requestAnimationFrame(animate);
          }
        };
        rafId = window.requestAnimationFrame(animate);
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [applyPosition]);

  const updateFromClientX = useCallback(
    (clientX: number, syncAriaState = false) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const rawPct = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
      applyPosition(rawPct, syncAriaState);
    },
    [applyPosition]
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setIsDragging(true);
    updateFromClientX(e.clientX, false);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX, false);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    updateFromClientX(e.clientX, true);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      applyPosition(positionRef.current - step, true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      applyPosition(positionRef.current + step, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      applyPosition(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      applyPosition(100, true);
    }
  };

  const assignClinicImage = useCallback(
    (side: 'before' | 'after', file: File) => {
      if (!file.type.startsWith('image/')) {
        setFileError(t.invalidFileError);
        return;
      }
      setFileError(null);
      const nextUrl = URL.createObjectURL(file);
      if (side === 'before') {
        if (customBeforeRef.current) URL.revokeObjectURL(customBeforeRef.current);
        setCustomBeforeUrl(nextUrl);
        setCustomBeforeName(file.name);
      } else {
        if (customAfterRef.current) URL.revokeObjectURL(customAfterRef.current);
        setCustomAfterUrl(nextUrl);
        setCustomAfterName(file.name);
      }
    },
    [t.invalidFileError]
  );

  const handleFileChange = (side: 'before' | 'after') => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) assignClinicImage(side, file);
    e.target.value = '';
  };

  const handleStageDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!Array.from(e.dataTransfer.types).includes('Files')) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    setDropSide(e.clientX - rect.left < rect.width / 2 ? 'before' : 'after');
  };

  const handleStageDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setDropSide(null);
  };

  const handleStageDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!Array.from(e.dataTransfer.types).includes('Files')) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const side = e.clientX - rect.left < rect.width / 2 ? 'before' : 'after';
    setDropSide(null);
    const file = e.dataTransfer.files?.[0];
    if (file) assignClinicImage(side, file);
  };

  const handleSwapImages = () => {
    const b = customBeforeUrl;
    const a = customAfterUrl;
    const bn = customBeforeName;
    const an = customAfterName;
    setCustomBeforeUrl(a);
    setCustomAfterUrl(b);
    setCustomBeforeName(an);
    setCustomAfterName(bn);
  };

  const handleResetToPreview = () => {
    if (customBeforeRef.current) URL.revokeObjectURL(customBeforeRef.current);
    if (customAfterRef.current) URL.revokeObjectURL(customAfterRef.current);
    setCustomBeforeUrl(null);
    setCustomAfterUrl(null);
    setCustomBeforeName(null);
    setCustomAfterName(null);
    setFileError(null);
    applyPosition(50, true);
  };

  const hasAnyCustom = Boolean(customBeforeUrl || customAfterUrl);
  const hasBothCustom = Boolean(customBeforeUrl && customAfterUrl);

  const displayedBeforeUrl = customBeforeUrl ?? previewPair?.before ?? SAMPLE_SMILE_URL;
  const displayedAfterUrl = customAfterUrl ?? previewPair?.after ?? SAMPLE_SMILE_URL;

  return (
    <section
      id="before-after"
      className="border-b border-black/[0.06] py-16 transition-colors duration-200 sm:py-24 dark:border-white/[0.07]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div data-reveal className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#8E6B23] sm:text-sm dark:text-[#DFC076]">
              {t.kicker}
            </p>
            <h2
              className="font-display mt-2.5 font-bold tracking-tight text-[#141311] dark:text-[#F5F2EB]"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
            >
              {t.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4E4A45] dark:text-[#C0BAAD]">
              {t.subtitle}
            </p>
          </div>

          <div className="liquid-glass-subtle inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-xs font-medium text-[#4E4A45] lg:self-end dark:text-[#C0BAAD]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8E6B23] dark:text-[#DFC076]" />
            <span>{hasAnyCustom ? t.customBadge : t.previewBadge}</span>
          </div>
        </div>

        {/* Large Interactive Liquid Glass Comparison Frame (forced LTR so BEFORE = Left, AFTER = Right) */}
        <div
          data-reveal
          data-reveal-delay="1"
          className="liquid-glass-dark mt-10 overflow-hidden rounded-3xl"
        >
          {/* Top Stage Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.10] px-5 py-3.5 sm:px-7">
            <span dir="ltr" className="font-brand text-sm tracking-[0.14em] text-[#DFC076]">
              GOLDEN DENTAL CLINIC
            </span>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A39D8F]">
              <button
                type="button"
                onClick={() => applyPosition(50, true)}
                className="btn-luxe inline-flex items-center gap-1.5 rounded-md border border-[#2C2821] bg-[#16161A] px-2.5 py-1 text-[11px] font-medium text-[#DFC076] hover:border-[#C9A44C]/60 hover:bg-[#1D1C21]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{t.centerBtn}</span>
              </button>

              {hasBothCustom && (
                <button
                  type="button"
                  onClick={handleSwapImages}
                  className="btn-luxe inline-flex items-center gap-1.5 rounded-md border border-[#2C2821] bg-[#16161A] px-2.5 py-1 text-[11px] font-medium text-[#E6E1D6] hover:border-[#C9A44C]/60"
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  <span>{t.swapBtn}</span>
                </button>
              )}

              {hasAnyCustom && (
                <button
                  type="button"
                  onClick={handleResetToPreview}
                  className="btn-luxe inline-flex items-center gap-1.5 rounded-md border border-[#2C2821] bg-[#16161A] px-2.5 py-1 text-[11px] font-medium text-[#C7BFA9] hover:border-[#A85C4E] hover:text-[#F0B4A8]"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>{t.resetPreviewBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Drag Stage */}
          <div
            ref={stageRef}
            dir="ltr"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDragOver={handleStageDragOver}
            onDragLeave={handleStageDragLeave}
            onDrop={handleStageDrop}
            className={`relative aspect-[16/10] min-h-[290px] w-full max-h-[580px] select-none overflow-hidden bg-[#0B0B0D] sm:aspect-[16/9] sm:min-h-[400px] ${
              isDragging ? 'cursor-grabbing' : 'cursor-ew-resize'
            }`}
            style={{ touchAction: 'pan-y' }}
          >
            {/* ---------------- AFTER Layer (RIGHT / Base) ---------------- */}
            <div className="absolute inset-0">
              <img
                src={displayedAfterUrl}
                alt={customAfterName ? `After: ${customAfterName}` : 'Dental smile whitening after treatment preview'}
                draggable={false}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>

            {/* ---------------- BEFORE Layer (LEFT / Clipped Top) ---------------- */}
            <div
              ref={beforeLayerRef}
              className="absolute inset-0 will-change-[clip-path]"
              style={{ clipPath: 'inset(0 50% 0 0)' }}
            >
              <img
                src={displayedBeforeUrl}
                alt={customBeforeName ? `Before: ${customBeforeName}` : 'Dental smile whitening before treatment preview'}
                draggable={false}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>

            {/* Subtle top/bottom vignette for crisp label legibility */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 to-transparent"
              aria-hidden="true"
            />

            {/* Elegant Frosted BEFORE Label (Top-Left) */}
            <div
              ref={beforeLabelRef}
              className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-3.5 py-1.5 backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-200 sm:left-6 sm:top-6"
              style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.28)' }}
            >
              <span className="font-brand text-xs font-bold tracking-[0.16em] text-[#F5F2EB] sm:text-sm">
                {t.beforeTag}
              </span>
              <span className="border-l border-white/25 pl-2 text-[11px] font-medium text-[#E0DACD]">
                {t.beforeSub}
              </span>
            </div>

            {/* Elegant Frosted AFTER Label (Top-Right) */}
            <div
              ref={afterLabelRef}
              className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full border border-[#DFC076]/50 bg-black/45 px-3.5 py-1.5 backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-200 sm:right-6 sm:top-6"
              style={{ boxShadow: 'inset 0 1px 0 rgba(245,229,182,0.34)' }}
            >
              <span className="border-r border-[#DFC076]/40 pr-2 text-[11px] font-medium text-[#DFC076]">
                {t.afterSub}
              </span>
              <span className="font-brand text-xs font-bold tracking-[0.16em] text-[#F5E5B6] sm:text-sm">
                {t.afterTag}
              </span>
            </div>

            {/* Bottom Corner Shade Indicators (Preview mode only) */}
            {!customBeforeUrl && (
              <span
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className="pointer-events-none absolute bottom-4 left-4 z-10 hidden rounded-md bg-black/55 px-2.5 py-1 text-[11px] font-medium text-[#E0D8C8] backdrop-blur-sm sm:inline-block"
              >
                {t.shadeBeforeLabel}
              </span>
            )}
            {!customAfterUrl && (
              <span
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className="pointer-events-none absolute bottom-4 right-4 z-10 hidden rounded-md bg-black/55 px-2.5 py-1 text-[11px] font-medium text-[#F5E5B6] backdrop-blur-sm sm:inline-block"
              >
                {t.shadeAfterLabel}
              </span>
            )}

            {/* Bottom center drag hint */}
            <div
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              className={`pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/60 px-3 py-1 text-[11px] text-[#EDE8DE] backdrop-blur-sm transition-opacity duration-200 ${
                isDragging ? 'opacity-0' : 'opacity-90'
              }`}
            >
              {t.dragHint}
            </div>

            {/* File Drop Side Highlight */}
            {dropSide && (
              <div
                className={`pointer-events-none absolute inset-y-0 z-30 flex w-1/2 items-center justify-center border-2 border-dashed border-[#DFC076] bg-[#C9A44C]/18 backdrop-blur-sm ${
                  dropSide === 'before' ? 'left-0' : 'right-0'
                }`}
              >
                <span
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  className="rounded-md bg-[#0E0E11]/90 px-4 py-2 text-xs font-semibold text-[#F5E5B6]"
                >
                  {dropSide === 'before' ? t.dropOverlayLeft : t.dropOverlayRight}
                </span>
              </div>
            )}

            {/* Draggable Vertical Gold Divider & Handle */}
            <div
              ref={dividerRef}
              role="slider"
              tabIndex={0}
              aria-label={
                lang === 'ar' ? 'فاصل مقارنة قبل وبعد العلاج' : 'Séparateur de comparaison avant et après'
              }
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={sliderValue}
              onKeyDown={handleKeyDown}
              className="group absolute inset-y-0 z-20 -translate-x-1/2 focus:outline-none"
              style={{ left: '50%', touchAction: 'none' }}
            >
              <div
                className="mx-auto h-full w-[2px] shadow-[0_0_16px_rgba(201,164,76,0.7)]"
                style={{
                  background: 'linear-gradient(to bottom, #F5E5B6 0%, #C9A44C 50%, #F5E5B6 100%)',
                }}
              />

              <div
                className={`liquid-glass-fab absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#DFC076]/90 bg-[#0E0E11]/70 text-[#F5E5B6] transition-transform duration-150 group-hover:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-[#C9A44C]/40 ${
                  isDragging ? 'scale-110 bg-[#1B1811]/85' : ''
                }`}
              >
                <ArrowLeftRight className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Bottom Controls: Real Clinic Photo Uploaders + Discreet Disclaimer */}
          <div className="flex flex-col justify-between gap-4 border-t border-white/[0.10] px-5 py-4 sm:px-7 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={beforeInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange('before')}
                className="hidden"
              />
              <input
                ref={afterInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange('after')}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => beforeInputRef.current?.click()}
                className="btn-luxe inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-[#F5F2EB] hover:border-[#DFC076] hover:bg-white/[0.11] hover:text-[#DFC076]"
              >
                <ImagePlus className="h-4 w-4 shrink-0 text-[#C9A44C]" />
                <span>{customBeforeUrl ? t.replaceBefore : t.uploadBefore}</span>
              </button>

              <button
                type="button"
                onClick={() => afterInputRef.current?.click()}
                className="btn-luxe inline-flex h-10 items-center gap-2 rounded-full border border-[#DFC076]/55 bg-[#C9A44C]/18 px-4 text-xs font-semibold text-[#F5E5B6] hover:border-[#DFC076] hover:bg-[#C9A44C]/28"
              >
                <Upload className="h-4 w-4 shrink-0 text-[#DFC076]" />
                <span>{customAfterUrl ? t.replaceAfter : t.uploadAfter}</span>
              </button>

              <a
                href={CLINIC_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-10 items-center gap-1.5 px-2 text-xs font-medium text-[#B5AEA0] underline-offset-4 transition-colors hover:text-[#DFC076] hover:underline"
              >
                <Instagram className="h-3.5 w-3.5 shrink-0" />
                <span>{t.instagramCta}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>

            <p className="text-[11px] leading-relaxed text-[#9C9587] lg:max-w-sm lg:text-end">
              {fileError ? (
                <span className="font-medium text-[#F0B4A8]">{fileError}</span>
              ) : hasAnyCustom ? (
                t.localOnlyNote
              ) : (
                t.previewNote
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
