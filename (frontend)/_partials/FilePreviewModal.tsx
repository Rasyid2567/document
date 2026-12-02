'use client';

import {
  EyeIcon,
  DownloadSimpleIcon,
  FilePdfIcon,
  FileDocIcon,
  FileXlsIcon,
  FileIcon,
  ClockIcon,
} from '@phosphor-icons/react';
import Modal from '@/externals/components/popups/Modal';
import { FileItem } from '../_components/types';

interface FilePreviewModalProps {
  show: boolean;
  onClose: () => void;
  file: FileItem | null;
  onDownload: (file: FileItem) => void;
}

export default function FilePreviewModal({
  show,
  onClose,
  file,
  onDownload,
}: FilePreviewModalProps) {
  if (!show || !file) return null;

  const renderFileIcon = (ext: string) => {
    switch (ext) {
      case 'pdf':
        return <FilePdfIcon size={24} weight="duotone" className="text-rose-500" />;
      case 'docx':
        return <FileDocIcon size={24} weight="duotone" className="text-blue-500" />;
      case 'xlsx':
        return <FileXlsIcon size={24} weight="duotone" className="text-emerald-500" />;
      default:
        return <FileIcon size={24} weight="duotone" className="text-slate-400" />;
    }
  };

  return (
    <Modal
      show={show}
      toHide={onClose}
      variant="plain"
      className="max-w-4xl"
      title={
        <div className="flex items-center gap-2 min-w-0">
          {renderFileIcon(file.extension)}
          <span className="text-sm font-bold text-slate-800 truncate max-w-md">
            {file.name}
          </span>
        </div>
      }
      rightElement={
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onDownload(file)}
            className="btn text-xs py-1.5 px-3 flex items-center gap-1.5 shadow-xs"
          >
            <DownloadSimpleIcon size={15} weight="bold" />
            <span className="hidden sm:inline">Unduh</span>
            <span>({file.sizeFormatted})</span>
          </button>
        </div>
      }
    >
      <div className="p-4 sm:p-5 space-y-4">
        {/* Document Viewer Frame */}
        <div className="w-full bg-slate-100/80 rounded-xl p-3 sm:p-6 flex flex-col items-center justify-center border border-slate-200/80 max-h-[60vh] overflow-y-auto">
          {/* Simulated Paper Sheet */}
          <div className="w-full max-w-xl bg-white rounded-lg shadow-sm border border-slate-200/90 p-6 sm:p-8 flex flex-col justify-between">
            {/* Header Sekolah */}
            <div className="text-center border-b border-slate-800 pb-2.5">
              <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-slate-800">
                Pemerintah Provinsi • Dinas Pendidikan
              </h3>
              <h2 className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">
                SMK TEKNOLOGI INFORMASI NUSANTARA
              </h2>
              <p className="text-[9px] text-slate-400 mt-0.5">
                Jl. Pendidikan No. 45, Kompleks Pendidikan Terpadu • Telp: (021) 7891234
              </p>
            </div>

            {/* Document Content Simulation */}
            <div className="py-6 text-center space-y-2">
              <h4 className="text-xs sm:text-sm font-bold text-slate-800 underline decoration-slate-400">
                {file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ')}
              </h4>
              <p className="text-[10px] sm:text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Pratinjau digital isi berkas. Dokumen ini telah diverifikasi dan tersimpan secara
                terenkripsi dalam repositori digital sekolah Flourish.
              </p>
            </div>

            {/* Footer Signature */}
            <div className="flex items-end justify-between pt-3 border-t border-slate-200 text-[9px] text-slate-400">
              <div>
                <span>ID Berkas: </span>
                <span className="font-mono text-slate-700">{file.id}</span>
              </div>
              <div className="text-right">
                <div>Tertanda Sah Secara Elektronik</div>
                <div className="font-bold text-slate-800 mt-0.5">Kepala Sekolah / Kurikulum</div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ClockIcon size={13} />
            <span>Terakhir diperbarui: {file.updatedAt}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-flat text-xs py-1.5 px-3.5"
          >
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  );
}
