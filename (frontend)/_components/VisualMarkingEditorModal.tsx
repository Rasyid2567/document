'use client';

import { useState, useRef } from 'react';
import {
  SparkleIcon,
  PlusIcon,
  TrashIcon,
  ArrowsOutCardinalIcon,
  TextTIcon,
  TextAlignLeftIcon,
  TextAlignCenterIcon,
  TextAlignRightIcon,
  TextBolderIcon,
  EyeIcon,
  FloppyDiskIcon,
  FilePdfIcon,
  CheckCircleIcon,
  PaletteIcon,
  TagIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MasterDocumentTemplate, MarkingTag } from './types';
import { toast } from 'react-toastify';

interface VisualMarkingEditorModalProps {
  show: boolean;
  onClose: () => void;
  template: MasterDocumentTemplate | null;
  onSaveTemplate: (updated: MasterDocumentTemplate) => void;
}

const AVAILABLE_TAG_PRESETS = [
  { tagKey: '{{nama}}', label: 'Nama Lengkap Siswa', sampleValue: 'MUHAMMAD RIZKY FIRDAUS' },
  { tagKey: '{{nisn}}', label: 'NISN Siswa', sampleValue: 'NISN: 0072849182' },
  { tagKey: '{{kelas}}', label: 'Rombel / Kelas', sampleValue: 'Kelas X RPL 1' },
  { tagKey: '{{jurusan}}', label: 'Kompetensi Keahlian', sampleValue: 'Rekayasa Perangkat Lunak' },
  { tagKey: '{{predikat}}', label: 'Predikat / Juara', sampleValue: 'Sebagai Juara 1 (Sangat Memuaskan)' },
  { tagKey: '{{nomor_surat}}', label: 'Nomor Sertifikat/Surat', sampleValue: 'No: 421.5/108/SMK-TI/VI/2026' },
  { tagKey: '{{tanggal}}', label: 'Tanggal Dokumen', sampleValue: '03 September 2026' },
  { tagKey: '{{tempat_lahir}}', label: 'Tempat Lahir', sampleValue: 'Bandung' },
  { tagKey: '{{tanggal_lahir}}', label: 'Tanggal Lahir', sampleValue: '14 Mei 2009' },
];

export default function VisualMarkingEditorModal({
  show,
  onClose,
  template,
  onSaveTemplate,
}: VisualMarkingEditorModalProps) {
  if (!show || !template) return null;

  const [title, setTitle] = useState(template.title);
  const [description, setDescription] = useState(template.description);
  const [category, setCategory] = useState(template.category);
  const [orientation, setOrientation] = useState(template.orientation);
  const [paperSize, setPaperSize] = useState(template.paperSize);
  const [markings, setMarkings] = useState<MarkingTag[]>(template.markings || []);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(
    template.markings?.[0]?.id || null
  );
  const [showSamplePreview, setShowSamplePreview] = useState(true);

  // Dragging state on canvas
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingTagId, setDraggingTagId] = useState<string | null>(null);

  const selectedTag = markings.find((m) => m.id === selectedTagId) || null;

  // Add a tag to canvas
  const handleAddTag = (preset: typeof AVAILABLE_TAG_PRESETS[0]) => {
    // Prevent duplicate tag key if already exists
    const existing = markings.find((m) => m.tagKey === preset.tagKey);
    if (existing) {
      setSelectedTagId(existing.id);
      toast.info(`Tag ${preset.tagKey} sudah ada di kanvas.`);
      return;
    }

    const newTag: MarkingTag = {
      id: `tag-${Date.now()}`,
      tagKey: preset.tagKey,
      label: preset.label,
      sampleValue: preset.sampleValue,
      x: 50,
      y: Math.min(30 + markings.length * 8, 80),
      fontSize: 14,
      fontFamily: 'Helvetica',
      textAlign: 'center',
      fontWeight: 'normal',
      fontStyle: 'normal',
      color: '#1e293b',
    };

    setMarkings((prev) => [...prev, newTag]);
    setSelectedTagId(newTag.id);
    toast.success(`Tag ${preset.tagKey} ditambahkan ke kanvas.`);
  };

  // Remove tag
  const handleRemoveTag = (tagId: string) => {
    setMarkings((prev) => prev.filter((m) => m.id !== tagId));
    if (selectedTagId === tagId) {
      setSelectedTagId(null);
    }
  };

  // Update selected tag property
  const updateSelectedTag = (updates: Partial<MarkingTag>) => {
    if (!selectedTagId) return;
    setMarkings((prev) =>
      prev.map((m) => (m.id === selectedTagId ? { ...m, ...updates } : m))
    );
  };

  // Canvas Mouse Events for Tag Dragging
  const handleMouseDownOnTag = (tagId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTagId(tagId);
    setDraggingTagId(tagId);
  };

  const handleMouseMoveOnCanvas = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!draggingTagId || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    let xPercent = Math.round((clientX / rect.width) * 100);
    let yPercent = Math.round((clientY / rect.height) * 100);

    // Clamp coordinates
    xPercent = Math.max(5, Math.min(95, xPercent));
    yPercent = Math.max(5, Math.min(95, yPercent));

    setMarkings((prev) =>
      prev.map((m) => (m.id === draggingTagId ? { ...m, x: xPercent, y: yPercent } : m))
    );
  };

  const handleMouseUpCanvas = () => {
    if (draggingTagId) {
      setDraggingTagId(null);
    }
  };

  // Save changes
  const handleSave = () => {
    const updated: MasterDocumentTemplate = {
      ...template,
      title: title.trim() || template.title,
      description,
      category,
      orientation,
      paperSize,
      markings,
      updatedAt: '2026-09-03',
    };
    onSaveTemplate(updated);
    toast.success('Konfigurasi Master Dokumen & Marking berhasil disimpan!');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl border border-slate-200 h-full max-h-[90vh] flex flex-col justify-between overflow-hidden">
        {/* Studio Top Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/90 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <SparkleIcon size={18} weight="fill" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-800">
                  Visual Marking Studio: {template.title}
                </span>
                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                  {paperSize} • {orientation}
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block font-normal">
                Atur posisi koordinat tag dinamis pada blanko PDF template dengan drag & drop atau klik
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSamplePreview((prev) => !prev)}
              className={cn(
                'btn-flat text-xs py-1.5 px-3 flex items-center gap-1.5 border transition-colors',
                showSamplePreview
                  ? 'bg-amber-50 text-amber-800 border-amber-300 font-bold'
                  : 'text-slate-600 border-slate-200'
              )}
            >
              <EyeIcon size={15} weight={showSamplePreview ? 'fill' : 'regular'} />
              <span>{showSamplePreview ? 'Pratinjau Data Nyata' : 'Tampilkan Kode Tag'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Studio Workspace Content */}
        <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
        {/* Left: Tag Palette & Template Meta */}
        <div className="w-full lg:w-64 flex flex-col gap-3 shrink-0 overflow-y-auto pr-1">
          {/* Metadata Accordion */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
            <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              Informasi Template
            </div>
            <div>
              <label className="text-[10px] text-slate-500 font-semibold block">Nama Master</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-md outline-hidden focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-500 font-semibold block">Orientasi</label>
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as any)}
                  className="w-full text-xs px-2 py-1 bg-white border border-slate-200 rounded-md outline-hidden"
                >
                  <option value="landscape">Landscape</option>
                  <option value="portrait">Portrait</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-semibold block">Ukuran</label>
                <select
                  value={paperSize}
                  onChange={(e) => setPaperSize(e.target.value as any)}
                  className="w-full text-xs px-2 py-1 bg-white border border-slate-200 rounded-md outline-hidden"
                >
                  <option value="A4">A4 (210×297)</option>
                  <option value="F4">F4 (Folio)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tag Presets Palette */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
              <span>Tag Siap Diinjeksi</span>
              <TagIcon size={14} className="text-slate-400" />
            </div>
            <p className="text-[10px] text-slate-400 mb-2">
              Klik tag di bawah untuk menempatkannya pada kanvas blanko:
            </p>

            <div className="space-y-1.5 overflow-y-auto flex-1 pr-1">
              {AVAILABLE_TAG_PRESETS.map((preset) => {
                const isUsed = markings.some((m) => m.tagKey === preset.tagKey);
                return (
                  <button
                    key={preset.tagKey}
                    onClick={() => handleAddTag(preset)}
                    className={cn(
                      'w-full text-left p-2 rounded-lg text-xs flex items-center justify-between border transition-all',
                      isUsed
                        ? 'bg-amber-50/70 border-amber-200/80 text-amber-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-primary/50 hover:bg-slate-50'
                    )}
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] text-primary font-bold">
                        {preset.tagKey}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{preset.label}</div>
                    </div>
                    {isUsed ? (
                      <span className="text-[9px] bg-amber-200 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                        Aktif
                      </span>
                    ) : (
                      <PlusIcon size={13} className="text-slate-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center: PDF Blanko Visual Canvas */}
        <div
          className="flex-1 bg-slate-700/90 rounded-xl p-4 flex flex-col items-center justify-center overflow-hidden relative shadow-inner select-none"
          onMouseMove={handleMouseMoveOnCanvas}
          onMouseUp={handleMouseUpCanvas}
        >
          {/* Canvas Sheet (A4 Landscape or Portrait Aspect Ratio) */}
          <div
            ref={canvasRef}
            className={cn(
              'relative bg-white shadow-2xl rounded-sm border border-slate-300 transition-all duration-200 overflow-hidden flex flex-col justify-between',
              orientation === 'landscape'
                ? 'w-full max-w-xl aspect-[1.414/1]'
                : 'h-full max-h-[460px] aspect-[1/1.414]'
            )}
            style={{
              backgroundImage:
                'radial-gradient(circle, #f1f5f9 1px, transparent 1px), linear-gradient(to right, #f8fafc, #ffffff, #f8fafc)',
              backgroundSize: '16px 16px',
            }}
          >
            {/* Blanko Certificate Frame Ornament Simulation */}
            <div className="absolute inset-2 sm:inset-3 border-2 border-amber-600/40 rounded pointer-events-none" />
            <div className="absolute inset-3 sm:inset-4 border border-dashed border-amber-600/30 rounded pointer-events-none" />

            {/* Blanko Header Decoration */}
            <div className="text-center pt-5 sm:pt-6 pointer-events-none select-none opacity-40">
              <div className="text-[9px] sm:text-[11px] font-black uppercase tracking-widest text-slate-800">
                PEMERINTAH PROVINSI • DINAS PENDIDIKAN
              </div>
              <div className="text-[10px] sm:text-xs font-black tracking-wider text-amber-800 mt-0.5">
                SMK TEKNOLOGI INFORMASI NUSANTARA
              </div>
              <div className="w-16 h-0.5 bg-amber-700/60 mx-auto mt-1" />
            </div>

            {/* Blanko Footer Decoration */}
            <div className="flex justify-between items-end px-8 pb-4 pointer-events-none select-none opacity-40 text-[9px] text-slate-700">
              <div>
                <div>Mengetahui,</div>
                <div className="font-bold mt-4">Kepala Sekolah</div>
              </div>
              <div className="text-right">
                <div>Ditetapkan di Jakarta,</div>
                <div className="font-bold mt-4">Waka Kurikulum</div>
              </div>
            </div>

            {/* Placed Interactive Marking Tags */}
            {markings.map((tag) => {
              const isSelected = selectedTagId === tag.id;
              const displayText = showSamplePreview ? tag.sampleValue : tag.tagKey;

              return (
                <div
                  key={tag.id}
                  onMouseDown={(e) => handleMouseDownOnTag(tag.id, e)}
                  style={{
                    left: `${tag.x}%`,
                    top: `${tag.y}%`,
                    transform:
                      tag.textAlign === 'center'
                        ? 'translate(-50%, -50%)'
                        : tag.textAlign === 'right'
                        ? 'translate(-100%, -50%)'
                        : 'translate(0, -50%)',
                    fontSize: `${tag.fontSize}px`,
                    fontFamily: tag.fontFamily,
                    textAlign: tag.textAlign,
                    fontWeight: tag.fontWeight,
                    fontStyle: tag.fontStyle,
                    color: tag.color,
                  }}
                  className={cn(
                    'absolute cursor-grab active:cursor-grabbing px-2 py-0.5 rounded transition-shadow group',
                    isSelected
                      ? 'ring-2 ring-primary ring-offset-1 bg-primary/10 shadow-md font-bold'
                      : 'hover:ring-1 hover:ring-amber-400 bg-amber-50/60'
                  )}
                >
                  <span className="whitespace-nowrap">{displayText}</span>

                  {/* Drag indicator pill when hovered or selected */}
                  {isSelected && (
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-primary text-white text-[9px] px-1.5 py-0.2 rounded shadow-xs font-mono flex items-center gap-1 whitespace-nowrap pointer-events-none">
                      <ArrowsOutCardinalIcon size={10} />
                      <span>
                        X:{tag.x}% Y:{tag.y}%
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Guide Helper Bar */}
          <div className="absolute bottom-2 text-center text-[10px] text-slate-400">
            Tarik (drag) elemen teks pada kanvas untuk memposisikan letak cetak secara akurat.
          </div>
        </div>

        {/* Right: Tag Properties Inspector */}
        <div className="w-full lg:w-60 bg-slate-50 rounded-xl border border-slate-200/80 p-3 shrink-0 flex flex-col justify-between overflow-y-auto">
          {selectedTag ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Properti Tag
                  </span>
                  <span className="text-xs font-bold text-primary font-mono truncate block">
                    {selectedTag.tagKey}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(selectedTag.id)}
                  title="Hapus Tag dari Kanvas"
                  className="p-1 rounded hover:bg-rose-100 text-rose-600 transition-colors"
                >
                  <TrashIcon size={15} />
                </button>
              </div>

              {/* Sample Value Input */}
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">
                  Contoh Nilai (Sample)
                </label>
                <input
                  type="text"
                  value={selectedTag.sampleValue}
                  onChange={(e) => updateSelectedTag({ sampleValue: e.target.value })}
                  className="w-full text-xs px-2.5 py-1 bg-white border border-slate-200 rounded-md outline-hidden focus:border-primary"
                />
              </div>

              {/* Font Size */}
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 mb-1">
                  <span>Ukuran Font</span>
                  <span className="font-mono text-primary">{selectedTag.fontSize} pt</span>
                </div>
                <input
                  type="range"
                  min="9"
                  max="36"
                  value={selectedTag.fontSize}
                  onChange={(e) => updateSelectedTag({ fontSize: Number(e.target.value) })}
                  className="w-full accent-primary"
                />
              </div>

              {/* Alignment */}
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">
                  Perataan Teks (Alignment)
                </label>
                <div className="grid grid-cols-3 gap-1 bg-slate-200/70 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => updateSelectedTag({ textAlign: 'left' })}
                    className={cn(
                      'py-1 rounded text-xs flex justify-center transition-colors',
                      selectedTag.textAlign === 'left' ? 'bg-white shadow-xs font-bold text-primary' : 'text-slate-600'
                    )}
                  >
                    <TextAlignLeftIcon size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSelectedTag({ textAlign: 'center' })}
                    className={cn(
                      'py-1 rounded text-xs flex justify-center transition-colors',
                      selectedTag.textAlign === 'center' ? 'bg-white shadow-xs font-bold text-primary' : 'text-slate-600'
                    )}
                  >
                    <TextAlignCenterIcon size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSelectedTag({ textAlign: 'right' })}
                    className={cn(
                      'py-1 rounded text-xs flex justify-center transition-colors',
                      selectedTag.textAlign === 'right' ? 'bg-white shadow-xs font-bold text-primary' : 'text-slate-600'
                    )}
                  >
                    <TextAlignRightIcon size={14} />
                  </button>
                </div>
              </div>

              {/* Font Weight & Style */}
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Gaya Teks</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedTag({
                        fontWeight: selectedTag.fontWeight === 'bold' ? 'normal' : 'bold',
                      })
                    }
                    className={cn(
                      'py-1 px-2 border rounded-md text-xs flex items-center justify-center gap-1 transition-colors',
                      selectedTag.fontWeight === 'bold'
                        ? 'bg-primary/10 border-primary text-primary font-bold'
                        : 'bg-white border-slate-200 text-slate-600'
                    )}
                  >
                    <TextBolderIcon size={13} />
                    <span>Tebal (Bold)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedTag({
                        fontStyle: selectedTag.fontStyle === 'italic' ? 'normal' : 'italic',
                      })
                    }
                    className={cn(
                      'py-1 px-2 border rounded-md text-xs flex items-center justify-center gap-1 italic transition-colors',
                      selectedTag.fontStyle === 'italic'
                        ? 'bg-primary/10 border-primary text-primary font-bold'
                        : 'bg-white border-slate-200 text-slate-600'
                    )}
                  >
                    <span>Miring</span>
                  </button>
                </div>
              </div>

              {/* Color Preset */}
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Warna Teks</label>
                <div className="flex items-center gap-2">
                  {['#0f172a', '#1e293b', '#b45309', '#047857', '#1d4ed8', '#be123c'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => updateSelectedTag({ color: c })}
                      style={{ backgroundColor: c }}
                      className={`w-5 h-5 rounded-full transition-transform ${
                        selectedTag.color === c ? 'scale-125 ring-2 ring-primary ring-offset-1' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Precise Coordinate Inputs */}
              <div className="pt-2 border-t border-slate-200">
                <span className="text-[10px] font-bold text-slate-600 block mb-1">
                  Koordinat Presisi (%)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[9px] text-slate-400">Posisi X:</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={selectedTag.x}
                      onChange={(e) => updateSelectedTag({ x: Number(e.target.value) })}
                      className="w-full text-xs px-2 py-1 bg-white border border-slate-200 rounded outline-hidden"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400">Posisi Y:</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={selectedTag.y}
                      onChange={(e) => updateSelectedTag({ y: Number(e.target.value) })}
                      className="w-full text-xs px-2 py-1 bg-white border border-slate-200 rounded outline-hidden"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400">
              <TextTIcon size={28} weight="duotone" className="mb-2" />
              <p className="text-xs font-semibold">Tidak Ada Tag Terpilih</p>
              <p className="text-[10px] mt-1">
                Klik salah satu elemen teks pada kanvas untuk mengatur font, alignment, atau posisi koordinatnya.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Studio Footer */}
      <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/90 flex items-center justify-between shrink-0">
        <span className="text-[11px] text-slate-500">
          {markings.length} tag dinamis terpasang pada template {paperSize} ({orientation})
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-flat text-xs py-1.5 px-3.5"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn text-xs py-1.5 px-4 flex items-center gap-1.5 shadow-xs"
          >
            <FloppyDiskIcon size={16} weight="bold" />
            <span>Simpan Template & Marking</span>
          </button>
        </div>
      </div>
    </div>
  </div>
);
}

