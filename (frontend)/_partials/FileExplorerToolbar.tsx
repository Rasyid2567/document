'use client';

import { useRouter } from 'next/navigation';
import {
  MagnifyingGlassIcon,
  SquaresFourIcon,
  ListBulletsIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { ViewMode, FolderNode } from '../_components/types';

interface FileExplorerToolbarProps {
  currentFolder: FolderNode | null;
  specialView: string | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
  onGoBack?: () => void;
  onGoForward?: () => void;
}

export default function FileExplorerToolbar({
  currentFolder,
  specialView,
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  canGoBack = false,
  canGoForward = false,
  onGoBack,
  onGoForward,
}: FileExplorerToolbarProps) {
  const router = useRouter();

  const isHome = !currentFolder && !specialView;

  const getBreadcrumbTitle = () => {
    if (specialView === 'trash') return 'Tempat Sampah';
    if (!currentFolder) return 'Home';
    return currentFolder.name;
  };

  const handleBack = () => {
    if (onGoBack) onGoBack();
    else router.back();
  };

  const handleForward = () => {
    if (onGoForward) onGoForward();
    else router.forward();
  };

  return (
    <header className="h-14 px-4 border-b border-slate-200/90 bg-white/90 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
      {/* Left Title Area: Navigation buttons (hidden on Home) + Folder Title (without icon) */}
      <div className="flex items-center gap-2 min-w-0 max-w-sm">
        {!isHome && (
          <div className="flex items-center gap-1 shrink-0 mr-1">
            <button
              type="button"
              onClick={handleBack}
              disabled={!canGoBack}
              title={canGoBack ? 'Kembali (Back)' : undefined}
              className={cn(
                'w-7 h-7 rounded-lg flex items-center justify-center transition-colors !bg-transparent',
                canGoBack
                  ? 'text-slate-600 hover:text-slate-900 hover:!bg-slate-100 active:!bg-slate-200 cursor-pointer'
                  : 'text-slate-400 opacity-25 cursor-default pointer-events-none'
              )}
            >
              <CaretLeftIcon size={16} weight="bold" />
            </button>
            <button
              type="button"
              onClick={handleForward}
              disabled={!canGoForward}
              title={canGoForward ? 'Maju (Next)' : undefined}
              className={cn(
                'w-7 h-7 rounded-lg flex items-center justify-center transition-colors !bg-transparent',
                canGoForward
                  ? 'text-slate-600 hover:text-slate-900 hover:!bg-slate-100 active:!bg-slate-200 cursor-pointer'
                  : 'text-slate-400 opacity-25 cursor-default pointer-events-none'
              )}
            >
              <CaretRightIcon size={16} weight="bold" />
            </button>
          </div>
        )}

        {/* Folder Title (Clean text, no icon) */}
        <span className="truncate text-slate-800 font-bold text-sm tracking-tight">
          {getBreadcrumbTitle()}
        </span>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2.5">
        {/* Search Input */}
        <div className="relative w-52 sm:w-64 h-8">
          <MagnifyingGlassIcon
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Cari berkas di sini..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-8 pl-8 pr-7 bg-slate-100/90 hover:bg-slate-100 focus:bg-white text-xs border border-transparent focus:border-primary/40 rounded-lg outline-hidden transition-all text-slate-700 leading-none"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-[10px] font-bold px-1"
            >
              ✕
            </button>
          )}
        </div>

        {/* View Mode Switcher (Grid / List) */}
        <div className="flex items-center h-8 bg-slate-100 p-0.5 rounded-lg border border-slate-200/80">
          <button
            onClick={() => onViewModeChange('grid')}
            title="Tampilan Kisi (Grid)"
            className={cn(
              'h-full px-2 rounded-md text-xs flex items-center justify-center transition-colors',
              viewMode === 'grid'
                ? 'bg-white text-primary shadow-xs font-bold'
                : 'text-slate-500 hover:text-slate-800'
            )}
          >
            <SquaresFourIcon size={16} weight={viewMode === 'grid' ? 'bold' : 'regular'} />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            title="Tampilan Daftar (List)"
            className={cn(
              'h-full px-2 rounded-md text-xs flex items-center justify-center transition-colors',
              viewMode === 'list'
                ? 'bg-white text-primary shadow-xs font-bold'
                : 'text-slate-500 hover:text-slate-800'
            )}
          >
            <ListBulletsIcon size={16} weight={viewMode === 'list' ? 'bold' : 'regular'} />
          </button>
        </div>
      </div>
    </header>
  );
}
