'use client';

import { useState } from 'react';
import { FolderSimplePlusIcon, PaletteIcon } from '@phosphor-icons/react';
import Modal from '@/externals/components/popups/Modal';
import { FolderNode } from '../_components/types';

interface NewFolderModalProps {
  show: boolean;
  onClose: () => void;
  currentFolderId: string | null;
  onCreateFolder: (newFolder: FolderNode) => void;
}

export default function NewFolderModal({
  show,
  onClose,
  currentFolderId,
  onCreateFolder,
}: NewFolderModalProps) {
  const [folderName, setFolderName] = useState('');
  const [color, setColor] = useState('#0284c7');

  const presetColors = [
    '#0284c7', // Sky
    '#4f46e5', // Indigo
    '#059669', // Emerald
    '#d97706', // Amber
    '#e11d48', // Rose
    '#7c3aed', // Violet
    '#0891b2', // Cyan
  ];

  if (!show) return null;

  const handleCreate = () => {
    if (!folderName.trim()) return;

    const newFolder: FolderNode = {
      id: `f-${Date.now()}`,
      name: folderName.trim(),
      parentId: currentFolderId || 'f-root',
      color,
      itemCount: 0,
      sizeFormatted: '0 KB',
      updatedAt: '2026-09-03',
    };

    onCreateFolder(newFolder);
    setFolderName('');
    onClose();
  };

  return (
    <Modal
      show={show}
      toHide={onClose}
      className="max-w-md"
      title={
        <div className="flex items-center gap-2">
          <FolderSimplePlusIcon className="text-primary text-xl" />
          <span className="text-sm font-bold text-slate-800">Buat Folder Baru</span>
        </div>
      }
    >
      <div className="p-4 space-y-4">
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Nama Folder
          </label>
          <input
            type="text"
            placeholder="Contoh: Modul Ajar 2026"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg outline-hidden focus:border-primary transition-all bg-white"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-2 flex items-center gap-1.5">
            <PaletteIcon size={14} />
            <span>Warna Aksen Folder</span>
          </label>
          <div className="flex items-center gap-2">
            {presetColors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`w-6 h-6 rounded-full transition-transform ${
                  color === c ? 'scale-125 ring-2 ring-offset-2 ring-primary' : 'hover:scale-110'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="btn-flat text-xs py-1.5 px-3.5"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={!folderName.trim()}
            className="btn text-xs py-1.5 px-4"
          >
            Simpan Folder
          </button>
        </div>
      </div>
    </Modal>
  );
}
