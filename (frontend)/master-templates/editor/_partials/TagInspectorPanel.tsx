'use client';

import { useState, useEffect } from 'react';
import {
  TextTIcon,
  TrashIcon,
  CopyIcon,
  TextAlignLeftIcon,
  TextAlignCenterIcon,
  TextAlignRightIcon,
  TextBolderIcon,
  TextItalicIcon,
  PaletteIcon,
  ArrowsHorizontalIcon,
  CheckIcon,
  TableIcon,
  PlusIcon,
  MinusIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MarkingTag, MasterDocumentTemplate, TemplateDatasetType } from '../../../_components/types';
import {
  AVAILABLE_DB_TAG_COLUMNS,
  getDbColumnsByDataset,
  getCategoriesByDataset,
} from '../../../_components/documentTagFields';

interface TagInspectorPanelProps {
  selectedTag: MarkingTag | null;
  datasetType?: TemplateDatasetType;
  onUpdateTag: (updates: Partial<MarkingTag>) => void;
  onRemoveTag: (tagId: string) => void;
  onDuplicateTag?: (tagId: string) => void;
  paperSize?: MasterDocumentTemplate['paperSize'];
  orientation?: 'landscape' | 'portrait';
  totalTagsCount?: number;
  blankFileName?: string;
}

const PRESET_COLORS = [
  { name: 'Black Slate', hex: '#0f172a' },
  { name: 'Royal Navy', hex: '#1e3a8a' },
  { name: 'Emerald Green', hex: '#047857' },
  { name: 'Amber Gold', hex: '#b45309' },
  { name: 'Crimson Wine', hex: '#be123c' },
  { name: 'Classic Indigo', hex: '#4338ca' },
  { name: 'Slate Gray', hex: '#475569' },
  { name: 'Pure Black', hex: '#000000' },
];

const FONT_SIZE_PRESETS = [10, 12, 14, 16, 20, 28, 36];

export default function TagInspectorPanel({
  selectedTag,
  datasetType = 'siswa',
  onUpdateTag,
  onRemoveTag,
  onDuplicateTag,
  paperSize = 'A4',
  orientation = 'landscape',
  totalTagsCount = 0,
  blankFileName,
}: TagInspectorPanelProps) {
  const [hexInput, setHexInput] = useState(selectedTag?.color || '#0f172a');

  // Keep local hex input in sync when selected tag changes
  useEffect(() => {
    if (selectedTag) {
      setHexInput(selectedTag.color);
    }
  }, [selectedTag?.id, selectedTag?.color]);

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

  // 1. EMPTY STATE: NO TAG SELECTED
  if (!selectedTag) {
    return (
      <aside className="w-72 lg:w-80 bg-slate-50 border-l border-slate-200/80 flex flex-col shrink-0 h-full overflow-hidden z-20">
        {/* Top Header matching left sidebar exactly */}
        <div className="px-3.5 pt-2 pb-2.5 flex items-center justify-between gap-2 shrink-0 min-h-[40px]">
          <h3 className="text-[11px] font-bold text-slate-700 tracking-tight">Properti Tag</h3>
        </div>

        {/* Inset Divider */}
        <div className="mx-3.5 border-b border-slate-200/90 shrink-0" />

        {/* Empty State Only */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <TextTIcon size={26} weight="duotone" />
          </div>
          <h4 className="text-xs font-bold text-slate-700">Tidak Ada Tag Terpilih</h4>
          <p className="text-[11px] text-slate-400 mt-1 max-w-[200px]">
            Klik salah satu elemen teks di kanvas untuk menyesuaikan lebar, perataan, warna hex, dan ukuran font.
          </p>
        </div>
      </aside>
    );
  }

  // 2. ACTIVE TAG SELECTED STATE
  return (
    <aside className="w-72 lg:w-80 bg-slate-50 border-l border-slate-200/80 flex flex-col shrink-0 h-full overflow-hidden z-20">
      {/* Top Header with Duplicate & Remove Buttons */}
      <div className="px-3.5 pt-2 pb-2.5 flex items-center justify-between gap-2 shrink-0 min-h-[40px]">
        <h3 className="text-[11px] font-bold text-slate-700 tracking-tight">Properti Tag</h3>

        <div className="flex items-center gap-1 shrink-0">
          {onDuplicateTag && (
            <button
              type="button"
              onClick={() => onDuplicateTag(selectedTag.id)}
              className="btn-flat !rounded !h-6.5 px-2 !text-[10px] font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200/90 shadow-2xs flex items-center gap-1 transition-colors"
              title="Duplikat tag ini dengan posisi sedikit bergeser"
            >
              <CopyIcon size={12} weight="bold" />
              <span className="hidden sm:inline">Duplikat</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onRemoveTag(selectedTag.id)}
            className="btn-flat !rounded !h-6.5 px-2 !text-[10px] font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200/70 shadow-2xs flex items-center gap-1 transition-colors"
            title="Hapus tag ini dari dokumen"
          >
            <TrashIcon size={12} weight="bold" />
            <span>Hapus</span>
          </button>
        </div>
      </div>

      {/* Inset Divider */}
      <div className="mx-3.5 border-b border-slate-200/90 shrink-0" />

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {/* CARD 1: IDENTITAS & SUMBER DATA */}
        <div className="bg-white rounded border border-slate-200/80 shadow-2xs p-3 space-y-2.5">
          <div>
            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block">
              Sumber Data & Label
            </span>
          </div>

          {/* Tag Name Input */}
          <div>
            <label className="text-[10px] font-semibold text-slate-600 block mb-1">
              Nama Tag / Label
            </label>
            <input
              type="text"
              value={selectedTag.name || selectedTag.label || ''}
              onChange={(e) => onUpdateTag({ name: e.target.value })}
              placeholder="Contoh: Nama Lengkap Siswa"
              className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 font-semibold text-slate-800"
            />
          </div>

          {/* DB Column Selector */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-semibold text-slate-600">
                Kolom Database (Flourish)
              </label>
              <span className="text-[9px] text-slate-400 capitalize font-medium">
                Dataset: {datasetType}
              </span>
            </div>
            <select
              value={selectedTag.sourceColumn || ''}
              onChange={(e) => {
                const availableCols = getDbColumnsByDataset(datasetType);
                const matched =
                  availableCols.find((c) => c.sourceColumn === e.target.value) ||
                  AVAILABLE_DB_TAG_COLUMNS.find((c) => c.sourceColumn === e.target.value);
                if (matched) {
                  const colType = matched.type || 'field';
                  const isTable = colType === 'table';

                  onUpdateTag({
                    sourceColumn: matched.sourceColumn,
                    name: matched.name,
                    tagKey: matched.tagKey,
                    sampleValue: matched.sampleValue,
                    type: colType,
                    width: isTable
                      ? selectedTag.width && selectedTag.width > 60
                        ? selectedTag.width
                        : matched.defaultWidth || 94
                      : selectedTag.width && selectedTag.width <= 70
                      ? selectedTag.width
                      : matched.defaultWidth || 40,
                    height: isTable
                      ? selectedTag.height && selectedTag.height > 20
                        ? selectedTag.height
                        : matched.defaultHeight || 40
                      : selectedTag.height && selectedTag.height <= 20
                      ? selectedTag.height
                      : matched.defaultHeight || 6,
                    textAlign: isTable ? 'left' : matched.defaultAlign,
                    ...(isTable
                      ? {
                          tableConfig: {
                            columns: matched.tableColumns || [],
                            maxHeightPercent: matched.defaultHeight || 40,
                            headerBg: selectedTag.tableConfig?.headerBg || '#f1f5f9',
                            fontSize: selectedTag.tableConfig?.fontSize || 9,
                            sampleRows: matched.sampleRows,
                          },
                        }
                      : {
                          tableConfig: undefined,
                        }),
                  });
                }
              }}
              className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded outline-hidden focus:border-primary font-medium text-slate-800 cursor-pointer shadow-2xs"
            >
              <option value="" disabled>-- Pilih Kolom Database --</option>
              {getCategoriesByDataset(datasetType).map((cat) => {
                const cols = getDbColumnsByDataset(datasetType).filter((c) => c.category === cat);
                if (cols.length === 0) return null;
                return (
                  <optgroup key={cat} label={`📁 ${cat}`}>
                    {cols.map((col) => (
                      <option key={col.id} value={col.sourceColumn}>
                        {col.name} ({col.sourceColumn})
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>

          {/* Sample Value (Only for text field tags) */}
          {selectedTag.type !== 'table' && (
            <div>
              <label className="text-[10px] font-semibold text-slate-600 block mb-1">
                Contoh Pratinjau Teks
              </label>
              <input
                type="text"
                value={selectedTag.sampleValue}
                onChange={(e) => onUpdateTag({ sampleValue: e.target.value })}
                placeholder="Teks pratinjau..."
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 text-slate-700"
              />
            </div>
          )}

          {/* Show on All Pages Toggle */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div>
              <label htmlFor="show-on-all-pages-toggle" className="text-xs font-semibold text-slate-700 block cursor-pointer">
                Muncul di Semua Halaman
              </label>
              <span className="text-[9px] text-slate-400 block mt-0.5">
                Ulangi tag di tiap lembar halaman cetak
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="show-on-all-pages-toggle"
                type="checkbox"
                checked={!!selectedTag.showOnAllPages}
                onChange={(e) => onUpdateTag({ showOnAllPages: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-8 h-4.5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
        </div>

        {/* CONDITIONAL CONTROLS: TABLE CONFIG VS REGULAR FIELD CONTROLS */}
        {selectedTag.type === 'table' ? (
          /* SECTION: TABLE CONFIGURATION */
          <div className="bg-amber-50/70 rounded border border-amber-200/90 shadow-2xs p-3 space-y-3">
            <div>
              <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <TableIcon size={14} className="text-amber-700" weight="bold" />
                <span>Konfigurasi Tabel Rapor</span>
              </span>
            </div>

            {/* Table Height Control */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-700 mb-1">
                <span className="font-semibold text-[10px]">Tinggi Tabel (Table Height)</span>
                <span className="font-mono text-xs font-bold text-primary">
                  {selectedTag.height || 40}%
                </span>
              </div>
              <input
                type="range"
                min="15"
                max="75"
                step="1"
                value={selectedTag.height || 40}
                onChange={(e) => onUpdateTag({ height: Number(e.target.value) })}
                className="w-full accent-primary h-1.5 bg-slate-200 rounded cursor-pointer"
              />
              <div className="flex items-center gap-1 mt-1.5">
                {[25, 35, 45, 60].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => onUpdateTag({ height: h })}
                    className={cn(
                      'flex-1 py-0.5 text-[10px] font-mono rounded border transition-all',
                      selectedTag.height === h
                        ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    )}
                  >
                    {h}%
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Row Capacity & Auto-Overflow Notification */}
            <div className="p-2.5 bg-white rounded border border-amber-200 text-[10px] space-y-1 text-slate-600">
              <div className="flex items-center justify-between font-semibold text-slate-800">
                <span>Kapasitas Per Halaman:</span>
                <span className="font-mono text-primary font-bold">
                  ~{Math.max(3, Math.floor(((selectedTag.height || 40) / 100) * 18))} Baris
                </span>
              </div>
              <p className="text-slate-500 leading-tight">
                Jika data siswa melampaui kapasitas ini, tabel <strong>otomatis membuat halaman baru</strong> dan mengulang judul kolom.
              </p>
            </div>

            {/* Table Width Control */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-700 mb-1">
                <span className="font-semibold text-[10px]">Lebar Tabel (Width)</span>
                <span className="font-mono text-xs font-bold text-primary">
                  {selectedTag.width || 94}%
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="98"
                step="1"
                value={selectedTag.width || 94}
                onChange={(e) => onUpdateTag({ width: Number(e.target.value) })}
                className="w-full accent-primary h-1.5 bg-slate-200 rounded cursor-pointer"
              />
            </div>

            {/* Table Font Size & Header Background */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="text-[10px] font-bold text-slate-700 block mb-1">
                  Ukuran Font Tabel
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    min="7"
                    max="13"
                    step="1"
                    value={selectedTag.fontSize || 9}
                    onChange={(e) => onUpdateTag({ fontSize: Number(e.target.value) })}
                    className="w-full accent-primary h-1.5 bg-slate-200 rounded cursor-pointer"
                  />
                  <span className="text-[10px] font-mono font-bold text-primary shrink-0">
                    {selectedTag.fontSize || 9}pt
                  </span>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-700 block mb-1">
                  Warna Header
                </label>
                <div className="flex items-center gap-1">
                  {['#f1f5f9', '#e0e7ff', '#fef3c7', '#ecfdf5'].map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() =>
                        onUpdateTag({
                          tableConfig: {
                            ...(selectedTag.tableConfig || { columns: [] }),
                            headerBg: bg,
                          },
                        })
                      }
                      style={{ backgroundColor: bg }}
                      className={cn(
                        'w-5 h-5 rounded border border-slate-300 transition-transform cursor-pointer',
                        (selectedTag.tableConfig?.headerBg || '#f1f5f9') === bg &&
                          'ring-2 ring-primary scale-110'
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Table Columns Summary */}
            <div className="pt-2 border-t border-amber-200/60">
              <span className="text-[10px] font-bold text-slate-700 block mb-1">
                Daftar Kolom Tabel ({selectedTag.tableConfig?.columns.length || 5})
              </span>
              <div className="space-y-1">
                {(
                  selectedTag.tableConfig?.columns || [
                    { key: 'no', label: 'No' },
                    { key: 'mapel', label: 'Mata Pelajaran' },
                    { key: 'nilai', label: 'Nilai Akhir' },
                    { key: 'predikat', label: 'Predikat' },
                    { key: 'deskripsi', label: 'Capaian Kompetensi' },
                  ]
                ).map((col, cIdx) => (
                  <div
                    key={cIdx}
                    className="text-[10px] bg-white px-2 py-1 rounded border border-slate-200 flex items-center justify-between"
                  >
                    <span className="font-semibold text-slate-800">{col.label}</span>
                    <span className="font-mono text-slate-400">{col.key}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* REGULAR FIELD CONTROLS */
          <>
            {/* CARD 2: FORMAT TIPOGRAFI & PERATAAN */}
            <div className="bg-white rounded border border-slate-200/80 shadow-2xs p-3 space-y-2.5">
              <div>
                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block">
                  Format Tipografi
                </span>
              </div>

              {/* Font Family */}
              <div>
                <label className="text-[10px] font-semibold text-slate-600 block mb-1">
                  Jenis Huruf (Font Family)
                </label>
                <select
                  value={selectedTag.fontFamily}
                  onChange={(e) => onUpdateTag({ fontFamily: e.target.value as any })}
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded outline-hidden focus:border-primary font-medium text-slate-800 cursor-pointer shadow-2xs"
                >
                  <option value="Helvetica">Helvetica (Sans-Serif - Standar)</option>
                  <option value="Times-Roman">Times New Roman (Serif - Formal)</option>
                  <option value="Courier">Courier (Monospace - Kode/Data)</option>
                </select>
              </div>

              {/* Font Size with Slider, Steppers and Preset Chips */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-semibold text-slate-600">
                    Ukuran Huruf
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onUpdateTag({ fontSize: Math.max(8, selectedTag.fontSize - 1) })}
                      disabled={selectedTag.fontSize <= 8}
                      className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center disabled:opacity-30 transition-colors"
                      title="Kecilkan font (-1pt)"
                    >
                      <MinusIcon size={10} weight="bold" />
                    </button>
                    <span className="font-mono text-xs font-bold text-slate-800 min-w-[28px] text-center">
                      {selectedTag.fontSize}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateTag({ fontSize: Math.min(56, selectedTag.fontSize + 1) })}
                      disabled={selectedTag.fontSize >= 56}
                      className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center disabled:opacity-30 transition-colors"
                      title="Besarkan font (+1pt)"
                    >
                      <PlusIcon size={10} weight="bold" />
                    </button>
                  </div>
                </div>

                <input
                  type="range"
                  min="8"
                  max="56"
                  value={selectedTag.fontSize}
                  onChange={(e) => onUpdateTag({ fontSize: Number(e.target.value) })}
                  className="w-full accent-primary h-1.5 bg-slate-200 rounded cursor-pointer"
                />

                {/* Quick Font Size Chips */}
                <div className="flex items-center gap-1 mt-1.5">
                  {FONT_SIZE_PRESETS.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onUpdateTag({ fontSize: sz })}
                      className={cn(
                        'flex-1 py-0.5 text-[9px] font-mono rounded border transition-all',
                        selectedTag.fontSize === sz
                          ? 'bg-primary text-white border-primary font-bold shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      )}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Weight & Style */}
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateTag({
                      fontWeight: selectedTag.fontWeight === 'bold' ? 'normal' : 'bold',
                    })
                  }
                  className={cn(
                    'py-1.5 px-2.5 border rounded text-xs flex items-center justify-center gap-1.5 transition-all',
                    selectedTag.fontWeight === 'bold'
                      ? 'bg-primary/10 border-primary text-primary font-bold shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  )}
                >
                  <TextBolderIcon size={13} weight="bold" />
                  <span className="text-[11px]">Tebal (Bold)</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateTag({
                      fontStyle: selectedTag.fontStyle === 'italic' ? 'normal' : 'italic',
                    })
                  }
                  className={cn(
                    'py-1.5 px-2.5 border rounded text-xs flex items-center justify-center gap-1.5 transition-all italic',
                    selectedTag.fontStyle === 'italic'
                      ? 'bg-primary/10 border-primary text-primary font-bold shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  )}
                >
                  <TextItalicIcon size={13} weight="bold" />
                  <span className="text-[11px]">Miring (Italic)</span>
                </button>
              </div>

              {/* Horizontal & Vertical Alignment */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 block mb-1">
                    Perataan Teks Horizontal
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded border border-slate-200">
                    <button
                      type="button"
                      onClick={() => onUpdateTag({ textAlign: 'left' })}
                      className={cn(
                        'py-1 rounded text-xs flex items-center justify-center gap-1 transition-all',
                        selectedTag.textAlign === 'left'
                          ? 'bg-white shadow-2xs font-bold text-primary border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      )}
                      title="Rata Kiri"
                    >
                      <TextAlignLeftIcon size={14} weight="bold" />
                      <span className="text-[10px]">Kiri</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateTag({ textAlign: 'center' })}
                      className={cn(
                        'py-1 rounded text-xs flex items-center justify-center gap-1 transition-all',
                        selectedTag.textAlign === 'center'
                          ? 'bg-white shadow-2xs font-bold text-primary border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      )}
                      title="Rata Tengah"
                    >
                      <TextAlignCenterIcon size={14} weight="bold" />
                      <span className="text-[10px]">Tengah</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateTag({ textAlign: 'right' })}
                      className={cn(
                        'py-1 rounded text-xs flex items-center justify-center gap-1 transition-all',
                        selectedTag.textAlign === 'right'
                          ? 'bg-white shadow-2xs font-bold text-primary border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      )}
                      title="Rata Kanan"
                    >
                      <TextAlignRightIcon size={14} weight="bold" />
                      <span className="text-[10px]">Kanan</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-600 block mb-1">
                    Perataan Vertikal (Dalam Kotak)
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded border border-slate-200">
                    <button
                      type="button"
                      onClick={() => onUpdateTag({ verticalAlign: 'top' })}
                      className={cn(
                        'py-1 rounded text-[10px] flex items-center justify-center transition-all',
                        selectedTag.verticalAlign === 'top'
                          ? 'bg-white shadow-2xs font-bold text-primary border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      )}
                    >
                      Atas
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateTag({ verticalAlign: 'middle' })}
                      className={cn(
                        'py-1 rounded text-[10px] flex items-center justify-center transition-all',
                        selectedTag.verticalAlign === 'middle' || !selectedTag.verticalAlign
                          ? 'bg-white shadow-2xs font-bold text-primary border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      )}
                    >
                      Tengah
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateTag({ verticalAlign: 'bottom' })}
                      className={cn(
                        'py-1 rounded text-[10px] flex items-center justify-center transition-all',
                        selectedTag.verticalAlign === 'bottom'
                          ? 'bg-white shadow-2xs font-bold text-primary border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      )}
                    >
                      Bawah
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD 3: WARNA & TRANSPARANSI */}
            <div className="bg-white rounded border border-slate-200/80 shadow-2xs p-3 space-y-2.5">
              <div>
                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <PaletteIcon size={13} className="text-primary" weight="bold" />
                  <span>Warna & Transparansi</span>
                </span>
              </div>

              {/* Color Box + Hex input */}
              <div className="flex items-center gap-2">
                <label
                  style={{ backgroundColor: selectedTag.color }}
                  className="w-8 h-8 rounded border border-slate-300 shadow-2xs cursor-pointer flex items-center justify-center relative shrink-0 transition-transform hover:scale-105"
                  title="Klik untuk pemilih warna sistem"
                >
                  <input
                    type="color"
                    value={selectedTag.color.startsWith('#') ? selectedTag.color.substring(0, 7) : '#0f172a'}
                    onChange={handleNativeColorChange}
                    className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                  />
                </label>

                <div className="relative flex-1">
                  <input
                    type="text"
                    value={hexInput}
                    onChange={handleHexChange}
                    placeholder="#000000"
                    maxLength={9}
                    className="w-full text-xs font-mono font-bold px-2.5 py-1.5 bg-white border border-slate-200 rounded outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 uppercase text-slate-800"
                  />
                </div>
              </div>

              {/* Curated Preset Swatches */}
              <div className="grid grid-cols-4 gap-1.5 pt-0.5">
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
                        'h-5.5 rounded transition-all flex items-center justify-center text-white relative',
                        isSelected
                          ? 'ring-2 ring-primary ring-offset-1 scale-105 shadow-xs'
                          : 'hover:opacity-85'
                      )}
                      title={`${preset.name} (${preset.hex})`}
                    >
                      {isSelected && <CheckIcon size={10} weight="bold" />}
                    </button>
                  );
                })}
              </div>

              {/* Opacity / Transparency */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-[10px] text-slate-600 mb-1">
                  <span className="font-semibold">Transparansi (Watermark)</span>
                  <span className="font-mono text-xs font-bold text-primary">
                    {Math.round((selectedTag.opacity !== undefined ? selectedTag.opacity : 1) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="5"
                  value={Math.round((selectedTag.opacity !== undefined ? selectedTag.opacity : 1) * 100)}
                  onChange={(e) => onUpdateTag({ opacity: Number(e.target.value) / 100 })}
                  className="w-full accent-primary h-1.5 bg-slate-200 rounded cursor-pointer"
                />
              </div>
            </div>

            {/* CARD 4: DIMENSI KOTAK PEMBATAS (BOUNDING BOX) */}
            <div className="bg-white rounded border border-slate-200/80 shadow-2xs p-3 space-y-2.5">
              <div>
                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <ArrowsHorizontalIcon size={13} className="text-primary" weight="bold" />
                  <span>Kotak Pembatas Teks</span>
                </span>
              </div>

              {/* Width Control */}
              <div>
                <div className="flex items-center justify-between text-[10px] text-slate-600 mb-1">
                  <span className="font-semibold">Lebar Kotak (Width)</span>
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
                  className="w-full accent-primary h-1.5 bg-slate-200 rounded cursor-pointer"
                />
                {/* Width Presets */}
                <div className="flex items-center gap-1 mt-1.5">
                  {[30, 50, 70, 90].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onUpdateTag({ width: w })}
                      className={cn(
                        'flex-1 py-0.5 text-[9px] font-mono rounded border transition-all',
                        selectedTag.width === w
                          ? 'bg-primary text-white border-primary font-bold shadow-2xs'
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
                      'py-0.5 px-1.5 text-[9px] rounded border transition-all',
                      !selectedTag.width
                        ? 'bg-primary text-white border-primary font-bold shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    )}
                    title="Lebar fleksibel mengikuti panjang teks"
                  >
                    Auto
                  </button>
                </div>
              </div>

              {/* Height Control */}
              <div>
                <div className="flex items-center justify-between text-[10px] text-slate-600 mb-1">
                  <span className="font-semibold">Tinggi Kotak (Height)</span>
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
                  className="w-full accent-primary h-1.5 bg-slate-200 rounded cursor-pointer"
                />
                {/* Height Presets */}
                <div className="flex items-center gap-1 mt-1.5">
                  {[4, 6, 8, 12].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => onUpdateTag({ height: h })}
                      className={cn(
                        'flex-1 py-0.5 text-[9px] font-mono rounded border transition-all',
                        selectedTag.height === h
                          ? 'bg-primary text-white border-primary font-bold shadow-2xs'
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
                      'py-0.5 px-1.5 text-[9px] rounded border transition-all',
                      !selectedTag.height
                        ? 'bg-primary text-white border-primary font-bold shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    )}
                  >
                    Auto
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* CARD 5: POSISI PRESISI KANVAS (COORDINATES) */}
        <div className="bg-white rounded border border-slate-200/80 shadow-2xs p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              Posisi Presisi (%)
            </span>
            <button
              type="button"
              onClick={() => onUpdateTag({ x: 50 })}
              className="text-[9px] text-primary hover:underline font-semibold"
              title="Pusatkan posisi tag tepat di tengah horizontal dokumen"
            >
              Pusatkan X (50%)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block mb-1">
                Koordinat X (%)
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onUpdateTag({ x: Math.max(0, Math.round(selectedTag.x - 1)) })}
                  className="w-5 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 transition-colors"
                  title="Geser kiri 1%"
                >
                  <MinusIcon size={10} weight="bold" />
                </button>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={Math.round(selectedTag.x)}
                  onChange={(e) => onUpdateTag({ x: Number(e.target.value) })}
                  className="w-full text-xs px-1.5 py-1 bg-white border border-slate-200 rounded outline-hidden focus:border-primary font-mono text-center font-bold text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => onUpdateTag({ x: Math.min(100, Math.round(selectedTag.x + 1)) })}
                  className="w-5 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 transition-colors"
                  title="Geser kanan 1%"
                >
                  <PlusIcon size={10} weight="bold" />
                </button>
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-500 font-semibold block mb-1">
                Koordinat Y (%)
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onUpdateTag({ y: Math.max(0, Math.round(selectedTag.y - 1)) })}
                  className="w-5 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 transition-colors"
                  title="Geser atas 1%"
                >
                  <MinusIcon size={10} weight="bold" />
                </button>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={Math.round(selectedTag.y)}
                  onChange={(e) => onUpdateTag({ y: Number(e.target.value) })}
                  className="w-full text-xs px-1.5 py-1 bg-white border border-slate-200 rounded outline-hidden focus:border-primary font-mono text-center font-bold text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => onUpdateTag({ y: Math.min(100, Math.round(selectedTag.y + 1)) })}
                  className="w-5 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 transition-colors"
                  title="Geser bawah 1%"
                >
                  <PlusIcon size={10} weight="bold" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
