'use client';

import {
  FilePdfIcon,
  FileDocIcon,
  FileXlsIcon,
  FileIcon,
  DownloadSimpleIcon,
  EyeIcon,
  FolderOpenIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { FileItem, FolderNode } from '../_components/types';

interface FileGridViewProps {
  files: FileItem[];
  subFolders: FolderNode[];
  onFolderClick: (folderId: string) => void;
  onPreviewFile: (file: FileItem) => void;
  onDownloadFile: (file: FileItem) => void;
  onDeleteFile?: (fileId: string) => void;
}

export default function FileGridView({
  files,
  subFolders,
  onFolderClick,
  onPreviewFile,
  onDownloadFile,
}: FileGridViewProps) {
  const renderFileIcon = (ext: string) => {
    switch (ext) {
      case 'pdf':
        return <FilePdfIcon size={32} weight="duotone" className="text-rose-500" />;
      case 'docx':
        return <FileDocIcon size={32} weight="duotone" className="text-blue-500" />;
      case 'xlsx':
        return <FileXlsIcon size={32} weight="duotone" className="text-emerald-500" />;
      default:
        return <FileIcon size={32} weight="duotone" className="text-slate-400" />;
    }
  };

  const hasContent = subFolders.length > 0 || files.length > 0;

  if (!hasContent) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3 border border-slate-200">
          <FolderOpenIcon size={32} weight="duotone" />
        </div>
        <h4 className="text-sm font-bold text-slate-700">Folder Masih Kosong</h4>
        <p className="text-xs text-slate-400 max-w-sm mt-1">
          Belum ada berkas dalam direktori ini. Berkas akan terisi secara otomatis dari modul Flourish terkait.
        </p>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-6 overflow-y-auto h-full">
      {/* Sub-folders Section */}
      {subFolders.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
            Sub Direktori ({subFolders.length})
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {subFolders.map((sub) => (
              <div
                key={sub.id}
                onClick={() => onFolderClick(sub.id)}
                className="group p-3 rounded-xl bg-white border border-slate-200/90 hover:border-primary/50 hover:shadow-sm cursor-pointer transition-all duration-150 flex items-center gap-3"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                  style={{ backgroundColor: `${sub.color || '#0284c7'}15` }}
                >
                  <FolderOpenIcon
                    size={22}
                    weight="fill"
                    style={{ color: sub.color || '#0284c7' }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-xs font-bold text-slate-800 truncate group-hover:text-primary transition-colors">
                    {sub.name}
                  </h5>
                  <span className="text-[10px] text-slate-400">
                    {sub.itemCount} berkas • {sub.sizeFormatted}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Files Section */}
      {files.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
            Berkas Dokumen ({files.length})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
            {files.map((file) => (
              <div
                key={file.id}
                className="group relative bg-white border border-slate-200/90 rounded-xl p-3.5 hover:shadow-md hover:border-slate-300 transition-all duration-150 flex flex-col justify-between min-h-[145px]"
              >
                {/* Top: Icon (left) + Extension Badge (right) */}
                <div className="flex items-start justify-between mb-2">
                  <div
                    onClick={() => onPreviewFile(file)}
                    className="cursor-pointer p-2 rounded-lg bg-slate-50 group-hover:bg-slate-100 transition-colors"
                  >
                    {renderFileIcon(file.extension)}
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                    {file.extension}
                  </span>
                </div>

                {/* Middle: File Name */}
                <div className="cursor-pointer flex-1 mb-2.5" onClick={() => onPreviewFile(file)}>
                  <h5
                    className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-primary transition-colors"
                    title={file.name}
                  >
                    {file.name}
                  </h5>
                </div>

                {/* Bottom: File Size (left) + Preview & Download Actions (right, no border) */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                  <span>{file.sizeFormatted}</span>

                  <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPreviewFile(file);
                      }}
                      title="Lihat Pratinjau"
                      className="w-7 h-7 rounded-lg flex items-center justify-center !bg-transparent text-slate-400 hover:text-slate-800 hover:!bg-slate-100 active:!bg-slate-200 cursor-pointer transition-colors"
                    >
                      <EyeIcon size={15} weight="bold" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDownloadFile(file);
                      }}
                      title="Unduh Berkas"
                      className="w-7 h-7 rounded-lg flex items-center justify-center !bg-transparent text-slate-400 hover:text-emerald-600 hover:!bg-slate-100 active:!bg-slate-200 cursor-pointer transition-colors"
                    >
                      <DownloadSimpleIcon size={15} weight="bold" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
