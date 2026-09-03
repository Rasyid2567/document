'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import {
  PlusIcon,
  UploadSimpleIcon,
  MagnifyingGlassIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from '@phosphor-icons/react';
import FolderTreeSidebar from './FolderTreeSidebar';
import FileExplorerToolbar from '../_partials/FileExplorerToolbar';
import FileGridView from '../_partials/FileGridView';
import FileListView from '../_partials/FileListView';
import FilePreviewModal from '../_partials/FilePreviewModal';
import MasterTemplateGrid from '../master-templates/_partials/MasterTemplateGrid';
import VisualMarkingEditorModal from './VisualMarkingEditorModal';
import DocumentExportDrawer from './DocumentExportDrawer';
import Confirm from '@/externals/components/popups/Confirm';
import {
  FolderNode,
  FileItem,
  MasterDocumentTemplate,
  ViewMode,
} from './types';
import {
  initialFolders,
  initialFiles,
  initialMasterTemplates,
} from './documentMockData';
import { toast } from 'react-toastify';
import { cn } from '@/externals/utils/fe';

interface DocumentExplorerShellProps {
  initialView?: 'files' | 'master-templates';
}

export default function DocumentExplorerShell({
  initialView = 'files',
}: DocumentExplorerShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Primary navigation view mode ('files' or 'master-templates')
  const [activeView, setActiveView] = useState<'files' | 'master-templates'>(() => {
    if (pathname.includes('master-templates') || initialView === 'master-templates') {
      return 'master-templates';
    }
    return 'files';
  });

  // State for directories and files
  const [folders, setFolders] = useState<FolderNode[]>(initialFolders);
  const [files, setFiles] = useState<FileItem[]>(initialFiles);
  const [masterTemplates, setMasterTemplates] = useState<MasterDocumentTemplate[]>(
    initialMasterTemplates
  );

  // Active folder / special filter
  const [activeFolderId, setActiveFolderId] = useState<string | null>(() => {
    return searchParams.get('folder') || null;
  });

  // File explorer UI states
  const [fileViewMode, setFileViewMode] = useState<ViewMode>('grid');
  const [fileSearchQuery, setFileSearchQuery] = useState('');
  const [previewingFile, setPreviewingFile] = useState<FileItem | null>(null);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);

  // Master templates UI states
  const [templateSearchQuery, setTemplateSearchQuery] = useState('');
  const [templateCategoryFilter, setTemplateCategoryFilter] = useState<string>('Semua');
  const [editingTemplate, setEditingTemplate] = useState<MasterDocumentTemplate | null>(null);
  const [showMarkingModal, setShowMarkingModal] = useState(false);
  const [exportingTemplate, setExportingTemplate] = useState<MasterDocumentTemplate | null>(null);
  const [showExportDrawer, setShowExportDrawer] = useState(false);
  const [deletingTemplateId, setDeletingTemplateId] = useState<string | null>(null);

  // Navigation history tracking for Finder-style Back & Forward
  const [navHistory, setNavHistory] = useState<string[]>(() => {
    if (pathname.includes('master-templates')) return ['home', 'master-templates'];
    const folder = searchParams.get('folder');
    return folder ? ['home', `folder:${folder}`] : ['home'];
  });
  const [historyIndex, setHistoryIndex] = useState<number>(() => {
    if (pathname.includes('master-templates')) return 1;
    const folder = searchParams.get('folder');
    return folder ? 1 : 0;
  });

  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < navHistory.length - 1;

  const navigateToLocation = (loc: string, pushHistory = true) => {
    if (loc === 'home') {
      setActiveView('files');
      setActiveFolderId(null);
      router.push('/document');
    } else if (loc === 'master-templates') {
      setActiveView('master-templates');
      router.push('/document/master-templates');
    } else if (loc.startsWith('folder:')) {
      const folderId = loc.replace('folder:', '');
      setActiveView('files');
      setActiveFolderId(folderId);
      router.push(`/document?folder=${folderId}`);
    }

    if (pushHistory) {
      setNavHistory((prev) => {
        if (prev[historyIndex] === loc) return prev;
        const newHist = prev.slice(0, historyIndex + 1);
        newHist.push(loc);
        return newHist;
      });
      setHistoryIndex((prev) => (navHistory[prev] === loc ? prev : prev + 1));
    }
  };

  const handleSelectFolder = (folderId: string | null) => {
    const loc = folderId ? `folder:${folderId}` : 'home';
    navigateToLocation(loc, true);
  };

  const handleSelectMasterTemplates = () => {
    navigateToLocation('master-templates', true);
  };

  const handleGoBack = () => {
    if (historyIndex > 0) {
      const nextIdx = historyIndex - 1;
      const targetLoc = navHistory[nextIdx];
      setHistoryIndex(nextIdx);
      navigateToLocation(targetLoc, false);
    }
  };

  const handleGoForward = () => {
    if (historyIndex < navHistory.length - 1) {
      const nextIdx = historyIndex + 1;
      const targetLoc = navHistory[nextIdx];
      setHistoryIndex(nextIdx);
      navigateToLocation(targetLoc, false);
    }
  };

  // Sync route and history query params
  useEffect(() => {
    if (pathname.includes('master-templates')) {
      setActiveView('master-templates');
    } else {
      setActiveView('files');
      setActiveFolderId(searchParams.get('folder') || null);
    }
  }, [pathname, searchParams]);

  // Find active folder node
  const findFolderRecursive = (nodes: FolderNode[], id: string): FolderNode | null => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findFolderRecursive(node.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const currentFolderNode = useMemo(() => {
    if (!activeFolderId || activeFolderId === 'trash') {
      return null;
    }
    return findFolderRecursive(folders, activeFolderId);
  }, [folders, activeFolderId]);

  // Subfolders of active folder
  const currentSubFolders = useMemo(() => {
    if (!activeFolderId) {
      // Return top-level root folders
      return folders[0]?.children || [];
    }
    if (currentFolderNode?.children) {
      return currentFolderNode.children;
    }
    return [];
  }, [folders, activeFolderId, currentFolderNode]);

  // Filtered files for active folder
  const currentFiles = useMemo(() => {
    return files.filter((f) => {
      // Special view: trash
      if (activeFolderId === 'trash') return false;

      // Folder filter
      if (activeFolderId && f.folderId !== activeFolderId) return false;

      // Search query filter
      if (fileSearchQuery) {
        const q = fileSearchQuery.toLowerCase();
        return (
          f.name.toLowerCase().includes(q) ||
          f.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [files, activeFolderId, fileSearchQuery]);

  // Filtered master templates
  const filteredTemplates = useMemo(() => {
    return masterTemplates.filter((t) => {
      if (templateCategoryFilter !== 'Semua' && t.category !== templateCategoryFilter) {
        return false;
      }
      if (templateSearchQuery) {
        const q = templateSearchQuery.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [masterTemplates, templateCategoryFilter, templateSearchQuery]);

  const handleDeleteFile = (fileId: string) => {
    setDeletingFileId(fileId);
  };

  const confirmDeleteFile = () => {
    if (!deletingFileId) return;
    setFiles((prev) => prev.filter((f) => f.id !== deletingFileId));
    toast.success('Berkas berhasil dihapus dari direktori.');
    setDeletingFileId(null);
  };

  const handleDownloadFile = (file: FileItem) => {
    const blob = new Blob([`Simulasi Berkas Dokumen: ${file.name}`], { type: file.mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Mengunduh ${file.name}...`);
  };

  // Master Template Actions
  const handleCreateNewTemplate = () => {
    const newTpl: MasterDocumentTemplate = {
      id: `mt-${Date.now()}`,
      title: 'Template Dokumen Baru',
      description: 'Konfigurasi cetak sertifikat / piagam baru dengan marking visual.',
      category: 'Sertifikat',
      paperSize: 'A4',
      orientation: 'landscape',
      blankPdfUrl: '/docs/blanko-baru.pdf',
      updatedAt: '2026-09-03',
      usageCount: 0,
      author: 'Administrator',
      markings: [
        {
          id: `tag-${Date.now()}-1`,
          tagKey: '{{nama}}',
          label: 'Nama Siswa',
          sampleValue: 'NAMA LENGKAP SISWA',
          x: 50,
          y: 45,
          fontSize: 20,
          fontFamily: 'Helvetica',
          textAlign: 'center',
          fontWeight: 'bold',
          fontStyle: 'normal',
          color: '#0f172a',
        },
      ],
    };
    setEditingTemplate(newTpl);
    setShowMarkingModal(true);
  };

  const handleEditTemplate = (tpl: MasterDocumentTemplate) => {
    setEditingTemplate(tpl);
    setShowMarkingModal(true);
  };

  const handleSaveTemplate = (updated: MasterDocumentTemplate) => {
    setMasterTemplates((prev) => {
      const exists = prev.some((t) => t.id === updated.id);
      if (exists) {
        return prev.map((t) => (t.id === updated.id ? updated : t));
      }
      return [updated, ...prev];
    });
  };

  const handleDeleteTemplate = (id: string) => {
    setDeletingTemplateId(id);
  };

  const confirmDeleteTemplate = () => {
    if (!deletingTemplateId) return;
    setMasterTemplates((prev) => prev.filter((t) => t.id !== deletingTemplateId));
    toast.success('Master Dokumen berhasil dihapus.');
    setDeletingTemplateId(null);
  };

  const handleUseTemplate = (tpl: MasterDocumentTemplate) => {
    setExportingTemplate(tpl);
    setShowExportDrawer(true);
  };

  return (
    <div className="w-full h-full flex overflow-hidden">
      {/* LEFT PANEL: macOS Finder Style Sidebar */}
      <FolderTreeSidebar
        folders={folders}
        activeFolderId={activeFolderId}
        onSelectFolder={handleSelectFolder}
        isMasterTemplateActive={activeView === 'master-templates'}
        onSelectMasterTemplates={handleSelectMasterTemplates}
      />

      {/* RIGHT PANEL: Dynamic Main Workspace */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-white">
        {activeView === 'files' ? (
          /* ================= MODE A: FILE EXPLORER ================= */
          <>
            <FileExplorerToolbar
              currentFolder={currentFolderNode}
              specialView={activeFolderId === 'trash' ? activeFolderId : null}
              searchQuery={fileSearchQuery}
              onSearchChange={setFileSearchQuery}
              viewMode={fileViewMode}
              onViewModeChange={setFileViewMode}
              canGoBack={canGoBack}
              canGoForward={canGoForward}
              onGoBack={handleGoBack}
              onGoForward={handleGoForward}
            />

            <div className="flex-1 overflow-hidden bg-slate-50/50">
              {fileViewMode === 'grid' ? (
                <FileGridView
                  files={currentFiles}
                  subFolders={currentSubFolders}
                  onFolderClick={handleSelectFolder}
                  onPreviewFile={(f) => setPreviewingFile(f)}
                  onDownloadFile={handleDownloadFile}
                  onDeleteFile={handleDeleteFile}
                />
              ) : (
                <FileListView
                  files={currentFiles}
                  onPreviewFile={(f) => setPreviewingFile(f)}
                  onDownloadFile={handleDownloadFile}
                  onDeleteFile={handleDeleteFile}
                />
              )}
            </div>
          </>
        ) : (
          /* ================= MODE B: MASTER DOKUMEN ================= */
          <>
            {/* Top Toolbar for Master Documents: Exactly height h-14 to match sidebar */}
            <header className="h-14 px-4 border-b border-slate-200/90 bg-white/90 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
              {/* Finder Navigation: Back & Next buttons + Master Dokumen Title (without icon) */}
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex items-center gap-1 shrink-0 mr-1">
                  <button
                    type="button"
                    onClick={handleGoBack}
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
                    onClick={handleGoForward}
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

                <span className="truncate text-slate-800 font-bold text-sm tracking-tight">
                  Master Dokumen
                </span>
              </div>

              {/* Actions & Filters */}
              <div className="flex items-center gap-2.5">
                {/* Search */}
                <div className="relative w-48 sm:w-56">
                  <MagnifyingGlassIcon
                    size={14}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Cari master template..."
                    value={templateSearchQuery}
                    onChange={(e) => setTemplateSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-100 text-xs border border-transparent focus:border-primary/40 rounded-lg outline-hidden text-slate-700"
                  />
                </div>

                {/* Category Filter */}
                <div className="hidden md:flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs font-semibold text-slate-600">
                  {['Semua', 'Kelulusan', 'Piagam', 'Surat Resmi'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setTemplateCategoryFilter(cat)}
                      className={cn(
                        'px-2.5 py-1 rounded-md transition-colors',
                        templateCategoryFilter === cat
                          ? 'bg-white text-primary shadow-xs font-bold'
                          : 'hover:text-slate-900'
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Create New Master Template */}
                <button
                  onClick={handleCreateNewTemplate}
                  className="btn text-xs py-1.5 px-3.5 flex items-center gap-1.5 shadow-xs"
                >
                  <PlusIcon size={15} weight="bold" />
                  <span>Tambah Master</span>
                </button>
              </div>
            </header>

            {/* Master Template Grid Area */}
            <div className="flex-1 overflow-hidden bg-slate-50/50">
              <MasterTemplateGrid
                templates={filteredTemplates}
                onUseTemplate={handleUseTemplate}
                onEditTemplate={handleEditTemplate}
                onDeleteTemplate={handleDeleteTemplate}
                onCreateNewClick={handleCreateNewTemplate}
              />
            </div>
          </>
        )}
      </main>

      {/* MODALS & DRAWERS */}
      <FilePreviewModal
        show={Boolean(previewingFile)}
        onClose={() => setPreviewingFile(null)}
        file={previewingFile}
        onDownload={handleDownloadFile}
      />

      <VisualMarkingEditorModal
        show={showMarkingModal}
        onClose={() => {
          setShowMarkingModal(false);
          setEditingTemplate(null);
        }}
        template={editingTemplate}
        onSaveTemplate={handleSaveTemplate}
      />

      <DocumentExportDrawer
        show={showExportDrawer}
        onClose={() => {
          setShowExportDrawer(false);
          setExportingTemplate(null);
        }}
        template={exportingTemplate}
      />

      {/* Delete File Confirm */}
      <Confirm
        show={Boolean(deletingFileId)}
        toHide={() => setDeletingFileId(null)}
        question="Apakah Anda yakin ingin menghapus berkas ini dari direktori?"
        onApproved={confirmDeleteFile}
      />

      {/* Delete Master Template Confirm */}
      <Confirm
        show={Boolean(deletingTemplateId)}
        toHide={() => setDeletingTemplateId(null)}
        question="Apakah Anda yakin ingin menghapus konfigurasi Master Dokumen ini?"
        onApproved={confirmDeleteTemplate}
      />
    </div>
  );
}
