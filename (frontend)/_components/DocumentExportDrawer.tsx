'use client';

import { useState, useMemo } from 'react';
import {
  DownloadSimpleIcon,
  XIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  FilePdfIcon,
  FileZipIcon,
  EyeIcon,
  UserIcon,
  SparkleIcon,
  CertificateIcon,
  ArrowRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MasterDocumentTemplate, StudentDataSource } from './types';
import { sampleStudents } from './documentMockData';
import { toast } from 'react-toastify';

interface DocumentExportDrawerProps {
  show: boolean;
  onClose: () => void;
  template: MasterDocumentTemplate | null;
}

export default function DocumentExportDrawer({
  show,
  onClose,
  template,
}: DocumentExportDrawerProps) {
  if (!show || !template) return null;

  // Filter states
  const [selectedClass, setSelectedClass] = useState<string>('Semua');
  const [selectedMajor, setSelectedMajor] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([1, 2, 3]);
  const [previewStudentId, setPreviewStudentId] = useState<number>(1);
  const [exportFormat, setExportFormat] = useState<'merged_pdf' | 'zip_pdf'>('merged_pdf');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);

  // Filter students
  const filteredStudents = useMemo(() => {
    return sampleStudents.filter((student) => {
      if (selectedClass !== 'Semua' && student.kelas !== selectedClass) return false;
      if (selectedMajor !== 'Semua' && student.jurusan !== selectedMajor) return false;
      if (
        searchQuery &&
        !student.nama.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !student.nisn.includes(searchQuery)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedClass, selectedMajor, searchQuery]);

  // Handle select all in filtered list
  const handleToggleSelectAll = () => {
    const filteredIds = filteredStudents.map((s) => s.id);
    const allSelected = filteredIds.every((id) => selectedStudentIds.includes(id));
    if (allSelected) {
      setSelectedStudentIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const handleToggleStudent = (id: number) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setPreviewStudentId(id);
  };

  // Currently previewed student object
  const previewStudent =
    sampleStudents.find((s) => s.id === previewStudentId) || sampleStudents[0];

  // Helper to resolve tag value from student
  const getInjectedValue = (tagKey: string, fallback: string) => {
    if (!previewStudent) return fallback;
    switch (tagKey) {
      case '{{nama}}':
        return previewStudent.nama.toUpperCase();
      case '{{nisn}}':
        return `NISN: ${previewStudent.nisn}`;
      case '{{kelas}}':
        return previewStudent.kelas;
      case '{{jurusan}}':
        return previewStudent.jurusan;
      case '{{predikat}}':
        return previewStudent.predikat;
      case '{{nomor_surat}}':
        return previewStudent.nomorSurat;
      case '{{tanggal}}':
        return previewStudent.tanggal;
      case '{{tempat_lahir}}':
        return previewStudent.tempatLahir;
      case '{{tanggal_lahir}}':
        return previewStudent.tanggalLahir;
      default:
        return fallback;
    }
  };

  // Generate & Download Action
  const handleGenerate = () => {
    if (selectedStudentIds.length === 0) {
      toast.warning('Pilih minimal satu data siswa untuk diekspor.');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(15);

    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          setTimeout(() => {
            setIsGenerating(false);
            setGenerationProgress(0);

            // Generate synthetic file download for real browser trigger
            const blobContent = `SIPAS DOKUMEN EXPORT BATCH\nMaster Template: ${template.title}\nTotal Entitas: ${selectedStudentIds.length} Siswa\nFormat: ${exportFormat}\nGenerated At: ${new Date().toISOString()}`;
            const blob = new Blob([blobContent], {
              type: exportFormat === 'merged_pdf' ? 'application/pdf' : 'application/zip',
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download =
              exportFormat === 'merged_pdf'
                ? `Export_${template.title.replace(/\s+/g, '_')}_${Date.now()}.pdf`
                : `Arsip_Zip_${template.title.replace(/\s+/g, '_')}_${Date.now()}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            toast.success(
              `Berhasil membuat dan mengunduh ${selectedStudentIds.length} dokumen!`
            );
            onClose();
          }, 400);
          return 100;
        }
        return prev + 25;
      });
    }, 180);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Top Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shadow-xs">
              <CertificateIcon size={20} weight="fill" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-800">{template.title}</h3>
                <span className="text-[10px] bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">
                  {template.paperSize} {template.orientation}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Pilih filter data sumber & periksa live preview injeksi dokumen sebelum mengunduh.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <XIcon size={18} weight="bold" />
          </button>
        </div>

        {/* Center: Split Workspace (Left: Filter & Selection, Right: Live Injected PDF Preview) */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Column: Filter & Student List */}
          <div className="w-full md:w-80 border-r border-slate-200 flex flex-col bg-slate-50/60 overflow-hidden shrink-0">
            {/* Filter Controls */}
            <div className="p-3 border-b border-slate-200 space-y-2 bg-white">
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                <FunnelIcon size={13} />
                <span>Filter Sumber Data</span>
              </div>

              {/* Filter Class */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-500 font-semibold block mb-0.5">
                    Rombel / Kelas
                  </label>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full text-xs px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-md outline-hidden focus:border-primary"
                  >
                    <option value="Semua">Semua Kelas</option>
                    <option value="X RPL 1">X RPL 1</option>
                    <option value="X RPL 2">X RPL 2</option>
                    <option value="X TKJ 1">X TKJ 1</option>
                    <option value="XI RPL 1">XI RPL 1</option>
                    <option value="XI TKJ 2">XI TKJ 2</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-semibold block mb-0.5">
                    Jurusan
                  </label>
                  <select
                    value={selectedMajor}
                    onChange={(e) => setSelectedMajor(e.target.value)}
                    className="w-full text-xs px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-md outline-hidden focus:border-primary"
                  >
                    <option value="Semua">Semua</option>
                    <option value="Rekayasa Perangkat Lunak">RPL</option>
                    <option value="Teknik Komputer & Jaringan">TKJ</option>
                  </select>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <MagnifyingGlassIcon
                  size={13}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Cari nama siswa / NISN..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-7 pr-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-md outline-hidden focus:border-primary"
                />
              </div>
            </div>

            {/* List Header / Select All */}
            <div className="px-3 py-2 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between text-[11px] font-semibold text-slate-600">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={
                    filteredStudents.length > 0 &&
                    filteredStudents.every((s) => selectedStudentIds.includes(s.id))
                  }
                  onChange={handleToggleSelectAll}
                  className="rounded text-primary focus:ring-0 cursor-pointer"
                />
                <span>Pilih Semua ({filteredStudents.length})</span>
              </label>

              <span className="text-primary font-bold">
                {selectedStudentIds.length} Terpilih
              </span>
            </div>

            {/* Student Records List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {filteredStudents.map((student) => {
                const isChecked = selectedStudentIds.includes(student.id);
                const isPreviewing = previewStudentId === student.id;

                return (
                  <div
                    key={student.id}
                    onClick={() => setPreviewStudentId(student.id)}
                    className={cn(
                      'p-2.5 flex items-start gap-2.5 cursor-pointer transition-colors text-xs',
                      isPreviewing
                        ? 'bg-amber-50/80 border-l-3 border-amber-500'
                        : 'hover:bg-slate-100/80 bg-white'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleStudent(student.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-0.5 rounded text-primary focus:ring-0 cursor-pointer"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-800 truncate">
                          {student.nama}
                        </span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-mono shrink-0">
                          {student.kelas}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 flex items-center justify-between">
                        <span>NISN: {student.nisn}</span>
                        <span className="text-amber-700 font-medium truncate max-w-[120px]">
                          {student.predikat}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Live Injected PDF Preview */}
          <div className="flex-1 bg-slate-800 p-4 sm:p-6 flex flex-col items-center justify-center overflow-hidden relative select-none">
            {/* Top Indicator */}
            <div className="w-full max-w-xl flex items-center justify-between text-slate-300 text-xs mb-3 px-1">
              <div className="flex items-center gap-1.5">
                <SparkleIcon size={14} className="text-amber-400" weight="fill" />
                <span className="font-semibold text-[11px]">
                  Live Injeksi Data: <strong className="text-white">{previewStudent?.nama}</strong>
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                {previewStudent?.kelas} • {previewStudent?.nisn}
              </span>
            </div>

            {/* Injected PDF Canvas Preview */}
            <div
              className={cn(
                'relative bg-white shadow-2xl rounded-sm border border-slate-400/30 overflow-hidden flex flex-col justify-between transition-all duration-300',
                template.orientation === 'landscape'
                  ? 'w-full max-w-xl aspect-[1.414/1]'
                  : 'h-full max-h-[440px] aspect-[1/1.414]'
              )}
              style={{
                backgroundImage:
                  'radial-gradient(circle, #f8fafc 1px, transparent 1px), linear-gradient(to right, #fcfcfc, #ffffff, #fcfcfc)',
                backgroundSize: '18px 18px',
              }}
            >
              {/* Ornaments */}
              <div className="absolute inset-2 sm:inset-3 border-2 border-amber-600/40 rounded pointer-events-none" />
              <div className="absolute inset-3 sm:inset-4 border border-dashed border-amber-600/30 rounded pointer-events-none" />

              {/* Header */}
              <div className="text-center pt-5 sm:pt-6 pointer-events-none select-none opacity-50">
                <div className="text-[9px] sm:text-[11px] font-black uppercase tracking-widest text-slate-800">
                  PEMERINTAH PROVINSI • DINAS PENDIDIKAN
                </div>
                <div className="text-[10px] sm:text-xs font-black tracking-wider text-amber-800 mt-0.5">
                  SMK TEKNOLOGI INFORMASI NUSANTARA
                </div>
                <div className="w-16 h-0.5 bg-amber-700/60 mx-auto mt-1" />
              </div>

              {/* Injected Markings */}
              {template.markings.map((tag) => {
                const injectedVal = getInjectedValue(tag.tagKey, tag.sampleValue);

                return (
                  <div
                    key={tag.id}
                    style={{
                      left: `${tag.x}%`,
                      top: `${tag.y}%`,
                      transform:
                        tag.textAlign === 'center'
                          ? 'translate(-50%, -50%)'
                          : tag.textAlign === 'right'
                          ? 'translate(-100%, -50%)'
                          : 'translate(0, -50%)',
                      fontSize: `${tag.fontSize}px`,
                      fontFamily: tag.fontFamily,
                      textAlign: tag.textAlign,
                      fontWeight: tag.fontWeight,
                      fontStyle: tag.fontStyle,
                      color: tag.color,
                    }}
                    className="absolute px-1 whitespace-nowrap pointer-events-none"
                  >
                    <span>{injectedVal}</span>
                  </div>
                );
              })}

              {/* Footer */}
              <div className="flex justify-between items-end px-8 pb-4 pointer-events-none select-none opacity-50 text-[9px] text-slate-700">
                <div>
                  <div>Mengetahui,</div>
                  <div className="font-bold mt-4">Kepala Sekolah</div>
                </div>
                <div className="text-right">
                  <div>Ditetapkan di Jakarta,</div>
                  <div className="font-bold mt-4">Waka Kurikulum</div>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-400 mt-2 text-center">
              Pratinjau akurat hasil cetak data siswa terpilih pada blanko master.
            </div>
          </div>
        </div>

        {/* Bottom Bar: Output Format Options & Action Button */}
        <div className="p-4 border-t border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Output Format Picker */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Format Output:</span>
            <button
              type="button"
              onClick={() => setExportFormat('merged_pdf')}
              className={cn(
                'px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition-all',
                exportFormat === 'merged_pdf'
                  ? 'bg-primary/10 border-primary text-primary font-bold'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              )}
            >
              <FilePdfIcon size={16} weight="duotone" className="text-rose-500" />
              <span>Single PDF Gabungan</span>
            </button>

            <button
              type="button"
              onClick={() => setExportFormat('zip_pdf')}
              className={cn(
                'px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition-all',
                exportFormat === 'zip_pdf'
                  ? 'bg-primary/10 border-primary text-primary font-bold'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              )}
            >
              <FileZipIcon size={16} weight="duotone" className="text-amber-500" />
              <span>Arsip ZIP (Per Siswa)</span>
            </button>
          </div>

          {/* Action Generate */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="btn-flat text-xs py-2 px-4"
            >
              Batal
            </button>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating || selectedStudentIds.length === 0}
              className="btn text-xs py-2 px-5 flex items-center gap-2 shadow-sm font-semibold"
            >
              {isGenerating ? (
                <span>Memproses Dokumen ({generationProgress}%)...</span>
              ) : (
                <>
                  <DownloadSimpleIcon size={16} weight="bold" />
                  <span>
                    Generate & Unduh ({selectedStudentIds.length} Dokumen)
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
