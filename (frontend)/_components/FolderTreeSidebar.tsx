'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  FolderIcon,
  CaretRightIcon,
  CaretDownIcon,
  TrashIcon,
  UploadSimpleIcon,
  HouseIcon,
  ArrowLeftIcon,
  CloudIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { FolderNode } from './types';

interface FolderTreeSidebarProps {
  folders: FolderNode[];
  activeFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  isMasterTemplateActive: boolean;
  onSelectMasterTemplates: () => void;
}

export default function FolderTreeSidebar({
  folders,
  activeFolderId,
  onSelectFolder,
  isMasterTemplateActive,
  onSelectMasterTemplates,
}: FolderTreeSidebarProps) {
  // Store expanded state of folder IDs
  const [expandedFolderIds, setExpandedFolderIds] = useState<Record<string, boolean>>({
    'f-root': true,
    'f-kurikulum': true,
    'f-kesiswaan': true,
  });

  const toggleExpand = (folderId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedFolderIds((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  // Render recursive folder node:
  // Root level (Semua Berkas) retains its icon and acts as the tree root.
  // Sub-tree levels have NO folder icon; instead they are connected via thin tree lines (├─ and └─).
  const renderFolderNode = (
    folder: FolderNode,
    level: number = 0,
    isLast: boolean = false
  ) => {
    const isRoot = level === 0;
    const isExpanded = !!expandedFolderIds[folder.id];
    const hasChildren = Boolean(folder.children && folder.children.length > 0);
    const isSelected = !isMasterTemplateActive && activeFolderId === folder.id;

    if (isRoot) {
      return (
        <div key={folder.id}>
          {/* Root node (Semua Berkas): Retains FolderIcon */}
          <Link
            href={`/document?folder=${folder.id}`}
            onClick={() => onSelectFolder(folder.id)}
            style={{ paddingLeft: '10px' }}
            className={cn(
              'group h-8 flex items-center gap-2 pr-2 rounded-lg text-xs transition-colors duration-150 mt-0.5',
              isSelected
                ? 'bg-primary/10 text-primary font-bold shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 font-medium'
            )}
          >
            {/* Folder Icon (Only for root node: Semua Berkas) */}
            <FolderIcon
              size={16}
              weight={isSelected ? 'fill' : 'duotone'}
              style={{ color: folder.color || '#0284c7' }}
              className="shrink-0"
            />

            {/* Folder Name */}
            <span className="truncate flex-1 text-left">
              {folder.id === 'f-root' ? 'Semua Berkas' : folder.name}
            </span>

            {/* Caret expander placed at the right side */}
            {hasChildren && (
              <button
                type="button"
                onClick={(e) => toggleExpand(folder.id, e)}
                className="w-5 h-5 flex items-center justify-center rounded hover:bg-slate-300/60 text-slate-400 hover:text-slate-700 transition-colors shrink-0"
                title={isExpanded ? 'Tutup folder' : 'Buka folder'}
              >
                {isExpanded ? (
                  <CaretDownIcon size={12} weight="bold" />
                ) : (
                  <CaretRightIcon size={12} weight="bold" />
                )}
              </button>
            )}
          </Link>

          {/* Sub-tree Children Render under Root */}
          {hasChildren && isExpanded && (
            <div className="relative ml-[17px] mt-0.5">
              {/* Stem connecting root icon to child tree line */}
              <div className="absolute left-0 -top-1.5 h-1.5 w-px bg-slate-300/80 pointer-events-none" />
              {folder.children!.map((child, index) =>
                renderFolderNode(
                  child,
                  level + 1,
                  index === folder.children!.length - 1
                )
              )}
            </div>
          )}
        </div>
      );
    }

    // Sub-tree Node (level > 0): No folder icon, connected by thin tree lines
    return (
      <div key={folder.id} className="relative">
        {/* Continuous vertical guide line to next siblings if not the last child */}
        {!isLast && (
          <div className="absolute left-0 top-0 bottom-0 w-px bg-slate-300/80 pointer-events-none" />
        )}

        <div className="flex items-center">
          {/* Thin tree line branch connector */}
          <div className="relative w-3.5 h-8 shrink-0 pointer-events-none">
            {isLast ? (
              /* Elbow branch for last child (└─) */
              <div className="absolute left-0 top-0 w-3.5 h-4 border-b border-l border-slate-300/80 rounded-bl-[3px]" />
            ) : (
              /* T-branch horizontal connector (├─) */
              <div className="absolute left-0 top-4 w-3.5 h-px bg-slate-300/80" />
            )}
          </div>

          {/* Sub-folder Item Pill (No folder icon) */}
          <Link
            href={`/document?folder=${folder.id}`}
            onClick={() => onSelectFolder(folder.id)}
            className={cn(
              'group flex-1 h-8 flex items-center gap-1.5 px-2 rounded-lg text-xs transition-colors duration-15 min-w-0',
              isSelected
                ? 'bg-primary/10 text-primary font-bold shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 font-medium'
            )}
          >
            {/* Sub-folder Name */}
            <span className="truncate flex-1 text-left">{folder.name}</span>

            {/* Caret expander placed at the right side */}
            {hasChildren && (
              <button
                type="button"
                onClick={(e) => toggleExpand(folder.id, e)}
                className="w-5 h-5 flex items-center justify-center rounded hover:bg-slate-300/60 text-slate-400 hover:text-slate-700 transition-colors shrink-0"
                title={isExpanded ? 'Tutup folder' : 'Buka folder'}
              >
                {isExpanded ? (
                  <CaretDownIcon size={12} weight="bold" />
                ) : (
                  <CaretRightIcon size={12} weight="bold" />
                )}
              </button>
            )}
          </Link>
        </div>

        {/* Nested Children Render */}
        {hasChildren && isExpanded && (
          <div className="relative ml-[14px]">
            {/* Stem connecting parent row to child tree line */}
            <div className="absolute left-0 -top-1.5 h-1.5 w-px bg-slate-300/80 pointer-events-none" />
            {folder.children!.map((child, index) =>
              renderFolderNode(
                child,
                level + 1,
                index === folder.children!.length - 1
              )
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="w-72 bg-slate-50/90 backdrop-blur-md border-r border-slate-200/90 h-full flex flex-col justify-between shrink-0">
      {/* Top Header: Height h-14, Left = Back to Home, Center = E-Dokumen */}
      <div className="h-14 px-3 border-b border-slate-200/80 bg-white grid grid-cols-[auto_1fr_auto] items-center shrink-0">
        <Link
          href="/"
          title="Kembali ke Dashboard Utama"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          style={{ opacity: 0, pointerEvents: 'none' }} // <--- !!! emergency just for singeleton app
        >
          <ArrowLeftIcon size={18} weight="bold" />
        </Link>

        <div className="text-center">
          <span className="text-sm font-bold text-slate-800 tracking-tight">
            E-Dokumen
          </span>
        </div>

        <div className="w-8" />
      </div>

      {/* Navigation Tree Content */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3">
        {/* Single continuous list with identical item spacing across all items */}
        <div className="space-y-0.5">
          {/* Home */}
          <Link
            href="/document"
            onClick={() => onSelectFolder(null)}
            style={{ paddingLeft: '10px' }}
            className={cn(
              'group h-8 flex items-center gap-2 pr-2 rounded-lg text-xs transition-colors duration-150 my-0.5',
              !isMasterTemplateActive && activeFolderId === null
                ? 'bg-primary/10 text-primary font-bold shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 font-medium'
            )}
          >
            <HouseIcon
              size={16}
              weight={!isMasterTemplateActive && activeFolderId === null ? 'fill' : 'regular'}
              className="text-slate-500 shrink-0"
            />
            <span className="flex-1">Home</span>
          </Link>

          {/* Master Dokumen: Tepat di bawah Home tanpa jarak tambahan */}
          <Link
            href="/document/master-templates"
            onClick={onSelectMasterTemplates}
            style={{ paddingLeft: '10px' }}
            className={cn(
              'group h-8 flex items-center gap-2 pr-2 rounded-lg text-xs transition-colors duration-150 my-0.5',
              isMasterTemplateActive
                ? 'bg-primary/10 text-primary font-bold shadow-xs'
                : 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-900 font-medium'
            )}
          >
            <UploadSimpleIcon
              size={16}
              weight={isMasterTemplateActive ? 'bold' : 'regular'}
              className="text-blue-600 shrink-0"
            />
            <span className="flex-1">Master Dokumen</span>
          </Link>

          {/* Direktori Folder: Langsung menyatu dengan jarak yang sama */}
          {folders.map((folder, index) =>
            renderFolderNode(folder, 0, index === folders.length - 1)
          )}
        </div>

        {/* Section Bawah: Tempat Sampah & Kapasitas Drive Google Drive Style */}
        <div className="pt-2 border-t border-slate-200/70 space-y-2">
          {/* Tempat Sampah */}
          <div
            onClick={() => onSelectFolder('trash')}
            style={{ paddingLeft: '10px' }}
            className={cn(
              'group h-8 flex items-center gap-2 pr-2 rounded-lg text-xs cursor-pointer transition-colors duration-150 my-0.5',
              !isMasterTemplateActive && activeFolderId === 'trash'
                ? 'bg-rose-50 text-rose-700 font-bold'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 font-medium'
            )}
          >
            <TrashIcon size={16} className="text-slate-400 shrink-0" />
            <span className="flex-1">Tempat Sampah</span>
          </div>

          {/* Kapasitas Drive bergaya Google Drive: Non-card, tidak bisa diklik, icon cloud biru muda reguler */}
          <div className="px-2.5 pt-2 pb-1 space-y-1.5 cursor-default">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <CloudIcon size={17} weight="regular" className="text-blue-400 shrink-0" />
              <span>Penyimpanan</span>
            </div>

            <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: '36.8%' }}
              />
            </div>

            <div className="text-[11px] text-slate-400 leading-tight">
              18.4 GB dari 50 GB terpakai
            </div>
          </div>
        </div>
      </div>
    </aside >
  );
}
