'use client';

import { useState, useEffect } from 'react';
import {
  TextTIcon,
  TrashIcon,
  TextAlignLeftIcon,
  TextAlignCenterIcon,
  TextAlignRightIcon,
  TextBolderIcon,
  TextItalicIcon,
  PaletteIcon,
  ArrowsHorizontalIcon,
  ArrowsVerticalIcon,
  CheckIcon,
  DatabaseIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MarkingTag } from '../../../_components/types';
import { AVAILABLE_DB_TAG_COLUMNS } from '../../../_components/documentTagFields';

interface TagInspectorPanelProps {
  selectedTag: MarkingTag | null;
  onUpdateTag: (updates: Partial<MarkingTag>) => void;
  onRemoveTag: (tagId: string) => void;
}

const PRESET_COLORS = [
  { name: 'Black Slate', hex: '#0f172a' },
  { name: 'Royal Navy', hex: '#1e3a8a' },
  { name: 'Amber Gold', hex: '#b45309' },
  { name: 'Emerald Green', hex: '#047857' },
  { name: 'Crimson Wine', hex: '#be123c' },
  { name: 'Classic Indigo', hex: '#4338ca' },
  { name: 'Slate Gray', hex: '#475569' },
  { name: 'Pure Black', hex: '#000000' },
];

export default function TagInspectorPanel({
  selectedTag,
  onUpdateTag,
  onRemoveTag,
}: TagInspectorPanelProps) {
  const [hexInput, setHexInput] = useState(selectedTag?.color || '#0f172a');

  // Keep local hex input in sync when selected tag changes
  useEffect(() => {
    if (selectedTag) {
      setHexInput(selectedTag.color);
    }
  }, [selectedTag?.id, selectedTag?.color]);

  if (!selectedTag) {
    return (
      <aside className="w-72 lg:w-80 bg-white border-l border-slate-200/80 flex flex-col shrink-0 h-full p-6 items-center justify-center text-center select-none z-20">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
          <TextTIcon size={26} weight="duotone" />
        </div>
        <h4 className="text-xs font-bold text-slate-700">Tidak Ada Tag Terpilih</h4>
        <p className="text-[11px] text-slate-400 mt-1 max-w-[200px]">
          Klik salah satu elemen teks di kanvas untuk menyesuaikan lebar, perataan, warna hex, dan ukuran font.
        </p>
      </aside>
    );
  }

  // Handle manual HEX text change
  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (!val.startsWith('#')) {
      val = `#${val}`;
    }
    setHexInput(val);

    // Validate 3-digit or 6-digit hex
    if (/^#([0-9A-F]{3}){1,2}$/i.test(val)) {
      onUpdateTag({ color: val });
    }
  };

  // Handle native color picker change
  const handleNativeColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setHexInput(val);
    onUpdateTag({ color: val });
  };

  return (
    <aside className="w-72 lg:w-80 bg-white border-l border-slate-200/80 flex flex-col shrink-0 h-full overflow-hidden select-none z-20">
      {/* Inspector Top Header */}
      <div className="p-3 sm:p-3.5 border-b border-slate-200/80 bg-slate-50/60 flex items-center justify-between shrink-0">
        <div className="min-w-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Inspektor Tag
          </span>
          <span className="text-xs font-bold text-primary font-mono truncate block mt-0.5">
            {selectedTag.tagKey}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onRemoveTag(selectedTag.id)}
          className="btn-flat h-7 px-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200/70 rounded-lg flex items-center gap-1 transition-colors"
          title="Hapus tag dari kanvas"
        >
          <TrashIcon size={14} />
          <span className="text-[11px] font-medium">Hapus</span>
        </button>
      </div>

      {/* Inspector Scrollable Settings */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Tag Name Input */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">
            Nama Tag / Label
          </label>
          <input
            type="text"
            value={selectedTag.name || selectedTag.label || ''}
            onChange={(e) => onUpdateTag({ name: e.target.value })}
            placeholder="Nama tag..."
            className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/30 font-semibold"
          />
        </div>

        {/* Source DB Column Selector */}
        <div className="p-3 bg-primary/5 rounded-xl border border-primary/20 space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <DatabaseIcon size={14} className="text-primary" weight="bold" />
              <span>Sumber Kolom Data (DB)</span>
            </label>
            <span className="text-[10px] font-mono text-primary font-bold bg-primary/10 px-1.5 py-0.5 rounded">
              {selectedTag.tagKey || '{{...}}'}
            </span>
          </div>
          <select
            value={selectedTag.sourceColumn || ''}
            onChange={(e) => {
              const matched = AVAILABLE_DB_TAG_COLUMNS.find(
                (c) => c.sourceColumn === e.target.value
              );
              if (matched) {
                onUpdateTag({
                  sourceColumn: matched.sourceColumn,
                  name: matched.name,
                  tagKey: matched.tagKey,
                  sampleValue: matched.sampleValue,
                  width: selectedTag.width || matched.defaultWidth,
                  height: selectedTag.height || matched.defaultHeight,
                  textAlign: selectedTag.textAlign || matched.defaultAlign,
                });
              }
            }}
            className="w-full text-xs px-2.5 py-2 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary font-medium text-slate-800 shadow-2xs cursor-pointer"
          >
            <option value="" disabled>-- Pilih Kolom Database --</option>
            {['Data Siswa', 'Akademik & Kelas', 'Nilai & Prestasi', 'Sekolah & Pengesahan'].map((cat) => (
              <optgroup key={cat} label={`📁 ${cat}`}>
                {AVAILABLE_DB_TAG_COLUMNS.filter((c) => c.category === cat).map((col) => (
                  <option key={col.id} value={col.sourceColumn}>
                    {col.name} ({col.sourceColumn})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <p className="text-[10px] text-slate-500 leading-tight">
            Nilai tag pada lembar cetak akan otomatis diinjeksi dari data kolom ini.
          </p>
        </div>

        {/* Sample Value Text */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">
            Contoh Nilai (Teks Pratinjau)
          </label>
          <input
            type="text"
            value={selectedTag.sampleValue}
            onChange={(e) => onUpdateTag({ sampleValue: e.target.value })}
            className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/30"
          />
        </div>

        {/* SECTION 1: WIDTH & HEIGHT BOUNDING BOX CONTROLS */}
        <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <ArrowsHorizontalIcon size={14} className="text-primary" />
              <span>Dimensi Kotak Pembatas</span>
            </span>
            <span className="text-[10px] font-mono text-primary font-bold">
              {selectedTag.width ? `${selectedTag.width}%` : 'Auto'} × {selectedTag.height ? `${selectedTag.height}%` : 'Auto'}
            </span>
          </div>

          {/* Width Control */}
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
              <span className="font-semibold">Lebar (Width)</span>
              <span className="font-mono text-xs font-bold text-primary">
                {selectedTag.width ? `${selectedTag.width}%` : 'Auto'}
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="95"
              step="1"
              value={selectedTag.width || 50}
              onChange={(e) => onUpdateTag({ width: Number(e.target.value) })}
              className="w-full accent-primary"
            />
            {/* Quick Width Presets */}
            <div className="flex items-center gap-1 mt-1.5">
              {[30, 50, 70, 90].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => onUpdateTag({ width: w })}
                  className={cn(
                    'flex-1 py-0.5 text-[10px] font-mono rounded border transition-all',
                    selectedTag.width === w
                      ? 'bg-primary text-white border-primary font-bold'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  )}
                >
                  {w}%
                </button>
              ))}
              <button
                type="button"
                onClick={() => onUpdateTag({ width: undefined })}
                className={cn(
                  'py-0.5 px-1.5 text-[10px] rounded border transition-all',
                  !selectedTag.width
                    ? 'bg-primary text-white border-primary font-bold'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                )}
                title="Sesuaikan lebar otomatis dengan panjang teks"
              >
                Auto
              </button>
            </div>
          </div>

          {/* Height Control */}
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
              <span className="font-semibold">Tinggi (Height)</span>
              <span className="font-mono text-xs font-bold text-primary">
                {selectedTag.height ? `${selectedTag.height}%` : 'Auto'}
              </span>
            </div>
            <input
              type="range"
              min="3"
              max="30"
              step="1"
              value={selectedTag.height || 6}
              onChange={(e) => onUpdateTag({ height: Number(e.target.value) })}
              className="w-full accent-primary"
            />
            {/* Quick Height Presets */}
            <div className="flex items-center gap-1 mt-1.5">
              {[4, 6, 8, 12].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => onUpdateTag({ height: h })}
                  className={cn(
                    'flex-1 py-0.5 text-[10px] font-mono rounded border transition-all',
                    selectedTag.height === h
                      ? 'bg-primary text-white border-primary font-bold'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  )}
                >
                  {h}%
                </button>
              ))}
              <button
                type="button"
                onClick={() => onUpdateTag({ height: undefined })}
                className={cn(
                  'py-0.5 px-1.5 text-[10px] rounded border transition-all',
                  !selectedTag.height
                    ? 'bg-primary text-white border-primary font-bold'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                )}
              >
                Auto
              </button>
            </div>
          </div>
        </div>

        {/* SECTION 2: TEXT ALIGNMENT & VERTICAL ALIGNMENT */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-700">
              Perataan Teks (Alignment)
            </label>
            <span className="text-[10px] text-slate-400">Di dalam kotak</span>
          </div>

          {/* Horizontal Alignment */}
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => onUpdateTag({ textAlign: 'left' })}
              className={cn(
                'py-1.5 rounded-md text-xs flex items-center justify-center gap-1 transition-all',
                selectedTag.textAlign === 'left'
                  ? 'bg-white shadow-xs font-bold text-primary border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              )}
              title="Rata Kiri"
            >
              <TextAlignLeftIcon size={15} weight="bold" />
              <span className="text-[10px]">Kiri</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateTag({ textAlign: 'center' })}
              className={cn(
                'py-1.5 rounded-md text-xs flex items-center justify-center gap-1 transition-all',
                selectedTag.textAlign === 'center'
                  ? 'bg-white shadow-xs font-bold text-primary border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              )}
              title="Rata Tengah"
            >
              <TextAlignCenterIcon size={15} weight="bold" />
              <span className="text-[10px]">Tengah</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateTag({ textAlign: 'right' })}
              className={cn(
                'py-1.5 rounded-md text-xs flex items-center justify-center gap-1 transition-all',
                selectedTag.textAlign === 'right'
                  ? 'bg-white shadow-xs font-bold text-primary border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              )}
              title="Rata Kanan"
            >
              <TextAlignRightIcon size={15} weight="bold" />
              <span className="text-[10px]">Kanan</span>
            </button>
          </div>

          {/* Vertical Alignment */}
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 mt-1.5">
            <button
              type="button"
              onClick={() => onUpdateTag({ verticalAlign: 'top' })}
              className={cn(
                'py-1 rounded-md text-[10px] flex items-center justify-center transition-all',
                selectedTag.verticalAlign === 'top'
                  ? 'bg-white shadow-xs font-bold text-primary border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              Atas
            </button>
            <button
              type="button"
              onClick={() => onUpdateTag({ verticalAlign: 'middle' })}
              className={cn(
                'py-1 rounded-md text-[10px] flex items-center justify-center transition-all',
                selectedTag.verticalAlign === 'middle' || !selectedTag.verticalAlign
                  ? 'bg-white shadow-xs font-bold text-primary border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              Tengah Vertikal
            </button>
            <button
              type="button"
              onClick={() => onUpdateTag({ verticalAlign: 'bottom' })}
              className={cn(
                'py-1 rounded-md text-[10px] flex items-center justify-center transition-all',
                selectedTag.verticalAlign === 'bottom'
                  ? 'bg-white shadow-xs font-bold text-primary border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              Bawah
            </button>
          </div>
        </div>

        {/* SECTION 3: CUSTOM COLOR & HEX CODE INPUT */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <PaletteIcon size={14} className="text-primary" />
              <span>Warna Teks & Kode HEX</span>
            </label>
          </div>

          {/* Hex Code Input & Native Color Picker Button */}
          <div className="flex items-center gap-2 mb-2">
            {/* Clickable Swatch with Native Hidden Color Picker */}
            <label
              style={{ backgroundColor: selectedTag.color }}
              className="w-9 h-9 rounded-lg border-2 border-slate-300 shadow-xs cursor-pointer flex items-center justify-center relative shrink-0 transition-transform hover:scale-105"
              title="Klik untuk membuka pemilih warna sistem"
            >
              <input
                type="color"
                value={selectedTag.color.startsWith('#') ? selectedTag.color : '#0f172a'}
                onChange={handleNativeColorChange}
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              />
            </label>

            {/* Hex Text Box */}
            <div className="relative flex-1">
              <input
                type="text"
                value={hexInput}
                onChange={handleHexChange}
                placeholder="#000000"
                maxLength={7}
                className="w-full text-xs font-mono font-bold px-3 py-2 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/30 uppercase text-slate-800"
              />
            </div>
          </div>

          {/* Curated Preset Swatches */}
          <div className="grid grid-cols-4 gap-1.5">
            {PRESET_COLORS.map((preset) => {
              const isSelected = selectedTag.color.toLowerCase() === preset.hex.toLowerCase();
              return (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => {
                    setHexInput(preset.hex);
                    onUpdateTag({ color: preset.hex });
                  }}
                  style={{ backgroundColor: preset.hex }}
                  className={cn(
                    'h-6 rounded-md transition-all flex items-center justify-center text-white relative',
                    isSelected
                      ? 'ring-2 ring-primary ring-offset-2 scale-105'
                      : 'hover:opacity-80'
                  )}
                  title={`${preset.name} (${preset.hex})`}
                >
                  {isSelected && <CheckIcon size={11} weight="bold" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 4: TYPOGRAPHY */}
        <div className="space-y-3 pt-2 border-t border-slate-200">
          {/* Font Size */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-slate-700">Ukuran Font</span>
              <span className="font-mono text-primary font-bold">{selectedTag.fontSize} pt</span>
            </div>
            <input
              type="range"
              min="8"
              max="48"
              value={selectedTag.fontSize}
              onChange={(e) => onUpdateTag({ fontSize: Number(e.target.value) })}
              className="w-full accent-primary"
            />
          </div>

          {/* Font Family */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Jenis Huruf (Font)
            </label>
            <select
              value={selectedTag.fontFamily}
              onChange={(e) => onUpdateTag({ fontFamily: e.target.value as any })}
              className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary"
            >
              <option value="Helvetica">Helvetica (Sans-Serif)</option>
              <option value="Times-Roman">Times New Roman (Serif)</option>
              <option value="Courier">Courier (Monospace)</option>
            </select>
          </div>

          {/* Font Weight & Style */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateTag({
                  fontWeight: selectedTag.fontWeight === 'bold' ? 'normal' : 'bold',
                })
              }
              className={cn(
                'py-1.5 px-3 border rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all',
                selectedTag.fontWeight === 'bold'
                  ? 'bg-primary/10 border-primary text-primary font-bold shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              )}
            >
              <TextBolderIcon size={14} weight="bold" />
              <span>Tebal</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateTag({
                  fontStyle: selectedTag.fontStyle === 'italic' ? 'normal' : 'italic',
                })
              }
              className={cn(
                'py-1.5 px-3 border rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all italic',
                selectedTag.fontStyle === 'italic'
                  ? 'bg-primary/10 border-primary text-primary font-bold shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              )}
            >
              <TextItalicIcon size={14} weight="bold" />
              <span>Miring</span>
            </button>
          </div>
        </div>

        {/* SECTION 5: PRECISE COORDINATES */}
        <div className="pt-2 border-t border-slate-200">
          <span className="text-xs font-bold text-slate-700 block mb-1.5">
            Koordinat Titik Tengah (%)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] text-slate-400 block mb-0.5">X (0-100%):</span>
              <input
                type="number"
                min="0"
                max="100"
                value={selectedTag.x}
                onChange={(e) => onUpdateTag({ x: Number(e.target.value) })}
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary font-mono"
              />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block mb-0.5">Y (0-100%):</span>
              <input
                type="number"
                min="0"
                max="100"
                value={selectedTag.y}
                onChange={(e) => onUpdateTag({ y: Number(e.target.value) })}
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary font-mono"
              />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
