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
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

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
    <aside className="w-72 lg:w-80 bg-slate-50 border-r border-slate-200/80 flex flex-col shrink-0 h-full overflow-hidden select-none z-20">
      {/* Hidden File Input for PDF/Images */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
      />

      {/* 0. NAMA TEMPLATE: Title heading appearance, turns into input on click */}
      <div className="px-3 pt-3 pb-1 shrink-0 min-h-[42px] flex items-center">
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
            className="w-full text-xs font-bold text-slate-800 px-2 py-1 bg-white border border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/15 rounded-md outline-hidden shadow-2xs transition-all"
          />
        ) : (
          <div
            onClick={() => setIsEditingTitle(true)}
            className="group/title w-full flex items-center justify-between gap-1.5 px-2 py-1 -mx-1 rounded-md hover:bg-slate-200/60 cursor-pointer transition-colors"
            title="Klik untuk mengubah nama template"
          >
            <h2
              className={cn(
                'text-xs font-bold truncate select-none',
                title.trim() ? 'text-slate-800' : 'text-slate-400 italic'
              )}
            >
              {title.trim() || 'Klik untuk memberi nama template...'}
            </h2>
            <PencilSimpleIcon
              size={12}
              weight="bold"
              className="text-slate-400 opacity-0 group-hover/title:opacity-100 shrink-0 transition-opacity"
            />
          </div>
        )}
      </div>

      {/* 1. UPLOAD BLANKO DOKUMEN: Compact text, no outer label, seamlessly on gray bg */}
      <div className="px-3 py-1.5 shrink-0">
        {blankFile ? (
          /* Card Showing Uploaded Blanko */
          <div className="p-2 bg-white rounded-lg border border-slate-200/90 shadow-2xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-md bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200/70">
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
                className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded-md transition-colors"
                title="Ganti Berkas Blanko"
              >
                <ArrowsClockwiseIcon size={12} weight="bold" />
              </button>
              <button
                type="button"
                onClick={onRemoveBlanko}
                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                title="Hapus Blanko"
              >
                <TrashIcon size={12} />
              </button>
            </div>
          </div>
        ) : (
          /* Upload Blanko Dropzone Box with refined compact text */
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDrop}
            className={cn(
              'p-2 rounded-lg border border-dashed text-center cursor-pointer transition-all flex items-center justify-center gap-2 group',
              isDraggingOver
                ? 'bg-primary/10 border-primary text-primary'
                : 'bg-white/80 hover:bg-white border-slate-200/90 hover:border-primary/50 text-slate-600 shadow-2xs'
            )}
            title="Klik atau seret file PDF / Gambar ke sini"
          >
            <div className="w-5.5 h-5.5 rounded-md bg-slate-100 text-slate-500 group-hover:bg-primary/10 group-hover:text-primary flex items-center justify-center shrink-0 transition-colors">
              <UploadSimpleIcon size={12} weight="bold" />
            </div>
            <div className="text-left min-w-0">
              <div className="text-[11px] font-semibold text-slate-700 group-hover:text-primary transition-colors leading-tight">
                Unggah Blanko Dokumen
              </div>
              <div className="text-[9px] text-slate-400 font-medium leading-tight mt-0.5">
                PDF atau Gambar (Maks. 20MB)
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. DAFTAR TAG HEADER: Clean title without icon & subtitle */}
      <div className="px-3 pt-2.5 pb-2 flex items-center justify-between gap-2 shrink-0">
        <h3 className="text-xs font-bold text-slate-800">Daftar Tag</h3>

        {/* Compact "+ Tambah Tag" Button */}
        <button
          type="button"
          onClick={onAddNewTag}
          className="btn !h-6.5 !text-[11px] px-2.5 font-medium flex items-center gap-1 shadow-2xs"
          title="Buat tag baru dan tempatkan pada lembar dokumen"
        >
          <PlusIcon size={11} weight="bold" />
          <span>Tambah Tag</span>
        </button>
      </div>

      {/* Inset Divider: Separates header from scrollable items without reaching the edge */}
      <div className="mx-3 border-b border-slate-200/90 shrink-0" />

      {/* Tag List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {markings.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400">
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/70 flex items-center justify-center mb-2 text-slate-400 shadow-2xs">
              <TagIcon size={20} weight="duotone" />
            </div>
            <span className="text-xs font-bold text-slate-700">Belum Ada Tag</span>
            <p className="text-[10px] text-slate-400 mt-0.5 max-w-[200px] mb-3">
              Klik tombol di bawah untuk membuat tag pertama Anda.
            </p>
            <button
              type="button"
              onClick={onAddNewTag}
              className="btn !h-7 !text-[11px] px-2.5 flex items-center gap-1 shadow-2xs font-medium"
            >
              <PlusIcon size={11} weight="bold" />
              <span>Tambah Tag Pertama</span>
            </button>
          </div>
        ) : (
          markings.map((tag, idx) => {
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
                    ? 'bg-white border-primary text-slate-900 shadow-xs font-medium ring-1 ring-primary/25'
                    : 'bg-white border-slate-200/80 hover:border-slate-300 hover:shadow-xs text-slate-700 shadow-2xs'
                )}
              >
                <div className="min-w-0 pr-2 flex-1">
                  {/* Tag Number directly part of the Tag Name text */}
                  <div className="text-[11px] font-bold text-slate-800 truncate">
                    <span>{idx + 1}. </span>
                    <span>{displayName}</span>
                  </div>

                  {/* Source data as flat text (no UI badge) */}
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">
                    {displayCol}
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
        <div className="p-2 text-[9px] text-slate-400 text-center font-medium shrink-0">
          Pilih tag untuk mengatur kolom database di panel kanan.
        </div>
      )}
    </aside>
  );
}
