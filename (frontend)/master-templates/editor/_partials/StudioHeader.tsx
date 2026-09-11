'use client';

import Link from 'next/link';
import {
  ArrowLeftIcon,
  FloppyDiskIcon,
  MagnifyingGlassPlusIcon,
  MagnifyingGlassMinusIcon,
  ArrowClockwiseIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MasterDocumentTemplate } from '../../../_components/types';

interface StudioHeaderProps {
  paperSize: MasterDocumentTemplate['paperSize'];
  onPaperSizeChange: (newSize: MasterDocumentTemplate['paperSize']) => void;
  rotation: number;
  onRotate: () => void;
  zoom: number;
  onZoomChange: (newZoom: number) => void;
  onFitZoom?: () => void;
  isDirty: boolean;
  isSaving: boolean;
  onBack?: () => void;
  backHref?: string;
  onSave: () => void;
}

export default function StudioHeader({
  paperSize,
  onPaperSizeChange,
  rotation,
  onRotate,
  zoom,
  onZoomChange,
  onFitZoom,
  isDirty,
  isSaving,
  onBack,
  backHref = '/document/master-templates',
  onSave,
}: StudioHeaderProps) {
  return (
    <header className="h-14 px-3 sm:px-5 bg-white border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0 shadow-2xs z-30">
      {/* Left: Standard Back Button (Arrow Link) & Label "Form Template Dokumen" */}
      <div className="flex items-center gap-2.5 min-w-0">
        <Link
          href={backHref}
          onClick={onBack}
          className="w-8 h-8 rounded flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 active:bg-slate-200 transition-colors shrink-0"
          title="Kembali ke Katalog Master Dokumen"
        >
          <ArrowLeftIcon size={18} weight="bold" />
        </Link>

        <h1 className="text-xs font-semibold text-slate-500 tracking-tight">
          Form Template Dokumen
        </h1>
      </div>

      {/* Right: Zoom Controls, Paper Size Selector, Rotate Button, and Save Button */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Zoom Controls with Scroll/Slider + Plus & Minus (Flat, without background/card) */}
        <div
          onWheel={(e) => {
            const delta = -Math.sign(e.deltaY) * 5;
            onZoomChange(Math.max(40, Math.min(200, zoom + delta)));
          }}
          className="hidden sm:flex items-center gap-1 px-1 py-1"
          title="Zoom Kanvas (Gunakan slider, tombol +/- atau scroll mouse)"
        >
          <button
            type="button"
            onClick={() => onZoomChange(Math.max(40, zoom - 5))}
            disabled={zoom <= 40}
            title="Perkecil Kanvas (-5%)"
            className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30 transition-colors shrink-0"
          >
            <MagnifyingGlassMinusIcon size={14} weight="bold" />
          </button>

          {/* Range Slider ("Scroll") */}
          <input
            type="range"
            min="40"
            max="200"
            step="1"
            value={zoom}
            onChange={(e) => onZoomChange(Number(e.target.value))}
            className="w-16 md:w-20 lg:w-24 h-1.5 bg-slate-200 accent-primary cursor-pointer rounded transition-all"
            title={`Scroll / Geser Zoom: ${zoom}%`}
          />

          <button
            type="button"
            onClick={() => onZoomChange(Math.min(200, zoom + 5))}
            disabled={zoom >= 200}
            title="Perbesar Kanvas (+5%)"
            className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30 transition-colors shrink-0"
          >
            <MagnifyingGlassPlusIcon size={14} weight="bold" />
          </button>

          {/* Percentage text / Click to reset fit */}
          <button
            type="button"
            onClick={onFitZoom}
            title="Klik untuk reset pas layar (Fit to Screen)"
            className="text-[11px] font-mono text-slate-600 hover:text-primary font-semibold px-1.5 py-0.5 min-w-[36px] text-center hover:bg-slate-100 rounded transition-colors"
          >
            {zoom}%
          </button>
        </div>

        {/* Paper Size Selector */}
        <select
          value={paperSize}
          onChange={(e) => onPaperSizeChange(e.target.value as any)}
          title="Pilih Ukuran Kertas Dokumen"
          className="h-8 text-xs font-semibold text-slate-700 bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200/80 rounded px-2 outline-hidden cursor-pointer transition-colors"
        >
          <option value="A4">A4 (210 × 297 mm)</option>
          <option value="F4">F4 / Folio (215 × 330 mm)</option>
          <option value="Letter">Letter (216 × 279 mm)</option>
          <option value="Legal">Legal (216 × 356 mm)</option>
          <option value="A3">A3 (297 × 420 mm)</option>
        </select>

        {/* Rotate Button: 90° increments (0°, 90°, 180°, 270°) */}
        <button
          type="button"
          onClick={onRotate}
          title={`Putar Lembar Dokumen 90° (Saat ini: ${rotation}°)`}
          className="btn-flat !rounded h-8 px-2.5 text-xs text-slate-700 hover:text-slate-900 bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200/80 flex items-center gap-1.5 transition-colors"
        >
          <ArrowClockwiseIcon size={14} weight="bold" />
          <span className="text-[11px] font-semibold hidden sm:inline">
            Putar {rotation}°
          </span>
        </button>

        {/* PRIMARY SAVE BUTTON: Enabled ONLY when isDirty is true, btn-flat with primary color */}
        <button
          type="button"
          onClick={onSave}
          disabled={!isDirty || isSaving}
          className={cn(
            'btn-flat !rounded h-8 text-xs px-3.5 font-bold flex items-center gap-1.5 transition-all bg-primary text-white hover:bg-primary/90 active:bg-primary/95',
            isSaving && 'btn-loading',
            !isDirty && 'opacity-40 cursor-not-allowed pointer-events-none'
          )}
          title={!isDirty ? 'Tidak ada perubahan untuk disimpan' : 'Simpan perubahan template'}
        >
          <FloppyDiskIcon size={15} weight="bold" />
          <span>Simpan Template</span>
        </button>
      </div>
    </header>
  );
}

