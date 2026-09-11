'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import StudioHeader from './StudioHeader';
import TagListPanel, { BlankoFileInfo } from './TagListPanel';
import CanvasWorkspace from './CanvasWorkspace';
import TagInspectorPanel from './TagInspectorPanel';
import { MasterDocumentTemplate, MarkingTag, TemplateDatasetType } from '../../../_components/types';
import { AVAILABLE_DB_TAG_COLUMNS, getDbColumnsByDataset } from '../../../_components/documentTagFields';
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
      datasetType: 'siswa',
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
  const [datasetType, setDatasetType] = useState<TemplateDatasetType>(template.datasetType || 'siswa');
  const [paperSize, setPaperSize] = useState<MasterDocumentTemplate['paperSize']>(template.paperSize || 'A4');
  const [orientation, setOrientation] = useState(template.orientation);
  const [rotation, setRotation] = useState<number>(() => {
    if (template.rotation !== undefined) return template.rotation;
    return template.orientation === 'portrait' ? 90 : 0;
  });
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
    setDatasetType(template.datasetType || 'siswa');
    setPaperSize(template.paperSize || 'A4');
    setOrientation(template.orientation);
    setRotation(
      template.rotation !== undefined
        ? template.rotation
        : template.orientation === 'portrait'
        ? 90
        : 0
    );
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
  };

  const handleRemoveBlanko = () => {
    setBlankFile(null);
    setIsDirty(true);
  };

  // Add a brand new tag to canvas
  const handleAddNewTag = () => {
    const tagIndex = markings.length + 1;
    const availableCols = getDbColumnsByDataset(datasetType);
    const defaultCol = availableCols[0] || AVAILABLE_DB_TAG_COLUMNS[0];
    const nextY = Math.min(25 + ((markings.length * 7) % 55), 80);

    const newTag: MarkingTag = {
      id: `tag-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: `Tag ${tagIndex} (${defaultCol.name})`,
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

  // Duplicate an existing tag with slight offset
  const handleDuplicateTag = (tagId: string) => {
    const original = markings.find((m) => m.id === tagId);
    if (!original) return;
    const newTag: MarkingTag = {
      ...original,
      id: `tag-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: `${original.name || original.label || 'Tag'} (Duplikat)`,
      x: Math.min(Math.round(original.x + 3), 85),
      y: Math.min(Math.round(original.y + 3), 85),
    };
    setMarkings((prev) => [...prev, newTag]);
    setSelectedTagId(newTag.id);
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

  // 90-degree incremental rotation handler (0° -> 90° -> 180° -> 270° -> 0°)
  const handleRotate = () => {
    setRotation((prev) => {
      const next = (prev + 90) % 360;
      setOrientation(next === 90 || next === 270 ? 'portrait' : 'landscape');
      return next;
    });
    setIsDirty(true);
  };

  // Save changes
  const handleSave = () => {
    setIsSaving(true);
    const updated: MasterDocumentTemplate = {
      ...template,
      title: title.trim() || 'Template Tanpa Judul',
      datasetType,
      paperSize,
      orientation,
      rotation,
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
      router.push('/document/master-templates');
    }, 400);
  };

  return (
    <div className="w-full h-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* 1. STUDIO TOP APP BAR */}
      <StudioHeader
        paperSize={paperSize}
        onPaperSizeChange={(val) => {
          setPaperSize(val);
          setIsDirty(true);
        }}
        rotation={rotation}
        onRotate={handleRotate}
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
          datasetType={datasetType}
          onDatasetTypeChange={(val) => {
            setDatasetType(val);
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
          rotation={rotation}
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
          datasetType={datasetType}
          onUpdateTag={handleUpdateSelectedTag}
          onRemoveTag={handleRemoveTag}
          onDuplicateTag={handleDuplicateTag}
          paperSize={paperSize}
          orientation={orientation}
          totalTagsCount={markings.length}
          blankFileName={blankFile?.name}
        />
      </div>
    </div>
  );
}
