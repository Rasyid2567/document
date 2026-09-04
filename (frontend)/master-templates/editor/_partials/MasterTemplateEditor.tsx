'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'react-toastify';
import StudioHeader from './StudioHeader';
import TagListPanel, { BlankoFileInfo } from './TagListPanel';
import CanvasWorkspace from './CanvasWorkspace';
import TagInspectorPanel from './TagInspectorPanel';
import { MasterDocumentTemplate, MarkingTag } from '../../../_components/types';
import { AVAILABLE_DB_TAG_COLUMNS } from '../../../_components/documentTagFields';
import {
  getMasterTemplateById,
  saveMasterTemplateToStorage,
  initialMasterTemplates,
} from '../../../_components/documentMockData';

export default function MasterTemplateEditor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get('id');

  // Load existing template or initialize empty template
  const [template, setTemplate] = useState<MasterDocumentTemplate>(() => {
    if (templateId) {
      const found = getMasterTemplateById(templateId);
      if (found) return found;
    }
    // Default new template
    return {
      id: `mt-${Date.now()}`,
      title: 'Template Sertifikat Baru',
      description: 'Konfigurasi cetak sertifikat / dokumen resmi dengan marking visual.',
      category: 'Sertifikat',
      paperSize: 'A4',
      orientation: 'landscape',
      blankPdfUrl: '',
      updatedAt: '2026-09-03',
      usageCount: 0,
      author: 'Administrator',
      markings: [],
    };
  });

  // Re-fetch template if query param changes after mount
  useEffect(() => {
    if (templateId) {
      const found = getMasterTemplateById(templateId);
      if (found) {
        setTemplate(found);
        setSelectedTagId(found.markings[0]?.id || null);
      }
    }
  }, [templateId]);

  // Document states
  const [title, setTitle] = useState(template.title);
  const [paperSize, setPaperSize] = useState<MasterDocumentTemplate['paperSize']>(template.paperSize || 'A4');
  const [orientation, setOrientation] = useState(template.orientation);
  const [markings, setMarkings] = useState<MarkingTag[]>(template.markings || []);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(
    template.markings?.[0]?.id || null
  );

  // Blanko document background state
  const [blankFile, setBlankFile] = useState<BlankoFileInfo | null>(() => {
    if (template.blankPdfUrl) {
      return {
        url: template.blankPdfUrl,
        name: template.blankFileName || 'blanko-sertifikat-resmi.svg',
        type: template.blankFileType || 'image',
        size: template.blankFileSize || '18 KB',
      };
    }
    return null;
  });

  // Studio UI states
  const [zoom, setZoom] = useState(75);
  const [fitTrigger, setFitTrigger] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Keep internal state updated when template loads
  useEffect(() => {
    setTitle(template.title);
    setPaperSize(template.paperSize || 'A4');
    setOrientation(template.orientation);
    setMarkings(template.markings || []);
    setSelectedTagId(template.markings?.[0]?.id || null);
    if (template.blankPdfUrl) {
      setBlankFile({
        url: template.blankPdfUrl,
        name: template.blankFileName || 'blanko-sertifikat-resmi.svg',
        type: template.blankFileType || 'image',
        size: template.blankFileSize || '18 KB',
      });
    } else {
      setBlankFile(null);
    }
  }, [template]);

  // Selected tag helper
  const selectedTag = markings.find((m) => m.id === selectedTagId) || null;

  // Blanko Upload Handlers
  const handleUploadBlanko = (file: File) => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const objectUrl = URL.createObjectURL(file);
    const sizeStr =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    setBlankFile({
      url: objectUrl,
      name: file.name,
      type: isPdf ? 'pdf' : 'image',
      size: sizeStr,
    });
    setIsDirty(true);
    toast.success(`Berkas blanko "${file.name}" berhasil dipasang.`);
  };

  const handleRemoveBlanko = () => {
    setBlankFile(null);
    setIsDirty(true);
    toast.info('Latar belakang blanko dihapus.');
  };

  // Add a brand new tag to canvas
  const handleAddNewTag = () => {
    const tagIndex = markings.length + 1;
    const defaultCol = AVAILABLE_DB_TAG_COLUMNS[0];
    const nextY = Math.min(25 + ((markings.length * 7) % 55), 80);

    const newTag: MarkingTag = {
      id: `tag-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: `Tag ${tagIndex} (Nama Siswa)`,
      sourceColumn: defaultCol.sourceColumn,
      tagKey: defaultCol.tagKey,
      label: defaultCol.name,
      sampleValue: defaultCol.sampleValue,
      x: 50,
      y: nextY,
      width: defaultCol.defaultWidth,
      height: defaultCol.defaultHeight,
      fontSize: 14,
      fontFamily: 'Helvetica',
      textAlign: defaultCol.defaultAlign,
      verticalAlign: 'middle',
      fontWeight: 'normal',
      fontStyle: 'normal',
      color: '#1e293b',
    };

    setMarkings((prev) => [...prev, newTag]);
    setSelectedTagId(newTag.id);
    setIsDirty(true);
  };

  // Add a brand new table tag to canvas
  const handleAddNewTableTag = () => {
    const tableCol =
      AVAILABLE_DB_TAG_COLUMNS.find((c) => c.type === 'table') ||
      AVAILABLE_DB_TAG_COLUMNS[0];

    const newTableTag: MarkingTag = {
      id: `tag-table-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: tableCol.name,
      sourceColumn: tableCol.sourceColumn,
      tagKey: tableCol.tagKey,
      label: tableCol.name,
      type: 'table',
      showOnAllPages: false,
      sampleValue: tableCol.sampleValue,
      x: 50,
      y: 52,
      width: tableCol.defaultWidth || 94,
      height: tableCol.defaultHeight || 40,
      fontSize: 9,
      fontFamily: 'Helvetica',
      textAlign: 'left',
      verticalAlign: 'top',
      fontWeight: 'normal',
      fontStyle: 'normal',
      color: '#0f172a',
      tableConfig: {
        columns: tableCol.tableColumns || [],
        maxHeightPercent: tableCol.defaultHeight || 40,
        headerBg: '#f1f5f9',
        fontSize: 9,
        sampleRows: tableCol.sampleRows,
      },
    };

    setMarkings((prev) => [...prev, newTableTag]);
    setSelectedTagId(newTableTag.id);
    setIsDirty(true);
  };

  // Remove tag
  const handleRemoveTag = (tagId: string) => {
    setMarkings((prev) => prev.filter((m) => m.id !== tagId));
    if (selectedTagId === tagId) {
      setSelectedTagId(null);
    }
    setIsDirty(true);
  };

  // Update tag properties
  const handleUpdateTag = (tagId: string, updates: Partial<MarkingTag>) => {
    setMarkings((prev) =>
      prev.map((m) => (m.id === tagId ? { ...m, ...updates } : m))
    );
    setIsDirty(true);
  };

  // Update selected tag from inspector
  const handleUpdateSelectedTag = (updates: Partial<MarkingTag>) => {
    if (!selectedTagId) return;
    handleUpdateTag(selectedTagId, updates);
  };

  // Back to catalog
  const handleBack = () => {
    router.push('/document/master-templates');
  };

  // Save changes
  const handleSave = () => {
    setIsSaving(true);
    const updated: MasterDocumentTemplate = {
      ...template,
      title: title.trim() || 'Template Tanpa Judul',
      paperSize,
      orientation,
      blankPdfUrl: blankFile?.url || '',
      blankFileType: blankFile?.type,
      blankFileName: blankFile?.name,
      blankFileSize: blankFile?.size,
      markings,
      updatedAt: '2026-09-03',
    };

    saveMasterTemplateToStorage(updated);
    setIsDirty(false);

    setTimeout(() => {
      setIsSaving(false);
      toast.success('Konfigurasi Master Dokumen & Blanko berhasil disimpan!');
      router.push('/document/master-templates');
    }, 400);
  };

  return (
    <div className="w-full h-screen flex flex-col bg-slate-100 overflow-hidden select-none">
      {/* 1. STUDIO TOP APP BAR */}
      <StudioHeader
        paperSize={paperSize}
        onPaperSizeChange={(val) => {
          setPaperSize(val);
          setIsDirty(true);
        }}
        orientation={orientation}
        onToggleOrientation={() => {
          setOrientation((prev) => (prev === 'landscape' ? 'portrait' : 'landscape'));
          setIsDirty(true);
        }}
        zoom={zoom}
        onZoomChange={setZoom}
        onFitZoom={() => setFitTrigger((prev) => prev + 1)}
        isDirty={isDirty}
        isSaving={isSaving}
        onBack={handleBack}
        onSave={handleSave}
      />

      {/* 2. THREE-PANEL STUDIO MAIN WORKSPACE */}
      <div className="flex-1 flex flex-row overflow-hidden relative">
        {/* LEFT PANEL: Template Title Edit, Blanko Upload Section & Tag List */}
        <TagListPanel
          title={title}
          onTitleChange={(val) => {
            setTitle(val);
            setIsDirty(true);
          }}
          markings={markings}
          selectedTagId={selectedTagId}
          onSelectTag={setSelectedTagId}
          onAddNewTag={handleAddNewTag}
          onRemoveTag={handleRemoveTag}
          blankFile={blankFile}
          onUploadBlanko={handleUploadBlanko}
          onRemoveBlanko={handleRemoveBlanko}
        />

        {/* CENTER PANEL: Interactive Paper Canvas Workspace with Gesture Zoom & Blanko Background */}
        <CanvasWorkspace
          paperSize={paperSize}
          orientation={orientation}
          markings={markings}
          selectedTagId={selectedTagId}
          onSelectTag={setSelectedTagId}
          onUpdateTag={handleUpdateTag}
          showSamplePreview={true}
          zoom={zoom}
          onZoomChange={setZoom}
          fitTrigger={fitTrigger}
          blankFile={blankFile}
          onUploadBlanko={handleUploadBlanko}
          onRemoveBlanko={handleRemoveBlanko}
        />

        {/* RIGHT PANEL: Tag Inspector Panel */}
        <TagInspectorPanel
          selectedTag={selectedTag}
          onUpdateTag={handleUpdateSelectedTag}
          onRemoveTag={handleRemoveTag}
        />
      </div>
    </div>
  );
}
