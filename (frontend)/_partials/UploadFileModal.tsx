'use client';

import { useState } from 'react';
import {
  UploadSimpleIcon,
  CloudArrowUpIcon,
  FolderIcon,
  CheckCircleIcon,
  FilePdfIcon,
} from '@phosphor-icons/react';
import Modal from '@/externals/components/popups/Modal';
import { FileItem, FolderNode } from '../_components/types';

interface UploadFileModalProps {
  show: boolean;
  onClose: () => void;
  folders: FolderNode[];
  currentFolderId: string | null;
  onUploadSuccess: (newFile: FileItem) => void;
}

export default function UploadFileModal({
  show,
  onClose,
  folders,
  currentFolderId,
  onUploadSuccess,
}: UploadFileModalProps) {
  const [targetFolder, setTargetFolder] = useState(currentFolderId || 'f-silabus');
  const [fileName, setFileName] = useState('');
  const [tags, setTags] = useState('Kurikulum, Dokumen');
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!show) return null;

  const handleSimulateUpload = () => {
    const finalName = fileName.trim() || `Dokumen_Baru_${Math.floor(Math.random() * 1000)}.pdf`;
    setIsUploading(true);
    setProgress(20);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          setTimeout(() => {
            const ext = (finalName.split('.').pop() || 'pdf') as any;
            const newFile: FileItem = {
              id: `fl-${Date.now()}`,
              name: finalName,
              extension: ext,
              mimeType: 'application/pdf',
              sizeBytes: 1250000,
              sizeFormatted: '1.25 MB',
              folderId: targetFolder,
              category: 'document',
              tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
              uploadedBy: 'Administrator',
              updatedAt: 'Baru saja',
            };
            setIsUploading(false);
            setProgress(0);
            setFileName('');
            onUploadSuccess(newFile);
            onClose();
          }, 400);
          return 100;
        }
        return prev + 25;
      });
    }, 150);
  };

  return (
    <Modal
      show={show}
      toHide={onClose}
      className="max-w-lg"
      title={
        <div className="flex items-center gap-2">
          <UploadSimpleIcon className="text-primary text-xl" />
          <span className="text-sm font-bold text-slate-800">Unggah Berkas Baru</span>
        </div>
      }
    >
      <div className="p-4 space-y-4">
        {/* Drop Zone */}
        <div className="border-2 border-dashed border-slate-200 hover:border-primary/60 rounded-xl p-5 text-center bg-slate-50/60 hover:bg-primary/5 transition-all cursor-pointer">
          <CloudArrowUpIcon size={40} className="mx-auto text-slate-400 mb-2" weight="duotone" />
          <p className="text-xs font-semibold text-slate-700">
            Tarik & lepaskan berkas ke sini, atau{' '}
            <span className="text-primary underline">telusuri file</span>
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            Mendukung PDF, Word (DOCX), Excel (XLSX), PPTX hingga 50 MB
          </p>
        </div>

        {/* Progress bar if uploading */}
        {isUploading && (
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-500 font-semibold">
              <span>Proses Enkripsi & Unggah...</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Form Fields */}
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Nama Berkas (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Silabus_Kurikulum_2026.pdf"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg outline-hidden focus:border-primary transition-all bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Direktori Tujuan
              </label>
              <select
                value={targetFolder}
                onChange={(e) => setTargetFolder(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg outline-hidden focus:border-primary transition-all bg-white"
              >
                <option value="f-silabus">📁 Silabus & Capaian Belajar</option>
                <option value="f-kalender">📁 Kalender Pendidikan</option>
                <option value="f-sertifikat-lomba">📁 Sertifikat Lomba</option>
                <option value="f-kelulusan">📁 Berkas Kelulusan</option>
                <option value="f-administrasi">📁 Administrasi & SK</option>
                <option value="f-arsip-nilai">📁 Arsip Nilai</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Label Tag (Pisahkan koma)
              </label>
              <input
                type="text"
                placeholder="Kurikulum, Master"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg outline-hidden focus:border-primary transition-all bg-white"
              />
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="btn-flat text-xs py-1.5 px-3.5"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSimulateUpload}
            disabled={isUploading}
            className="btn text-xs py-1.5 px-4 flex items-center gap-1.5"
          >
            {isUploading ? (
              <span>Mengunggah ({progress}%)...</span>
            ) : (
              <>
                <CloudArrowUpIcon size={16} weight="bold" />
                <span>Mulai Unggah</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
