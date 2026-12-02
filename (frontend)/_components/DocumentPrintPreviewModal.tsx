'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  DownloadSimpleIcon,
  PrinterIcon,
  FilePdfIcon,
  FileZipIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  SparkleIcon,
  ArrowsClockwiseIcon,
  EyeIcon,
  InfoIcon,
  XIcon,
  CornersOutIcon,
  CheckIcon,
  ArrowDownIcon,
} from '@phosphor-icons/react';
import Modal from '@/externals/components/popups/Modal';
import { cn } from '@/externals/utils/fe';
import {
  MasterDocumentTemplate,
  StudentDataSource,
  ClassDataSource,
  TeacherDataSource,
  DocumentExportPayload,
} from './types';
import {
  sampleStudents,
  sampleClasses,
  sampleTeachers,
  defaultStudentGrades,
} from './documentMockData';
import { toast } from 'react-toastify';

export interface DocumentPrintPreviewModalProps {
  show: boolean;
  onClose: () => void;
  template: MasterDocumentTemplate | null;
}

const PAGE_SIZE = 6;

export default function DocumentPrintPreviewModal({
  show,
  onClose,
  template,
}: DocumentPrintPreviewModalProps) {
  const datasetType = template?.datasetType || 'siswa';

  // =========================================================================
  // 1. FILTER STATES (Adaptive by Primary Dataset)
  // =========================================================================
  // Siswa Filters
  const [studentClass, setStudentClass] = useState<string>('Semua');
  const [studentMajor, setStudentMajor] = useState<string>('Semua');

  // Kelas Filters
  const [classLevel, setClassLevel] = useState<string>('Semua');
  const [classMajor, setClassMajor] = useState<string>('Semua');
  const [classBuilding, setClassBuilding] = useState<string>('Semua');

  // Guru Filters
  const [teacherStatus, setTeacherStatus] = useState<string>('Semua');
  const [teacherSubject, setTeacherSubject] = useState<string>('Semua');

  // Search Query
  const [searchQuery, setSearchQuery] = useState<string>('');

  // =========================================================================
  // 2. PAGINATION (MANUAL INFINITE SCROLL)
  // =========================================================================
  const [displayLimit, setDisplayLimit] = useState<number>(PAGE_SIZE);

  // Reset pagination limit when filters or search change
  useEffect(() => {
    setDisplayLimit(PAGE_SIZE);
  }, [
    studentClass,
    studentMajor,
    classLevel,
    classMajor,
    classBuilding,
    teacherStatus,
    teacherSubject,
    searchQuery,
    template?.id,
  ]);

  // =========================================================================
  // 3. FILTERED DATASETS
  // =========================================================================
  const filteredStudents = useMemo(() => {
    if (datasetType !== 'siswa') return [];
    return sampleStudents.filter((student) => {
      if (studentClass !== 'Semua' && student.kelas !== studentClass) return false;
      if (studentMajor !== 'Semua' && student.jurusan !== studentMajor) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = student.nama.toLowerCase().includes(q);
        const matchNisn = student.nisn.includes(q);
        if (!matchName && !matchNisn) return false;
      }
      return true;
    });
  }, [datasetType, studentClass, studentMajor, searchQuery]);

  const filteredClasses = useMemo(() => {
    if (datasetType !== 'kelas') return [];
    return sampleClasses.filter((c) => {
      if (classLevel !== 'Semua' && c.level !== classLevel) return false;
      if (classMajor !== 'Semua' && c.major !== classMajor) return false;
      if (classBuilding !== 'Semua' && !c.building.includes(classBuilding)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = c.name.toLowerCase().includes(q);
        const matchRoom = c.roomName.toLowerCase().includes(q) || c.roomCode.toLowerCase().includes(q);
        const matchTeacher = c.homeroomTeacher.toLowerCase().includes(q);
        if (!matchName && !matchRoom && !matchTeacher) return false;
      }
      return true;
    });
  }, [datasetType, classLevel, classMajor, classBuilding, searchQuery]);

  const filteredTeachers = useMemo(() => {
    if (datasetType !== 'guru') return [];
    return sampleTeachers.filter((t) => {
      if (teacherStatus !== 'Semua' && t.statusKepegawaian !== teacherStatus) return false;
      if (teacherSubject !== 'Semua') {
        if (teacherSubject === 'Produktif RPL' && !t.mapel.toLowerCase().includes('perangkat lunak') && !t.mapel.toLowerCase().includes('web') && !t.mapel.toLowerCase().includes('basis data')) return false;
        if (teacherSubject === 'Produktif TKJ' && !t.mapel.toLowerCase().includes('jaringan') && !t.mapel.toLowerCase().includes('wan') && !t.mapel.toLowerCase().includes('keamanan')) return false;
        if (teacherSubject === 'Umum' && (t.mapel.toLowerCase().includes('jaringan') || t.mapel.toLowerCase().includes('perangkat lunak'))) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = t.nama.toLowerCase().includes(q);
        const matchNip = t.nip.includes(q);
        const matchNuptk = t.nuptk.includes(q);
        const matchMapel = t.mapel.toLowerCase().includes(q);
        if (!matchName && !matchNip && !matchNuptk && !matchMapel) return false;
      }
      return true;
    });
  }, [datasetType, teacherStatus, teacherSubject, searchQuery]);

  // Active current list
  const currentFilteredList = useMemo(() => {
    if (datasetType === 'kelas') return filteredClasses;
    if (datasetType === 'guru') return filteredTeachers;
    return filteredStudents;
  }, [datasetType, filteredStudents, filteredClasses, filteredTeachers]);

  // Paginated records
  const paginatedList = useMemo(() => {
    return currentFilteredList.slice(0, displayLimit);
  }, [currentFilteredList, displayLimit]);

  const totalFilteredCount = currentFilteredList.length;
  const remainingCount = Math.max(0, totalFilteredCount - displayLimit);

  // =========================================================================
  // 4. SELECTION STATE (TRUE SELECT ALL & API ANTICIPATION)
  // =========================================================================
  const [isAll, setIsAll] = useState<boolean>(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2, 3]);

  // Currently previewed item ID
  const [previewId, setPreviewId] = useState<number>(() => {
    return currentFilteredList[0]?.id || 1;
  });

  // Keep preview ID valid
  useEffect(() => {
    if (currentFilteredList.length > 0 && !currentFilteredList.some((item) => item.id === previewId)) {
      setPreviewId(currentFilteredList[0].id);
    }
  }, [currentFilteredList, previewId]);

  // Reset or initialize on template change
  useEffect(() => {
    setIsAll(false);
    setSelectedIds(currentFilteredList.slice(0, 3).map((item) => item.id));
    if (currentFilteredList[0]) {
      setPreviewId(currentFilteredList[0].id);
    }
  }, [template?.id, datasetType]);

  // Total selected count computed accurately
  const totalSelectedCount = useMemo(() => {
    if (isAll) return totalFilteredCount;
    return currentFilteredList.filter((item) => selectedIds.includes(item.id)).length;
  }, [isAll, totalFilteredCount, currentFilteredList, selectedIds]);

  const isSelectAllChecked = totalFilteredCount > 0 && (isAll || totalSelectedCount === totalFilteredCount);
  const isSelectAllIndeterminate = !isAll && totalSelectedCount > 0 && totalSelectedCount < totalFilteredCount;

  // Handler: Toggle Select All (Selects ALL matching records across all pages)
  const handleToggleSelectAll = () => {
    if (isSelectAllChecked) {
      setIsAll(false);
      setSelectedIds([]);
    } else {
      setIsAll(true);
      setSelectedIds(currentFilteredList.map((item) => item.id));
    }
  };

  // Handler: Toggle Individual Item Checkbox
  const handleToggleItem = (id: number) => {
    if (isAll) {
      setIsAll(false);
      setSelectedIds(currentFilteredList.map((item) => item.id).filter((itemId) => itemId !== id));
    } else {
      const isCurrentlySelected = selectedIds.includes(id);
      let nextSelected: number[];
      if (isCurrentlySelected) {
        nextSelected = selectedIds.filter((itemId) => itemId !== id);
      } else {
        nextSelected = [...selectedIds, id];
      }

      const allFilteredSelected =
        totalFilteredCount > 0 && currentFilteredList.every((item) => nextSelected.includes(item.id));

      setIsAll(allFilteredSelected);
      setSelectedIds(nextSelected);
    }
  };

  // Handler: Load More / Tampilkan Selebihnya
  const handleLoadMore = () => {
    setDisplayLimit((prev) => prev + PAGE_SIZE);
  };

  // =========================================================================
  const previewPage = 1;
  const [exportFormat, setExportFormat] = useState<'merged_pdf' | 'zip_pdf'>('merged_pdf');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);

  const previewStudent = useMemo(() => {
    return sampleStudents.find((s) => s.id === previewId) || sampleStudents[0];
  }, [previewId]);

  const previewClass = useMemo(() => {
    return sampleClasses.find((c) => c.id === previewId) || sampleClasses[0];
  }, [previewId]);

  const previewTeacher = useMemo(() => {
    return sampleTeachers.find((t) => t.id === previewId) || sampleTeachers[0];
  }, [previewId]);

  // Helper to resolve tag value dynamically
  const getInjectedValue = (tagKey: string, fallback: string) => {
    if (datasetType === 'kelas') {
      if (!previewClass) return fallback;
      switch (tagKey) {
        case '{{nama_kelas}}':
          return previewClass.name.toUpperCase();
        case '{{kelas_singkat}}':
          return previewClass.shortName;
        case '{{tingkat}}':
          return previewClass.level;
        case '{{jurusan}}':
          return previewClass.major;
        case '{{kode_jurusan}}':
          return previewClass.majorCode;
        case '{{nama_ruangan}}':
          return `${previewClass.roomName} (${previewClass.building})`;
        case '{{kode_ruangan}}':
          return previewClass.roomCode;
        case '{{gedung_lokasi}}':
          return previewClass.building;
        case '{{kapasitas_ruangan}}':
          return `Kapasitas: ${previewClass.capacity}`;
        case '{{jumlah_siswa}}':
          return `Jumlah: ${previewClass.studentCount} Siswa`;
        case '{{wali_kelas}}':
          return `Wali Kelas: ${previewClass.homeroomTeacher}`;
        case '{{nip_wali_kelas}}':
          return `NIP. ${previewClass.homeroomNip}`;
        case '{{kontak_wali_kelas}}':
          return previewClass.homeroomPhone;
        case '{{ketua_kelas}}':
          return previewClass.classLeader;
        case '{{tahun_ajaran}}':
          return `Tahun Ajaran ${previewClass.academicYear}`;
        case '{{semester}}':
          return previewClass.semester;
        case '{{nama_sekolah}}':
          return 'SMK TEKNOLOGI INFORMASI NUSANTARA';
        case '{{npsn}}':
          return 'NPSN: 20108492';
        case '{{alamat_sekolah}}':
          return 'Jl. Pendidikan Terpadu No. 45, Bandung';
        case '{{kepala_sekolah}}':
          return 'Drs. H. Ahmad Sudrajat, M.Pd';
        case '{{nip_kepsek}}':
          return 'NIP. 19740512 199903 1 004';
        case '{{nomor_surat}}':
          return 'No: 421.5/SK-KELAS/2026';
        case '{{tanggal}}':
          return 'Bandung, 15 Juli 2026';
        default:
          return fallback;
      }
    }

    if (datasetType === 'guru') {
      if (!previewTeacher) return fallback;
      switch (tagKey) {
        case '{{nama_guru}}':
        case '{{nama}}':
          return previewTeacher.nama.toUpperCase();
        case '{{nip_guru}}':
        case '{{nip}}':
          return `NIP. ${previewTeacher.nip}`;
        case '{{nuptk_guru}}':
        case '{{nuptk}}':
          return `NUPTK: ${previewTeacher.nuptk}`;
        case '{{jabatan_guru}}':
        case '{{jabatan}}':
          return previewTeacher.jabatan;
        case '{{mata_pelajaran}}':
          return previewTeacher.mapel;
        case '{{pangkat_golongan}}':
          return previewTeacher.pangkat;
        case '{{pendidikan_terakhir}}':
          return previewTeacher.pendidikan;
        case '{{status_kepegawaian}}':
          return previewTeacher.statusKepegawaian;
        case '{{nomor_sk}}':
        case '{{nomor_surat}}':
          return previewTeacher.nomorSk;
        case '{{tanggal_sk}}':
        case '{{tanggal}}':
          return previewTeacher.tanggalSk;
        case '{{kontak_guru}}':
          return previewTeacher.kontak;
        case '{{email_guru}}':
          return previewTeacher.email;
        case '{{nama_sekolah}}':
          return 'SMK TEKNOLOGI INFORMASI NUSANTARA';
        case '{{kepala_sekolah}}':
          return 'Drs. H. Ahmad Sudrajat, M.Pd';
        default:
          return fallback;
      }
    }

    // Default: Siswa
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
      case '{{nama_sekolah}}':
        return 'SMK TEKNOLOGI INFORMASI NUSANTARA';
      case '{{kepala_sekolah}}':
        return 'Drs. H. Ahmad Sudrajat, M.Pd';
      default:
        return fallback;
    }
  };

  // =========================================================================
  // 6. ACTION: GENERATE / DOWNLOAD / PRINT
  // =========================================================================
  const handleGenerateOrPrint = (action: 'download' | 'print') => {
    if (!template) return;

    if (totalSelectedCount === 0) {
      toast.warning(`Pilih minimal satu data ${datasetType} untuk diproses.`);
      return;
    }

    const payload: DocumentExportPayload = {
      template_id: template.id,
      dataset_type: datasetType,
      is_all: isAll,
      item_ids: isAll ? [] : currentFilteredList.filter((item) => selectedIds.includes(item.id)).map((i) => i.id),
      format: action === 'print' ? 'print' : exportFormat,
      filter_params: {
        dataset: datasetType,
        searchQuery: searchQuery || undefined,
        ...(datasetType === 'siswa' && { kelas: studentClass, jurusan: studentMajor }),
        ...(datasetType === 'kelas' && { tingkat: classLevel, jurusan: classMajor, gedung: classBuilding }),
        ...(datasetType === 'guru' && { status: teacherStatus, mapel: teacherSubject }),
      },
      total_selected: totalSelectedCount,
    };

    console.info('Flourish Document Export Payload (Ready for API):', payload);

    if (action === 'print') {
      window.print();
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(20);

    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          setTimeout(() => {
            setIsGenerating(false);
            setGenerationProgress(0);

            const blobContent = [
              'FLOURISH DOKUMEN BATCH EXPORT',
              `Template: ${template.title}`,
              `Sumber Data Utama: ${datasetType.toUpperCase()}`,
              `Mode Seleksi: ${isAll ? 'SEMUA DATA HASIL FILTER (is_all: true)' : 'SPESIFIK (is_all: false)'}`,
              `Total Dokumen: ${totalSelectedCount}`,
              `Format Output: ${exportFormat}`,
              `Waktu Dibuat: ${new Date().toLocaleString('id-ID')}`,
              '---------------------------------------',
              `Payload Parameter: ${JSON.stringify(payload, null, 2)}`,
            ].join('\n');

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
              `Berhasil membuat dan mengunduh ${totalSelectedCount} dokumen (${isAll ? 'Semua Hasil Filter' : 'Terpilih'})!`
            );
            onClose();
          }, 350);
          return 100;
        }
        return prev + 25;
      });
    }, 160);
  };

  if (!show || !template) return null;

  return (
    <Modal
      show={show}
      toHide={onClose}
      variant="plain"
      className="document-print-modal max-w-6xl w-full p-0 overflow-hidden !rounded-xl sm:!rounded-xl shadow-2xl border border-slate-200/90 [&]:!my-3 [&]:!h-[calc(100vh-1.5rem)]"
      noHeader={true}
      forceModal={true}
    >
      <style>{`
        .document-print-modal {
          margin-top: 0.75rem !important;
          margin-bottom: 0.75rem !important;
          height: calc(100vh - 1.5rem) !important;
          border-radius: 0.75rem !important;
        }
      `}</style>
      <div className="flex flex-col h-[calc(100vh-1.5rem)] bg-white text-slate-800">
        {/* =========================================================================
            HEADER BAR: Modern Clean Topbar
           ========================================================================= */}
        {/* =========================================================================
            HEADER BAR: Modern Clean Topbar (No icon, No subtitle, Only paper size badge)
           ========================================================================= */}
        <header className="px-6 py-3.5 border-b border-slate-200/80 bg-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate tracking-tight">
              {template.title}
            </h2>
            <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200/70 shrink-0">
              {template.paperSize} • {template.orientation}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Tutup Modal"
            >
              <XIcon size={18} weight="bold" />
            </button>
          </div>
        </header>

        {/* =========================================================================
            MAIN SPLIT WORKSPACE: 2-Kolom Klasik yang Dipercantik
           ========================================================================= */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* -----------------------------------------------------------------------
              LEFT COLUMN: Filter & Data Selection (~380px)
             ----------------------------------------------------------------------- */}
          <div className="w-full md:w-[390px] border-r border-slate-200 flex flex-col bg-slate-50/60 overflow-hidden shrink-0">
            {/* Filter Section: Roomy & Clean Controls */}
            <div className="p-4 bg-white border-b border-slate-200/90 space-y-3 shrink-0">
              {(searchQuery ||
                studentClass !== 'Semua' ||
                studentMajor !== 'Semua' ||
                classLevel !== 'Semua' ||
                classMajor !== 'Semua' ||
                teacherStatus !== 'Semua') && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setStudentClass('Semua');
                      setStudentMajor('Semua');
                      setClassLevel('Semua');
                      setClassMajor('Semua');
                      setClassBuilding('Semua');
                      setTeacherStatus('Semua');
                      setTeacherSubject('Semua');
                      setSearchQuery('');
                    }}
                    className="text-[11px] text-primary hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowsClockwiseIcon size={12} />
                    <span>Reset Filter</span>
                  </button>
                </div>
              )}

              {/* Adaptive Selects with Clean Borders */}
              {datasetType === 'siswa' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      Rombel / Kelas
                    </label>
                    <select
                      value={studentClass}
                      onChange={(e) => setStudentClass(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer font-medium text-slate-700"
                    >
                      <option value="Semua">Semua Kelas</option>
                      <option value="X RPL 1">X RPL 1</option>
                      <option value="X RPL 2">X RPL 2</option>
                      <option value="X TKJ 1">X TKJ 1</option>
                      <option value="X TKJ 2">X TKJ 2</option>
                      <option value="XI RPL 1">XI RPL 1</option>
                      <option value="XI RPL 2">XI RPL 2</option>
                      <option value="XI TKJ 1">XI TKJ 1</option>
                      <option value="XI TKJ 2">XI TKJ 2</option>
                      <option value="XII RPL 1">XII RPL 1</option>
                      <option value="XII RPL 2">XII RPL 2</option>
                      <option value="XII TKJ 1">XII TKJ 1</option>
                      <option value="XII TKJ 2">XII TKJ 2</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      Jurusan
                    </label>
                    <select
                      value={studentMajor}
                      onChange={(e) => setStudentMajor(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer font-medium text-slate-700"
                    >
                      <option value="Semua">Semua Jurusan</option>
                      <option value="Rekayasa Perangkat Lunak">RPL</option>
                      <option value="Teknik Komputer & Jaringan">TKJ</option>
                    </select>
                  </div>
                </div>
              )}

              {datasetType === 'kelas' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      Tingkat
                    </label>
                    <select
                      value={classLevel}
                      onChange={(e) => setClassLevel(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer font-medium text-slate-700"
                    >
                      <option value="Semua">Semua Tingkat</option>
                      <option value="Tingkat X">Tingkat X</option>
                      <option value="Tingkat XI">Tingkat XI</option>
                      <option value="Tingkat XII">Tingkat XII</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      Jurusan
                    </label>
                    <select
                      value={classMajor}
                      onChange={(e) => setClassMajor(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer font-medium text-slate-700"
                    >
                      <option value="Semua">Semua Jurusan</option>
                      <option value="Rekayasa Perangkat Lunak">RPL</option>
                      <option value="Teknik Komputer & Jaringan">TKJ</option>
                    </select>
                  </div>
                </div>
              )}

              {datasetType === 'guru' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      Status Kepegawaian
                    </label>
                    <select
                      value={teacherStatus}
                      onChange={(e) => setTeacherStatus(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer font-medium text-slate-700"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="PNS">PNS</option>
                      <option value="PPPK">PPPK</option>
                      <option value="Honorer / GTT">Honorer / GTT</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      Bidang / Mapel
                    </label>
                    <select
                      value={teacherSubject}
                      onChange={(e) => setTeacherSubject(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer font-medium text-slate-700"
                    >
                      <option value="Semua">Semua Bidang</option>
                      <option value="Produktif RPL">Produktif RPL</option>
                      <option value="Produktif TKJ">Produktif TKJ</option>
                      <option value="Umum">Umum & Mupel</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Modern Search Input */}
              <div className="relative">
                <MagnifyingGlassIcon
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  placeholder={
                    datasetType === 'siswa'
                      ? 'Cari nama siswa atau NISN...'
                      : datasetType === 'kelas'
                      ? 'Cari rombel, ruang, atau wali kelas...'
                      : 'Cari nama guru, NIP, atau NUPTK...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    <XIcon size={13} weight="bold" />
                  </button>
                )}
              </div>
            </div>

            {/* Select All Bar: Crisp & Prominent */}
            <div className="px-4 py-2.5 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between shrink-0">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isSelectAllChecked}
                  ref={(el) => {
                    if (el) el.indeterminate = isSelectAllIndeterminate;
                  }}
                  onChange={handleToggleSelectAll}
                  className="w-4 h-4 rounded text-primary focus:ring-0 cursor-pointer accent-primary"
                />
                <span className="text-xs font-bold text-slate-800">
                  Pilih Semua Hasil Filter ({totalFilteredCount})
                </span>
              </label>

              <span className="text-xs font-bold text-primary bg-white border border-primary/20 shadow-2xs px-2.5 py-0.5 rounded-full">
                {totalSelectedCount} Terpilih
              </span>
            </div>

            {/* Selection Mode Info Banner */}
            <div
              className={cn(
                'px-4 py-2 text-[11px] border-b flex items-center gap-2 transition-colors shrink-0',
                isAll
                  ? 'bg-amber-50 text-amber-900 border-amber-200/80'
                  : 'bg-white text-slate-600 border-slate-200/70'
              )}
            >
              <InfoIcon size={15} className={cn('shrink-0', isAll ? 'text-amber-600' : 'text-slate-400')} />
              <div className="leading-snug truncate">
                {isAll ? (
                  <span>
                    <strong>Pilih Semua aktif:</strong> Mencakup seluruh <strong>{totalFilteredCount} entitas</strong> (<code>is_all: true</code>).
                  </span>
                ) : (
                  <span>
                    <strong>Pilihan spesifik:</strong> {totalSelectedCount} data dipilih manual (<code>is_all: false</code>).
                  </span>
                )}
              </div>
            </div>

            {/* Modern Entity Cards List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {paginatedList.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
                    <FunnelIcon size={22} />
                  </div>
                  <p className="text-xs font-semibold text-slate-600">Tidak ada data yang cocok</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Ubah filter atau kata kunci pencarian.</p>
                </div>
              ) : (
                paginatedList.map((item: any) => {
                  const isChecked = isAll || selectedIds.includes(item.id);
                  const isPreviewing = previewId === item.id;

                  // Initials for avatar
                  const nameParts = (item.nama || item.name || '').split(' ');
                  const initials =
                    nameParts.length >= 2
                      ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
                      : (item.nama || item.name || 'D').substring(0, 2).toUpperCase();

                  return (
                    <div
                      key={item.id}
                      onClick={() => setPreviewId(item.id)}
                      className={cn(
                        'group p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 relative select-none',
                        isPreviewing
                          ? 'bg-primary/5 border-primary/60 shadow-xs ring-1 ring-primary/20'
                          : isChecked
                          ? 'bg-white border-slate-300/80 shadow-2xs hover:border-slate-400'
                          : 'bg-white/80 border-slate-200/80 hover:bg-white hover:border-slate-300'
                      )}
                    >
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleItem(item.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="w-4 h-4 rounded text-primary focus:ring-0 cursor-pointer accent-primary shrink-0"
                      />

                      {/* Avatar / Icon Chip */}
                      <div
                        className={cn(
                          'w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors',
                          isPreviewing
                            ? 'bg-primary text-white shadow-2xs'
                            : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                        )}
                      >
                        {initials}
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        {/* Title & Badge */}
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-bold text-xs text-slate-800 truncate group-hover:text-primary transition-colors">
                            {item.nama || item.name}
                          </span>
                          {isPreviewing && (
                            <span className="text-[9px] font-bold bg-primary text-white px-1.5 py-0.2 rounded shrink-0 flex items-center gap-0.5">
                              <EyeIcon size={10} weight="bold" />
                              <span>Preview</span>
                            </span>
                          )}
                        </div>

                        {/* Metadata Row */}
                        <div className="text-[11px] text-slate-500 mt-0.5 flex items-center justify-between gap-1">
                          {datasetType === 'siswa' && (
                            <>
                              <span className="truncate">{item.kelas} • {item.nisn}</span>
                              <span className="text-amber-700 font-medium text-[10px] shrink-0 truncate max-w-[110px]">
                                {item.predikat}
                              </span>
                            </>
                          )}
                          {datasetType === 'kelas' && (
                            <>
                              <span className="truncate">{item.roomName}</span>
                              <span className="text-indigo-600 font-semibold text-[10px] shrink-0">
                                {item.studentCount} Siswa
                              </span>
                            </>
                          )}
                          {datasetType === 'guru' && (
                            <>
                              <span className="truncate">{item.jabatan}</span>
                              <span className="text-emerald-700 font-medium text-[10px] shrink-0">
                                {item.statusKepegawaian}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {/* MANUAL INFINITE SCROLL: "Tampilkan Selebihnya" Button */}
              {remainingCount > 0 && (
                <div className="pt-2 pb-1 text-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="btn-outline w-full py-2 text-xs flex items-center justify-center gap-2 font-semibold text-slate-700 hover:text-primary transition-all cursor-pointer shadow-2xs"
                  >
                    <ArrowDownIcon size={13} weight="bold" />
                    <span>Tampilkan Selebihnya</span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.2 rounded font-normal">
                      +{Math.min(PAGE_SIZE, remainingCount)} dari {remainingCount} tersisa
                    </span>
                  </button>
                  <p className="text-[10px] text-slate-400 mt-1.5">
                    Menampilkan {paginatedList.length} dari {totalFilteredCount} total data
                  </p>
                </div>
              )}

              {remainingCount === 0 && paginatedList.length > 0 && (
                <div className="py-2 text-center text-[11px] text-slate-400">
                  Semua data telah ditampilkan ({totalFilteredCount} entitas)
                </div>
              )}
            </div>
          </div>

          {/* -----------------------------------------------------------------------
              RIGHT COLUMN: Clean Light Studio Canvas (Without pratinjau pill & zoom controls)
             ----------------------------------------------------------------------- */}
          <div className="flex-1 bg-slate-100/80 p-4 sm:p-6 flex items-center justify-center overflow-auto relative select-none">
            {/* Ambient subtle canvas grid pattern */}
            <div
              className="absolute inset-0 pointer-events-none opacity-40"
              style={{
                backgroundImage: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
            />

            {/* CENTRAL DOCUMENT PAPER SHEET */}
            <div className="w-full h-full flex items-center justify-center overflow-auto z-10">
              {(() => {
                const tableTag = template.markings.find((m) => m.type === 'table');
                const studentGrades = previewStudent?.gradesTable || defaultStudentGrades;
                const rowsPerPage = tableTag
                  ? Math.max(2, Math.floor(((tableTag.height || 40) / 100) * 16))
                  : 7;
                const totalPreviewPages = tableTag
                  ? Math.max(1, Math.ceil(studentGrades.length / rowsPerPage))
                  : 1;

                return (
                  <div
                    style={{
                      backgroundImage: template.blankPdfUrl
                        ? `url(${template.blankPdfUrl})`
                        : 'radial-gradient(circle, #f8fafc 1px, transparent 1px), linear-gradient(to right, #ffffff, #fafafa, #ffffff)',
                      backgroundSize: template.blankPdfUrl ? 'cover' : '18px 18px',
                      backgroundPosition: 'center',
                    }}
                    className={cn(
                      'relative bg-white rounded-sm border border-slate-300 shadow-2xl shadow-slate-300/60 overflow-hidden flex flex-col justify-between transition-transform duration-200 ease-out',
                      template.orientation === 'landscape'
                        ? 'w-full max-w-xl aspect-[1.414/1]'
                        : 'h-full max-h-[460px] aspect-[1/1.414]'
                    )}
                  >
                    {/* Simulated School Framing (if no blanko) */}
                    {!template.blankPdfUrl && (
                      <>
                        <div className="absolute inset-2 sm:inset-3 border-2 border-amber-600/40 rounded pointer-events-none" />
                        <div className="absolute inset-3 sm:inset-4 border border-dashed border-amber-600/30 rounded pointer-events-none" />

                        {/* Official Header Kop */}
                        <div className="text-center pt-4 sm:pt-5 opacity-40 select-none">
                          <div className="text-[8px] sm:text-[9.5px] font-black uppercase tracking-widest text-slate-800">
                            PEMERINTAH PROVINSI • DINAS PENDIDIKAN
                          </div>
                          <div className="text-[9px] sm:text-[10.5px] font-black tracking-wider text-amber-800 mt-0.5">
                            SMK TEKNOLOGI INFORMASI NUSANTARA
                          </div>
                          <div className="w-16 h-0.5 bg-amber-700/60 mx-auto mt-1" />
                        </div>
                      </>
                    )}

                    {/* Injected Template Markings */}
                    {template.markings
                      .filter((tag) => {
                        if (tag.showOnAllPages) return true;
                        if (tag.type === 'table') {
                          const pIdx = previewPage - 1;
                          return pIdx < totalPreviewPages;
                        }
                        return (tag.pageNumber || 1) === previewPage;
                      })
                      .map((tag) => {
                        if (tag.type === 'table') {
                          const pIdx = previewPage - 1;
                          const pageSlice = studentGrades.slice(
                            pIdx * rowsPerPage,
                            (pIdx + 1) * rowsPerPage
                          );
                          const cols = tag.tableConfig?.columns || [
                            { key: 'no', label: 'No', widthPercent: 6, align: 'center' },
                            { key: 'mapel', label: 'Mata Pelajaran', widthPercent: 32, align: 'left' },
                            { key: 'nilai', label: 'Nilai Akhir', widthPercent: 12, align: 'center' },
                            { key: 'predikat', label: 'Predikat', widthPercent: 12, align: 'center' },
                            { key: 'deskripsi', label: 'Capaian Kompetensi', widthPercent: 38, align: 'left' },
                          ];

                          return (
                            <div
                              key={tag.id}
                              style={{
                                left: `${tag.x}%`,
                                top: `${tag.y}%`,
                                width: `${tag.width || 92}%`,
                                height: `${tag.height || 40}%`,
                                transform: 'translate(-50%, -50%)',
                              }}
                              className="absolute bg-white border border-slate-300 shadow-2xs rounded-xs flex flex-col overflow-hidden text-[8px] z-10"
                            >
                              {/* Table Header */}
                              <div
                                style={{ backgroundColor: tag.tableConfig?.headerBg || '#f1f5f9' }}
                                className="flex items-center border-b border-slate-300 font-bold text-slate-800 text-[8px] shrink-0 py-0.5"
                              >
                                {cols.map((col, cIdx) => (
                                  <div
                                    key={cIdx}
                                    style={{
                                      width: `${col.widthPercent || 20}%`,
                                      textAlign: col.align || 'left',
                                    }}
                                    className="px-1 truncate"
                                  >
                                    {col.label}
                                  </div>
                                ))}
                              </div>

                              {/* Table Rows */}
                              <div className="flex-1 divide-y divide-slate-100 overflow-hidden text-slate-700">
                                {pageSlice.map((row: any, rIdx: number) => (
                                  <div key={rIdx} className="flex items-center py-0.5">
                                    {cols.map((col, cIdx) => (
                                      <div
                                        key={cIdx}
                                        style={{
                                          width: `${col.widthPercent || 20}%`,
                                          textAlign: col.align || 'left',
                                        }}
                                        className="px-1 truncate"
                                      >
                                        {row[col.key] !== undefined
                                          ? String(row[col.key])
                                          : row.capaian || '-'}
                                      </div>
                                    ))}
                                  </div>
                                ))}
                              </div>

                              {/* Table Footer */}
                              <div className="px-1.5 py-0.5 bg-slate-50 border-t border-slate-200 text-[7px] text-slate-400 flex items-center justify-between">
                                <span>
                                  Hal. {previewPage} • Baris {pIdx * rowsPerPage + 1} -{' '}
                                  {Math.min((pIdx + 1) * rowsPerPage, studentGrades.length)} dari{' '}
                                  {studentGrades.length} Mapel
                                </span>
                                {previewPage > 1 && (
                                  <span className="font-semibold text-amber-700 bg-amber-50 px-1 rounded">
                                    Lanjutan
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        }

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
                              opacity: tag.opacity !== undefined ? tag.opacity : 1,
                            }}
                            className="absolute px-1 whitespace-pre-line select-none pointer-events-none"
                          >
                            <span>{injectedVal}</span>
                          </div>
                        );
                      })}

                    {/* Official Signatures if no blanko */}
                    {!template.blankPdfUrl && (
                      <div className="flex justify-between items-end px-8 pb-4 opacity-50 text-[9px] text-slate-700 select-none">
                        <div>
                          <div>Mengetahui,</div>
                          <div className="font-bold mt-4">Kepala Sekolah</div>
                        </div>
                        <div className="text-right">
                          <div>Ditetapkan di Bandung,</div>
                          <div className="font-bold mt-4">Waka Kurikulum</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* =========================================================================
            MODAL FOOTER: Format Output & Actions
           ========================================================================= */}
        <footer className="px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Output Format Picker */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600">Format Dokumen:</span>
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/80">
              <button
                type="button"
                onClick={() => setExportFormat('merged_pdf')}
                className={cn(
                  'px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer',
                  exportFormat === 'merged_pdf'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                <FilePdfIcon size={15} weight="duotone" className="text-rose-500" />
                <span>Single PDF Gabungan</span>
              </button>

              <button
                type="button"
                onClick={() => setExportFormat('zip_pdf')}
                className={cn(
                  'px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer',
                  exportFormat === 'zip_pdf'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                <FileZipIcon size={15} weight="duotone" className="text-amber-500" />
                <span>Arsip ZIP (File Terpisah)</span>
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="btn-flat text-xs py-2 px-4 cursor-pointer font-medium"
            >
              Batal
            </button>

            <button
              type="button"
              onClick={() => handleGenerateOrPrint('print')}
              disabled={isGenerating || totalSelectedCount === 0}
              className="btn-outline text-xs py-2 px-3.5 flex items-center gap-1.5 font-semibold cursor-pointer"
              title="Cetak langsung menggunakan browser print dialog"
            >
              <PrinterIcon size={16} weight="bold" />
              <span>Cetak Langsung</span>
            </button>

            <button
              type="button"
              onClick={() => handleGenerateOrPrint('download')}
              disabled={isGenerating || totalSelectedCount === 0}
              className="btn text-xs py-2 px-4 flex items-center gap-2 shadow-xs font-semibold cursor-pointer"
            >
              {isGenerating ? (
                <span>Memproses Dokumen ({generationProgress}%)...</span>
              ) : (
                <>
                  <DownloadSimpleIcon size={16} weight="bold" />
                  <span>
                    Generate & Unduh ({totalSelectedCount} Dokumen)
                  </span>
                </>
              )}
            </button>
          </div>
        </footer>
      </div>
    </Modal>
  );
}
