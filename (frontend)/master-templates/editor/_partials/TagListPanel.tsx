'use client';

import { useState, useRef, useEffect } from 'react';
import {
  TagIcon,
  PlusIcon,
  TrashIcon,
  UploadSimpleIcon,
  FilePdfIcon,
  FileImageIcon,
  ArrowsClockwiseIcon,
  PencilSimpleIcon,
  CaretDownIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MarkingTag, TemplateDatasetType } from '../../../_components/types';
import { DATASET_TYPE_CONFIGS } from '../../../_components/documentTagFields';

export interface BlankoFileInfo {
  url: string;
  name: string;
  type: 'pdf' | 'image';
  size?: string;
}

interface TagListPanelProps {
  title: string;
  onTitleChange: (newTitle: string) => void;
  datasetType: TemplateDatasetType;
  onDatasetTypeChange: (type: TemplateDatasetType) => void;
  markings: MarkingTag[];
  selectedTagId: string | null;
  onSelectTag: (id: string) => void;
  onAddNewTag: () => void;
  onRemoveTag: (tagId: string) => void;
  blankFile: BlankoFileInfo | null;
  onUploadBlanko: (file: File) => void;
  onRemoveBlanko: () => void;
}

export default function TagListPanel({
  title,
  onTitleChange,
  datasetType = 'siswa',
  onDatasetTypeChange,
  markings,
  selectedTagId,
  onSelectTag,
  onAddNewTag,
  onRemoveTag,
  blankFile,
  onUploadBlanko,
  onRemoveBlanko,
}: TagListPanelProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const selectedItemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedTagId && selectedItemRef.current) {
      selectedItemRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedTagId]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadBlanko(file);
      // Reset input value so re-selecting same file triggers onChange
      e.target.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onUploadBlanko(file);
    }
  };

  return (
    <aside className="w-72 lg:w-80 bg-slate-50 border-r border-slate-200/80 flex flex-col shrink-0 h-full overflow-hidden z-20">
      {/* Hidden File Input for PDF/Images */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
      />

      {/* 0. NAMA TEMPLATE: Title heading appearance, turns into input on click */}
      <div className="px-3.5 pt-3.5 pb-2 shrink-0 min-h-[46px] flex items-center">
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            onBlur={() => setIsEditingTitle(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') {
                setIsEditingTitle(false);
              }
            }}
            placeholder="Nama template dokumen..."
            className="w-full text-[15px] font-bold text-slate-900 px-2 py-1 bg-white border border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/15 rounded outline-hidden shadow-2xs transition-all"
          />
        ) : (
          <div
            onClick={() => setIsEditingTitle(true)}
            className="group/title w-full flex items-center justify-between gap-1.5 px-2 py-1 -mx-1 rounded hover:bg-slate-200/60 cursor-pointer transition-colors"
            title="Klik untuk mengubah nama template"
          >
            <h2
              className={cn(
                'text-[15px] font-bold truncate',
                title.trim() ? 'text-slate-900' : 'text-slate-400 italic'
              )}
            >
              {title.trim() || 'Klik untuk memberi nama template...'}
            </h2>
            <PencilSimpleIcon
              size={13}
              weight="bold"
              className="text-slate-400 opacity-0 group-hover/title:opacity-100 shrink-0 transition-opacity"
            />
          </div>
        )}
      </div>

      {/* 1. UPLOAD BLANKO DOKUMEN: Spaced section with always visible dashed border */}
      <div className="px-3.5 pt-1.5 pb-3 shrink-0">
        {blankFile ? (
          /* Card Showing Uploaded Blanko */
          <div className="p-2.5 bg-white rounded border border-slate-200/90 shadow-2xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200/70">
                {blankFile.type === 'pdf' ? (
                  <FilePdfIcon size={14} weight="duotone" />
                ) : (
                  <FileImageIcon size={14} weight="duotone" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-slate-800 truncate" title={blankFile.name}>
                  {blankFile.name}
                </div>
                <div className="text-[9px] text-slate-400 font-medium">
                  Blanko {blankFile.type.toUpperCase()} {blankFile.size ? `• ${blankFile.size}` : ''}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded transition-colors"
                title="Ganti Berkas Blanko"
              >
                <ArrowsClockwiseIcon size={12} weight="bold" />
              </button>
              <button
                type="button"
                onClick={onRemoveBlanko}
                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                title="Hapus Blanko"
              >
                <TrashIcon size={12} />
              </button>
            </div>
          </div>
        ) : (
          /* Upload Blanko Dropzone Box: Always visible dashed border */
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDrop}
            className={cn(
              'p-2.5 rounded border border-dashed text-center cursor-pointer transition-all flex items-center justify-center gap-2.5 group',
              isDraggingOver
                ? 'bg-primary/10 border-primary text-primary'
                : 'bg-white border-slate-300 hover:border-primary/60 text-slate-600 shadow-2xs'
            )}
            title="Klik atau seret file PDF / Gambar ke sini"
          >
            <div className="w-6 h-6 rounded bg-slate-100 text-slate-500 group-hover:bg-primary/10 group-hover:text-primary flex items-center justify-center shrink-0 transition-colors">
              <UploadSimpleIcon size={13} weight="bold" />
            </div>
            <div className="text-left min-w-0">
              <div className="text-[11px] font-semibold text-slate-700 group-hover:text-primary transition-colors leading-tight">
                Unggah Blanko Dokumen
              </div>
              <div className="text-[9px] text-slate-400 font-medium leading-tight mt-0.5">
                PDF atau Gambar (Opsional)
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 1.5. PILIHAN SUMBER DATA UTAMA: Bersih tanpa icon, badge & kurung */}
      <div className="px-3.5 pb-2.5 shrink-0">
        <div className="p-2.5 bg-white rounded border border-slate-200/90 shadow-2xs space-y-1.5">
          <label className="text-[10px] font-semibold text-slate-600 block">
            Sumber Data Utama
          </label>

          {/* Dataset Select Control */}
          <div className="relative">
            <select
              value={datasetType}
              onChange={(e) => onDatasetTypeChange(e.target.value as TemplateDatasetType)}
              className="w-full text-xs font-semibold text-slate-800 bg-slate-50/70 hover:bg-slate-100/80 border border-slate-200 rounded px-2.5 py-1.5 pr-7 outline-hidden focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary/20 appearance-none shadow-2xs cursor-pointer transition-colors"
              title="Pilih sumber data utama untuk dokumen ini"
            >
              <option value="siswa">Siswa / Peserta Didik</option>
              <option value="kelas">Rombel / Kelas & Ruangan</option>
              <option value="guru">Guru & Tenaga Kependidikan</option>
            </select>
            <CaretDownIcon
              size={12}
              weight="bold"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>

          {/* Contextual Description */}
          <p className="text-[9.5px] text-slate-400 leading-snug">
            {DATASET_TYPE_CONFIGS[datasetType]?.description}
          </p>
        </div>
      </div>

      {/* 2. DAFTAR TAG HEADER: Clean title without icon & subtitle */}
      <div className="px-3.5 pt-1.5 pb-2.5 flex items-center justify-between gap-2 shrink-0 min-h-[40px]">
        <h3 className="text-[11px] font-bold text-slate-700 tracking-tight">Daftar Tag</h3>

        {/* Compact "+ Tambah Tag" Button: ALWAYS visible */}
        <button
          type="button"
          onClick={onAddNewTag}
          className="btn !h-6.5 !text-[10px] px-2 font-medium flex items-center gap-1 shadow-2xs !rounded"
          title="Buat tag baru dan tempatkan pada lembar dokumen"
        >
          <PlusIcon size={11} weight="bold" />
          <span>Tambah Tag</span>
        </button>
      </div>

      {/* Inset Divider: Separates header from scrollable items without reaching the edge */}
      <div className="mx-3.5 border-b border-slate-200/90 shrink-0" />

      {/* Tag List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {markings.length === 0 ? (
          <div className="pt-6 pb-4 flex flex-col items-center text-center px-4 text-slate-400">
            <div className="w-9 h-9 rounded bg-white border border-slate-200/70 flex items-center justify-center mb-2 text-slate-400 shadow-2xs">
              <TagIcon size={18} weight="duotone" />
            </div>
            <span className="text-xs font-semibold text-slate-700">Belum Ada Tag</span>
            <p className="text-[10px] text-slate-400 mt-1 max-w-[210px] leading-relaxed">
              Klik tombol <span className="font-semibold text-slate-600">+ Tambah Tag</span> di atas untuk menambahkan tag baru pada dokumen.
            </p>
          </div>
        ) : (
          markings.map((tag, idx) => {
            const isSelected = selectedTagId === tag.id;
            const displayName = tag.name || tag.label || 'Tag Tanpa Nama';
            const displayCol = tag.sourceColumn || 'Belum pilih kolom';

            return (
              <div
                key={tag.id}
                ref={isSelected ? selectedItemRef : undefined}
                onClick={() => onSelectTag(tag.id)}
                className={cn(
                  'group p-2 rounded border text-xs flex items-center justify-between cursor-pointer transition-all',
                  isSelected
                    ? 'bg-white border-primary text-slate-900 shadow-xs font-medium ring-1 ring-primary/25'
                    : 'bg-white border-slate-200/80 hover:border-slate-300 hover:shadow-xs text-slate-700 shadow-2xs'
                )}
              >
                <div className="min-w-0 pr-2 flex-1">
                  {/* Tag Number directly part of the Tag Name text */}
                  <div className="text-[10px] font-semibold text-slate-800 truncate">
                    <span>{idx + 1}. </span>
                    <span>{displayName}</span>
                  </div>

                  {/* Source data as flat text (no UI badge) */}
                  <div className="text-[9px] text-slate-400 truncate mt-0.5">
                    {displayCol}
                  </div>
                </div>

                {/* Always visible delete icon */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveTag(tag.id);
                  }}
                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors shrink-0"
                  title="Hapus tag ini"
                >
                  <TrashIcon size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Hint */}
      {markings.length > 0 && (
        <div className="p-2 text-[9px] text-slate-400 text-center font-medium shrink-0">
          Pilih tag untuk mengatur kolom database di panel kanan.
        </div>
      )}
    </aside>
  );
}
