'use client';

import { useState, useRef } from 'react';
import {
  TagIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  TrashIcon,
  DatabaseIcon,
  UploadSimpleIcon,
  FilePdfIcon,
  FileImageIcon,
  ArrowsClockwiseIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MarkingTag } from '../../../_components/types';

export interface BlankoFileInfo {
  url: string;
  name: string;
  type: 'pdf' | 'image';
  size?: string;
}

interface TagListPanelProps {
  title: string;
  onTitleChange: (newTitle: string) => void;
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
  markings,
  selectedTagId,
  onSelectTag,
  onAddNewTag,
  onRemoveTag,
  blankFile,
  onUploadBlanko,
  onRemoveBlanko,
}: TagListPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredTags = markings.filter((tag) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const name = (tag.name || tag.label || '').toLowerCase();
    const col = (tag.sourceColumn || '').toLowerCase();
    const key = tag.tagKey.toLowerCase();
    return name.includes(q) || col.includes(q) || key.includes(q);
  });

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
    <aside className="w-72 lg:w-80 bg-white border-r border-slate-200/90 flex flex-col shrink-0 h-full overflow-hidden select-none z-20">
      {/* Hidden File Input for PDF/Images */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
      />

      {/* 0. NAMA TEMPLATE SECTION (ABOVE BLANKO DOKUMEN) */}
      <div className="p-3 border-b border-slate-200/80 bg-white shrink-0">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
          Nama Template Dokumen
        </label>
        <div className="relative">
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Nama template dokumen..."
            className="w-full text-xs font-bold text-slate-800 px-2.5 py-1.5 bg-slate-50/80 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/10 rounded-lg outline-hidden transition-all shadow-2xs"
            title="Klik untuk mengubah nama template dokumen"
          />
        </div>
      </div>

      {/* 1. BLANKO DOKUMEN (BACKGROUND) SECTION */}
      <div className="p-3 border-b border-slate-200/80 bg-slate-50/50 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span>Blanko Dokumen</span>
          </span>
          {blankFile && (
            <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200/80">
              Aktif
            </span>
          )}
        </div>

        {blankFile ? (
          /* Card Showing Uploaded Blanko */
          <div className="p-2.5 bg-white rounded-lg border border-slate-200/90 shadow-2xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-md bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200/70">
                {blankFile.type === 'pdf' ? (
                  <FilePdfIcon size={16} weight="duotone" />
                ) : (
                  <FileImageIcon size={16} weight="duotone" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800 truncate" title={blankFile.name}>
                  {blankFile.name}
                </div>
                <div className="text-[10px] text-slate-400 font-medium">
                  {blankFile.type.toUpperCase()} {blankFile.size ? `• ${blankFile.size}` : ''}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded-md transition-colors"
                title="Ganti Berkas Blanko"
              >
                <ArrowsClockwiseIcon size={13} weight="bold" />
              </button>
              <button
                type="button"
                onClick={onRemoveBlanko}
                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                title="Hapus Blanko"
              >
                <TrashIcon size={13} />
              </button>
            </div>
          </div>
        ) : (
          /* Upload Blanko Dropzone Box */
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDrop}
            className={cn(
              'p-2.5 rounded-lg border border-dashed text-center cursor-pointer transition-all flex items-center justify-center gap-2.5 group',
              isDraggingOver
                ? 'bg-primary/10 border-primary text-primary'
                : 'bg-white border-slate-200/90 hover:border-primary/50 hover:bg-slate-50/80 text-slate-600 shadow-2xs'
            )}
            title="Klik atau seret file PDF / Gambar ke sini"
          >
            <div className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 group-hover:bg-primary/10 group-hover:text-primary flex items-center justify-center shrink-0 transition-colors">
              <UploadSimpleIcon size={13} weight="bold" />
            </div>
            <div className="text-left min-w-0">
              <div className="text-[11px] font-semibold text-slate-800 group-hover:text-primary transition-colors">
                Unggah Blanko PDF / Gambar
              </div>
              <div className="text-[9px] text-slate-400 font-medium">
                Format: PDF, PNG, JPG (Maks. 20MB)
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. TAGS SECTION HEADER with Prominent "+ Tambah Tag" Button */}
      <div className="p-3 border-b border-slate-200/80 bg-slate-50/60 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="w-6 h-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <TagIcon size={13} weight="bold" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-800">Daftar Tag</h3>
            <span className="text-[10px] text-slate-400 block font-medium leading-none mt-0.5">
              {markings.length} variabel di lembar
            </span>
          </div>
        </div>

        {/* PROMINENT "+ Tambah Tag" BUTTON */}
        <button
          type="button"
          onClick={onAddNewTag}
          className="btn !h-7.5 h-7.5 text-xs px-2.5 font-semibold flex items-center gap-1 shadow-2xs"
          title="Buat tag baru dan tempatkan pada lembar dokumen"
        >
          <PlusIcon size={12} weight="bold" />
          <span>Tambah Tag</span>
        </button>
      </div>

      {/* Search Bar for tags in sheet */}
      {markings.length > 2 && (
        <div className="p-2 pb-1.5 border-b border-slate-100">
          <div className="relative">
            <MagnifyingGlassIcon
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Cari tag di lembar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-2.5 py-1 bg-slate-100/70 hover:bg-slate-100 border border-transparent focus:border-primary/40 focus:bg-white rounded-lg outline-hidden text-slate-700 transition-all placeholder:text-slate-400"
            />
          </div>
        </div>
      )}

      {/* Tag List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {markings.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-2 text-slate-400">
              <TagIcon size={20} weight="duotone" />
            </div>
            <span className="text-xs font-bold text-slate-700">Belum Ada Tag</span>
            <p className="text-[10px] text-slate-400 mt-0.5 max-w-[200px] mb-3">
              Klik tombol di bawah untuk membuat tag pertama Anda.
            </p>
            <button
              type="button"
              onClick={onAddNewTag}
              className="btn !h-7.5 h-7.5 text-xs px-3 flex items-center gap-1.5 shadow-2xs font-semibold"
            >
              <PlusIcon size={12} weight="bold" />
              <span>Buat Tag Pertama</span>
            </button>
          </div>
        ) : filteredTags.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400">
            Tidak ada tag yang cocok dengan &quot;{searchQuery}&quot;
          </div>
        ) : (
          filteredTags.map((tag, idx) => {
            const isSelected = selectedTagId === tag.id;
            const displayName = tag.name || tag.label || 'Tag Tanpa Nama';
            const displayCol = tag.sourceColumn || 'Belum pilih kolom';

            return (
              <div
                key={tag.id}
                onClick={() => onSelectTag(tag.id)}
                className={cn(
                  'group p-2 rounded-lg border text-xs flex items-center justify-between cursor-pointer transition-all',
                  isSelected
                    ? 'bg-primary/5 border-primary/70 text-slate-900 shadow-xs font-medium ring-1 ring-primary/20'
                    : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/70 text-slate-700 shadow-2xs'
                )}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        'w-4 h-4 rounded-md text-[9px] font-mono font-bold flex items-center justify-center shrink-0 border transition-colors',
                        isSelected
                          ? 'bg-primary text-white border-primary'
                          : 'bg-slate-100 text-slate-600 border-slate-200/80'
                      )}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-[11px] font-bold text-slate-800 truncate">
                      {displayName}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[9px] font-mono text-slate-500 bg-slate-100/90 px-1 py-0.2 rounded border border-slate-200/70 truncate flex items-center gap-1">
                      <DatabaseIcon size={9} className="text-slate-400" />
                      <span>{displayCol}</span>
                    </span>
                    <span className="text-[9px] font-mono text-slate-400">
                      X:{tag.x}% Y:{tag.y}%
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveTag(tag.id);
                  }}
                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md opacity-0 group-hover:opacity-100 transition-all shrink-0"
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
        <div className="p-2 border-t border-slate-200/80 bg-slate-50/60 text-[9px] text-slate-500 text-center font-medium">
          Pilih tag untuk mengatur kolom database di panel kanan.
        </div>
      )}
    </aside>
  );
}
