'use client';

import {
  FilePdfIcon,
  FileDocIcon,
  FileXlsIcon,
  FileIcon,
  DownloadSimpleIcon,
  EyeIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { FileItem } from '../_components/types';

interface FileListViewProps {
  files: FileItem[];
  onPreviewFile: (file: FileItem) => void;
  onDownloadFile: (file: FileItem) => void;
  onDeleteFile?: (fileId: string) => void;
}

export default function FileListView({
  files,
  onPreviewFile,
  onDownloadFile,
  onDeleteFile,
}: FileListViewProps) {
  const renderFileIcon = (ext: string) => {
    switch (ext) {
      case 'pdf':
        return <FilePdfIcon size={20} weight="duotone" className="text-rose-500 shrink-0" />;
      case 'docx':
        return <FileDocIcon size={20} weight="duotone" className="text-blue-500 shrink-0" />;
      case 'xlsx':
        return <FileXlsIcon size={20} weight="duotone" className="text-emerald-500 shrink-0" />;
      default:
        return <FileIcon size={20} weight="duotone" className="text-slate-400 shrink-0" />;
    }
  };

  return (
    <div className="p-4 h-full overflow-y-auto">
      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
              <th className="py-2.5 px-3">Nama Berkas</th>
              <th className="py-2.5 px-3">Ukuran</th>
              <th className="py-2.5 px-3 hidden sm:table-cell">Waktu Diperbarui</th>
              <th className="py-2.5 px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {files.map((file) => (
              <tr
                key={file.id}
                className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                onClick={() => onPreviewFile(file)}
              >
                {/* Name */}
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2 max-w-md">
                    {renderFileIcon(file.extension)}
                    <span className="font-semibold text-slate-800 truncate group-hover:text-primary transition-colors">
                      {file.name}
                    </span>
                  </div>
                </td>

                {/* Size */}
                <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                  {file.sizeFormatted}
                </td>

                {/* Updated At */}
                <td className="py-2.5 px-3 text-slate-400 text-[11px] hidden sm:table-cell">
                  {file.updatedAt}
                </td>

                {/* Actions */}
                <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onPreviewFile(file)}
                      title="Pratinjau"
                      className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-primary transition-colors"
                    >
                      <EyeIcon size={14} weight="bold" />
                    </button>
                    <button
                      onClick={() => onDownloadFile(file)}
                      title="Unduh"
                      className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-emerald-600 transition-colors"
                    >
                      <DownloadSimpleIcon size={14} weight="bold" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
