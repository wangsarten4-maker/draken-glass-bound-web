import { useEffect, useState } from 'react';
import { Ruler, X } from 'lucide-react';
import {
  APPAREL_SIZE_CHARTS,
  ApparelGuideId,
  HOW_TO_MEASURE_TIPS,
  SizeUnit,
  formatMeasurement,
  inferApparelGuideId,
} from '../data/sizeGuideData';
import { useStore } from '../context/StoreContext';
import { BrandId } from '../types/store';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  brand: BrandId;
  productCategory: string;
  productName: string;
  availableSizes: string[];
  selectedSize: string;
  onSelectSize?: (size: string) => void;
}

export function SizeGuideModal({
  open,
  onClose,
  brand,
  productCategory,
  productName,
  availableSizes,
  selectedSize,
  onSelectSize,
}: SizeGuideModalProps) {
  const { effectiveSiteConfig } = useStore();
  const [unit, setUnit] = useState<SizeUnit>('cm');
  const [activeChartId, setActiveChartId] = useState<ApparelGuideId>(() =>
    inferApparelGuideId(productCategory, productName)
  );

  useEffect(() => {
    if (open) {
      setActiveChartId(inferApparelGuideId(productCategory, productName));
    }
  }, [open, productCategory, productName]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const baseChart =
    APPAREL_SIZE_CHARTS.find((c) => c.id === activeChartId) ?? APPAREL_SIZE_CHARTS[0];
  const adminOverrideRows = effectiveSiteConfig.sizeCharts?.[baseChart.id];
  const activeChart =
    adminOverrideRows && adminOverrideRows.length > 0
      ? {
          ...baseChart,
          rows: baseChart.rows.map((baseRow) => {
            const match = adminOverrideRows.find(
              (r) => r.size.toUpperCase() === baseRow.size
            );
            return match
              ? {
                  ...baseRow,
                  chestCm: match.chestCm,
                  lengthCm: match.lengthCm,
                  shoulderCm: match.shoulderCm,
                  sleeveCm: match.sleeveCm,
                  hemCm: match.hemCm,
                }
              : baseRow;
          }),
        }
      : baseChart;

  const isLight = brand === 'glasskin';
  const accentBg =
    brand === 'hellbound'
      ? 'bg-red-700 text-white border-red-600'
      : brand === 'draken'
        ? 'bg-[#c9a24d] text-[#090807] border-[#c9a24d] font-bold'
        : 'bg-[#1f241f] text-[#faf8f4] border-[#1f241f]';

  const modalShell = isLight
    ? 'bg-[#faf8f4] border-[#d6ccb4] text-[#1f241f]'
    : brand === 'draken'
      ? 'bg-[#0e0c0a] border-[#382d1b] text-[#ede4ce]'
      : 'bg-[#0e0e12] border-zinc-800 text-zinc-100';

  const subSurface = isLight
    ? 'bg-[#f2ece0] border-[#dfd5c0]'
    : brand === 'draken'
      ? 'bg-[#15120e] border-[#2e2416]'
      : 'bg-[#141419] border-zinc-800';

  const availableSet = new Set(availableSizes.map((s) => s.trim().toUpperCase()));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-4xl border shadow-2xl max-h-[92vh] flex flex-col overflow-hidden ${modalShell}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-current/15 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] opacity-70">
              <Ruler className="w-3.5 h-3.5" />
              <span>Apparel Fit &amp; Garment Measurements</span>
            </div>
            <h2 id="size-guide-title" className="font-luxury text-2xl sm:text-3xl leading-tight">
              Comprehensive Size Guide
            </h2>
            <p className="text-xs opacity-75">
              Showing flat garment measurements in {unit === 'cm' ? 'Centimeters (cm)' : 'Inches (in)'} ·
              Currently viewing <span className="font-semibold">{activeChart.label}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* cm / in Unit Switcher */}
            <div
              className="inline-flex border border-current/25 p-0.5"
              role="group"
              aria-label="Measurement unit"
            >
              {(['cm', 'in'] as SizeUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`px-3 py-1.5 text-xs uppercase tracking-wider font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    unit === u ? accentBg : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {u === 'cm' ? 'CM' : 'IN'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close size guide"
              className="p-2 border border-current/20 hover:border-current/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Apparel Category Selector Tabs */}
          <div className="space-y-2">
            <span className="block text-[11px] uppercase tracking-[0.18em] opacity-65">
              Select Garment Silhouette ({APPAREL_SIZE_CHARTS.length} Apparel Fits)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {APPAREL_SIZE_CHARTS.map((chart) => {
                const isActive = chart.id === activeChart.id;
                return (
                  <button
                    key={chart.id}
                    type="button"
                    onClick={() => setActiveChartId(chart.id)}
                    className={`px-3 py-2 text-xs border transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? accentBg
                        : 'border-current/20 opacity-80 hover:opacity-100 hover:border-current/50'
                    }`}
                  >
                    {chart.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fit Summary Banner */}
          <div className={`p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${subSurface}`}>
            <div>
              <p className="text-sm font-semibold">{activeChart.label}</p>
              <p className="text-xs opacity-80 mt-0.5">{activeChart.fitProfile}</p>
            </div>
            <span className="text-xs opacity-70 sm:text-right shrink-0">
              {activeChart.fabricNote}
            </span>
          </div>

          {/* Measurements Table */}
          <div className="border border-current/15 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-current/15 bg-current/[0.04] text-[11px] uppercase tracking-[0.15em]">
                  <th className="py-3.5 px-4 font-semibold">Size</th>
                  <th className="py-3.5 px-4 font-semibold">Chest Width (Flat)</th>
                  <th className="py-3.5 px-4 font-semibold">Full Chest</th>
                  <th className="py-3.5 px-4 font-semibold">Body Length</th>
                  <th className="py-3.5 px-4 font-semibold">Shoulder</th>
                  <th className="py-3.5 px-4 font-semibold">Sleeve</th>
                  <th className="py-3.5 px-4 font-semibold">Hem Width</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-current/10 tabular-nums">
                {activeChart.rows.map((row) => {
                  const isCurrentSelected =
                    selectedSize.trim().toUpperCase() === row.size;
                  const isInProductSizes = availableSet.has(row.size);

                  return (
                    <tr
                      key={row.size}
                      onClick={() => {
                        if (isInProductSizes && onSelectSize) {
                          onSelectSize(row.size);
                        }
                      }}
                      className={`transition-colors ${
                        isCurrentSelected
                          ? brand === 'hellbound'
                            ? 'bg-red-900/25 font-semibold'
                            : brand === 'draken'
                              ? 'bg-[#c9a24d]/15 font-semibold'
                              : 'bg-[#1f241f]/10 font-semibold'
                          : isInProductSizes && onSelectSize
                            ? 'hover:bg-current/[0.04] cursor-pointer'
                            : 'opacity-80'
                      }`}
                    >
                      <td className="py-3 px-4 font-semibold whitespace-nowrap">
                        <span>{row.size}</span>
                        {isCurrentSelected && (
                          <span className="ml-2 text-[10px] uppercase tracking-wider opacity-75">
                            Selected
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {formatMeasurement(row.chestCm, unit)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap opacity-85">
                        {formatMeasurement(row.chestCm * 2, unit)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {formatMeasurement(row.lengthCm, unit)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {formatMeasurement(row.shoulderCm, unit)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {formatMeasurement(row.sleeveCm, unit)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {formatMeasurement(row.hemCm, unit)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {onSelectSize && availableSizes.length > 0 && (
            <p className="text-[11px] opacity-70">
              Available for <span className="font-medium">{productName}</span>: {availableSizes.join(', ')}.
              Click any highlighted available size row to select it.
            </p>
          )}

          {/* Fit Guide: Oversized, Regular & Cropped */}
          <div className={`p-5 border space-y-4 ${subSurface}`}>
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold">
              Fit Guide · Choosing Your Silhouette
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1.5 border border-current/15 p-3.5">
                <p className="font-semibold uppercase tracking-[0.14em]">Oversized Fit</p>
                <p className="opacity-75 leading-relaxed">
                  Dropped shoulder seams, wider boxy chest (+5–6 cm vs regular), and heavier structured drape. Take your usual size for the signature streetwear look, or size down one for a closer fit.
                </p>
              </div>
              <div className="space-y-1.5 border border-current/15 p-3.5">
                <p className="font-semibold uppercase tracking-[0.14em]">Regular Fit</p>
                <p className="opacity-75 leading-relaxed">
                  Balanced classic proportions sitting cleanly at the shoulder bone with a straight body and easy room for daily layering. True to size for most builds.
                </p>
              </div>
              <div className="space-y-1.5 border border-current/15 p-3.5">
                <p className="font-semibold uppercase tracking-[0.14em]">Cropped Fit</p>
                <p className="opacity-75 leading-relaxed">
                  Shortened high-waist hem paired with voluminous sleeves and a snug ribbed waistband to preserve proportion. True to size hits just above or at the hip belt line.
                </p>
              </div>
            </div>
          </div>

          {/* How to Measure Guide */}
          <div className={`p-5 border space-y-4 ${subSurface}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-xs uppercase tracking-[0.18em] font-semibold">
                How to Measure Your Best Fit
              </h3>
              <span className="text-[11px] opacity-70">
                Compare against a well-fitting garment laid flat · ±1.5 cm hand-sewn tolerance
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {HOW_TO_MEASURE_TIPS.map((tip, idx) => (
                <div key={tip.label} className="space-y-1">
                  <p className="text-xs font-semibold">
                    0{idx + 1}. {tip.label}
                  </p>
                  <p className="text-xs opacity-75 leading-relaxed">{tip.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
