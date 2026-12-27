import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ImagePlus, Search } from 'lucide-react';
import type { EquipmentItem, Lang } from '../types';
import { EQUIPMENT_GROUPS, MUSCLE_LABELS, labelOf } from '../data/taxonomy';
import { filterEquipment } from '../utils/catalogLink';
import { listCustomMediaKeys } from '../utils/mediaDb';
import { MediaViewer } from './MediaViewer';

interface EquipmentLibraryProps {
  items: EquipmentItem[];
  lang: Lang;
  mediaRefreshToken: number;
  onSelectEquipment: (item: EquipmentItem) => void;
}

export function EquipmentLibrary({
  items,
  lang,
  mediaRefreshToken,
  onSelectEquipment,
}: EquipmentLibraryProps) {
  const isAr = lang === 'ar';
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState('all');
  const [uploadedKeys, setUploadedKeys] = useState<Set<string>>(new Set());
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    listCustomMediaKeys().then(setUploadedKeys);
  }, [mediaRefreshToken]);

  const filtered = useMemo(
    () => filterEquipment(items, query, activeGroup),
    [items, query, activeGroup]
  );

  return (
    <section aria-labelledby="equipment-heading" className="space-y-5">
      <div>
        <h2 id="equipment-heading" className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          {isAr ? 'مكتبة الأجهزة والأدوات' : 'Equipment Library'}
        </h2>
        <p className="mt-1 text-sm text-zinc-400 tabular-nums">
          {isAr
            ? `${filtered.length} من ${items.length} جهاز وأداة في الصالات التجارية · اضغط على أي جهاز للشرح وضبط المقعد ورفع صورتك أو فيديو MP4.`
            : `${filtered.length} of ${items.length} commercial gym machines & tools · Tap any item for setup, safety tips, linked exercises, or to upload your own photo/MP4.`}
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search
          className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isAr
              ? 'ابحث بالاسم أو الاسم البديل (مثل: باتر فلاي، سميث، تراب بار)...'
              : 'Search by name or alt name (e.g. Pec Deck, Smith, Trap Bar)...'
          }
          aria-label={isAr ? 'ابحث عن جهاز' : 'Search equipment'}
          className="kr-control min-h-[44px] w-full ps-10 pe-3 text-sm"
        />
      </div>

      {/* Group filter buttons */}
      <div className="flex flex-wrap gap-2" role="group" aria-label={isAr ? 'مجموعة الأجهزة' : 'Equipment groups'}>
        <button
          type="button"
          onClick={() => setActiveGroup('all')}
          className={`kr-btn min-h-[40px] whitespace-nowrap px-3.5 text-xs ${
            activeGroup === 'all' ? 'kr-btn-gold' : ''
          }`}
        >
          {isAr ? 'الكل' : 'All'} ({items.length})
        </button>
        {EQUIPMENT_GROUPS.map((g) => {
          const count = items.filter((i) => i.groupId === g.id).length;
          if (count === 0) return null;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGroup(g.id)}
              className={`kr-btn min-h-[40px] whitespace-nowrap px-3.5 text-xs ${
                activeGroup === g.id ? 'kr-btn-gold' : ''
              }`}
            >
              {isAr ? g.ar : g.en} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="kr-panel p-8 text-center text-sm text-zinc-300">
          {isAr
            ? 'لا توجد أجهزة مطابقة للبحث. جرّب كلمة أخرى.'
            : 'No equipment matches your search. Try another word.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const title = isAr ? item.ar : item.en;
            const grp = EQUIPMENT_GROUPS.find((g) => g.id === item.groupId);
            const hasCustom = uploadedKeys.has(`eq:${item.id}`);
            const imgs = item.media?.type === 'image' ? [item.media.url] : [];
            const isOpen = expandedIds.has(item.id);
            const panelId = `eq-info-${item.id}`;
            const secMuscles = item.secondaryMuscles
              .slice(0, 3)
              .map((m) => labelOf(MUSCLE_LABELS, m, lang))
              .join(isAr ? '، ' : ', ');
            return (
              <article
                key={item.id}
                className="kr-panel group flex flex-col p-3 transition-colors hover:border-[#ff1a2c]/70"
              >
                <button
                  type="button"
                  onClick={() => onSelectEquipment(item)}
                  className="flex flex-col text-start"
                >
                  <MediaViewer
                    mediaKey={`eq:${item.id}`}
                    images={imgs}
                    alt={title}
                    lang={lang}
                    compact
                  />
                  <div className="mt-3 space-y-1">
                    <h3 className="text-sm font-bold text-white group-hover:text-[#ff1a2c]">
                      {title}
                    </h3>
                    <p className="truncate text-xs text-zinc-400">
                      {grp ? (isAr ? grp.ar : grp.en) : ''}
                      {item.primaryMuscles.length > 0
                        ? ` · ${item.primaryMuscles
                            .slice(0, 2)
                            .map((m) => labelOf(MUSCLE_LABELS, m, lang))
                            .join('، ')}`
                        : ''}
                    </p>
                    <p className="inline-flex items-center gap-1.5 pt-0.5 text-[11px] text-zinc-400">
                      <ImagePlus className="h-3.5 w-3.5 text-[#ff1a2c]" aria-hidden="true" />
                      <span>
                        {hasCustom
                          ? isAr
                            ? 'وسائطك محفوظة'
                            : 'Custom media saved'
                          : item.media
                            ? isAr
                              ? 'اضغط للتفاصيل أو رفع MP4'
                              : 'Tap for setup / upload MP4'
                            : isAr
                              ? 'ارفع صورة أو MP4'
                              : 'Add photo / MP4'}
                      </span>
                    </p>
                  </div>
                </button>

                <div className="mt-2.5 border-t border-white/10 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleExpanded(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex min-h-[34px] w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px] font-semibold text-zinc-300 transition-colors hover:bg-[#ff1a2c]/12 hover:text-white"
                  >
                    <span>
                      {isOpen
                        ? isAr
                          ? 'إخفاء الشرح'
                          : 'Hide explanation'
                        : isAr
                          ? 'إيه الجهاز ده وفايدته؟'
                          : 'What is it & benefits?'}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#ff1a2c] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      className="mt-2 space-y-2 rounded-xl border border-[#ff1a2c]/25 bg-[#08080c] p-2.5 text-xs leading-relaxed text-zinc-200"
                    >
                      <p>
                        <strong className="text-[#ff3b4a]">
                          {isAr ? 'الفائدة: ' : 'Purpose: '}
                        </strong>
                        {isAr ? item.purposeAr : item.purposeEn}
                      </p>
                      {secMuscles && (
                        <p className="text-zinc-300">
                          <strong className="text-white">
                            {isAr ? 'عضلات مساعدة: ' : 'Secondary: '}
                          </strong>
                          {secMuscles}
                        </p>
                      )}
                      <p className="text-zinc-300">
                        <strong className="text-white">
                          {isAr ? 'الضبط: ' : 'Setup: '}
                        </strong>
                        {isAr ? item.adjustAr : item.adjustEn}
                      </p>
                      <p className="text-[11px] text-red-200">
                        <strong className="text-red-400">
                          {isAr ? 'أمان: ' : 'Safety: '}
                        </strong>
                        {isAr ? item.safetyAr : item.safetyEn}
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
