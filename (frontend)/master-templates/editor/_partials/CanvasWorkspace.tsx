'use client';

import { useRef, useState, useEffect, useLayoutEffect, useCallback } from 'react';
import {
  ArrowsHorizontalIcon,
  ArrowsVerticalIcon,
  UploadSimpleIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MarkingTag, MasterDocumentTemplate } from '../../../_components/types';
import { BlankoFileInfo } from './TagListPanel';
import { defaultStudentGrades } from '../../../_components/documentMockData';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface CanvasWorkspaceProps {
  paperSize: MasterDocumentTemplate['paperSize'];
  orientation: 'landscape' | 'portrait';
  rotation?: number;
  markings: MarkingTag[];
  selectedTagId: string | null;
  onSelectTag: (id: string | null) => void;
  onUpdateTag: (id: string, updates: Partial<MarkingTag>) => void;
  showSamplePreview: boolean;
  zoom: number;
  onZoomChange?: (newZoom: number | ((prev: number) => number)) => void;
  fitTrigger?: number;
  blankFile?: BlankoFileInfo | null;
  onUploadBlanko?: (file: File) => void;
  onRemoveBlanko?: () => void;
}

type DragMode = 'move' | 'resize-right' | 'resize-bottom' | 'resize-corner' | null;

export default function CanvasWorkspace({
  paperSize,
  orientation,
  rotation = 0,
  markings,
  selectedTagId,
  onSelectTag,
  onUpdateTag,
  showSamplePreview,
  zoom,
  onZoomChange,
  fitTrigger,
  blankFile,
  onUploadBlanko,
  onRemoveBlanko,
}: CanvasWorkspaceProps) {
  const workspaceRef = useRef<HTMLDivElement>(null);
  const contentBoxRef = useRef<HTMLDivElement>(null);
  const canvasFileInputRef = useRef<HTMLInputElement>(null);

  const lastBoxRectRef = useRef<DOMRect | null>(null);
  const prevZoomRef = useRef(zoom);
  const pendingFocalPointRef = useRef<{ clientX: number; clientY: number } | null>(null);
  const lastMousePosRef = useRef<{ clientX: number; clientY: number; inside: boolean }>({
    clientX: 0,
    clientY: 0,
    inside: false,
  });
  const isFitTriggeredRef = useRef(false);

  const [dragMode, setDragMode] = useState<DragMode>(null);
  const [activeTagId, setActiveTagId] = useState<string | null>(null);
  const [dragStartPos, setDragStartPos] = useState<{ clientX: number; clientY: number } | null>(null);
  const [initialTagState, setInitialTagState] = useState<MarkingTag | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const hasDraggedRef = useRef(false);

  // Dynamic upside-down rotation angle (180deg when upside down)
  const isUpsideDown = rotation === 180 || rotation === 270;
  const cssRotation = isUpsideDown ? 180 : 0;

  // Exact pixel dimensions per paper size and orientation
  const getDocDimensions = useCallback(() => {
    let docW = 780;
    let docH = 551;
    if (orientation === 'landscape') {
      if (paperSize === 'F4') {
        docW = 840;
        docH = 551;
      } else if (paperSize === 'Letter') {
        docW = 713;
        docH = 551;
      } else if (paperSize === 'Legal') {
        docW = 890;
        docH = 551;
      } else if (paperSize === 'A3') {
        docW = 1050;
        docH = 740;
      } else {
        docW = 780;
        docH = 551;
      }
    } else {
      if (paperSize === 'F4') {
        docW = 551;
        docH = 840;
      } else if (paperSize === 'Letter') {
        docW = 551;
        docH = 713;
      } else if (paperSize === 'Legal') {
        docW = 551;
        docH = 890;
      } else if (paperSize === 'A3') {
        docW = 740;
        docH = 1050;
      } else {
        docW = 551;
        docH = 780;
      }
    }
    return { docW, docH };
  }, [paperSize, orientation]);

  const { docW, docH } = getDocDimensions();
  const prevDocDimRef = useRef({ docW, docH });

  // Helper to calculate fit-to-screen zoom based on current workspace container size
  const calculateFitZoom = useCallback(() => {
    if (!workspaceRef.current) return 75;

    const clientW = workspaceRef.current.clientWidth || 640;
    const clientH = workspaceRef.current.clientHeight || 580;

    const paddingX = 48;
    const paddingY = 48;
    const availW = Math.max(200, clientW - paddingX);
    const availH = Math.max(200, clientH - paddingY);

    const scaleX = availW / docW;
    const scaleY = availH / docH;
    const fitScale = Math.min(scaleX, scaleY);
    return Math.min(100, Math.max(40, Math.round(fitScale * 100)));
  }, [docW, docH]);

  // Automatically calculate fit zoom on mount and when orientation/rotation/paperSize/fitTrigger changes
  useEffect(() => {
    isFitTriggeredRef.current = true;
    if (onZoomChange) {
      const timer = setTimeout(() => {
        const fit = calculateFitZoom();
        onZoomChange(fit);
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [orientation, rotation, paperSize, fitTrigger, calculateFitZoom, onZoomChange]);

  // Start moving a tag
  const handleStartMove = (tagId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectTag(tagId);
    const tag = markings.find((m) => m.id === tagId);
    if (!tag) return;

    hasDraggedRef.current = false;
    setActiveTagId(tagId);
    setDragMode('move');
    setDragStartPos({ clientX: e.clientX, clientY: e.clientY });
    setInitialTagState({ ...tag });
  };

  // Start resizing a tag
  const handleStartResize = (tagId: string, mode: DragMode, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectTag(tagId);
    const tag = markings.find((m) => m.id === tagId);
    if (!tag) return;

    hasDraggedRef.current = false;
    setActiveTagId(tagId);
    setDragMode(mode);
    setDragStartPos({ clientX: e.clientX, clientY: e.clientY });
    setInitialTagState({ ...tag });
  };

  // Dragging interaction (Move / Resize)
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragMode || !activeTagId || !dragStartPos || !initialTagState) return;

      const currentScale = zoom / 100;
      const unscaledWidth = docW;
      const unscaledHeight = docH;

      const deltaPixelX = (e.clientX - dragStartPos.clientX) / currentScale;
      const deltaPixelY = (e.clientY - dragStartPos.clientY) / currentScale;

      if (Math.abs(deltaPixelX) > 2 || Math.abs(deltaPixelY) > 2) {
        hasDraggedRef.current = true;
      }

      // Convert screen delta to paper's local coordinate system if upside-down
      const isUpsideDown = rotation === 180 || rotation === 270;
      const cssRotation = isUpsideDown ? 180 : 0;
      const rad = (cssRotation * Math.PI) / 180;
      const localPixelX = deltaPixelX * Math.cos(rad) + deltaPixelY * Math.sin(rad);
      const localPixelY = -deltaPixelX * Math.sin(rad) + deltaPixelY * Math.cos(rad);

      const deltaPercentX = (localPixelX / unscaledWidth) * 100;
      const deltaPercentY = (localPixelY / unscaledHeight) * 100;

      if (dragMode === 'move') {
        let newX = Math.round(initialTagState.x + deltaPercentX);
        let newY = Math.round(initialTagState.y + deltaPercentY);

        newX = Math.max(0, Math.min(100, newX));
        newY = Math.max(0, Math.min(100, newY));

        onUpdateTag(activeTagId, { x: newX, y: newY });
      } else if (dragMode === 'resize-right') {
        const initW = initialTagState.width || 40;
        let newWidth = Math.round(initW + deltaPercentX * 2);
        newWidth = Math.max(10, Math.min(98, newWidth));
        onUpdateTag(activeTagId, { width: newWidth });
      } else if (dragMode === 'resize-bottom') {
        const initH = initialTagState.height || 6;
        let newHeight = Math.round(initH + deltaPercentY * 2);
        newHeight = Math.max(3, Math.min(75, newHeight));
        onUpdateTag(activeTagId, { height: newHeight });
      } else if (dragMode === 'resize-corner') {
        const initW = initialTagState.width || 40;
        const initH = initialTagState.height || 6;
        let newWidth = Math.round(initW + deltaPercentX * 2);
        let newHeight = Math.round(initH + deltaPercentY * 2);
        newWidth = Math.max(10, Math.min(98, newWidth));
        newHeight = Math.max(3, Math.min(75, newHeight));
        onUpdateTag(activeTagId, { width: newWidth, height: newHeight });
      }
    },
    [dragMode, activeTagId, dragStartPos, initialTagState, onUpdateTag, zoom, docW, docH, rotation]
  );

  const handleMouseUp = useCallback(() => {
    setDragMode(null);
    setActiveTagId(null);
    setDragStartPos(null);
    setInitialTagState(null);
    setTimeout(() => {
      hasDraggedRef.current = false;
    }, 60);
  }, []);

  useEffect(() => {
    if (dragMode) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragMode, handleMouseMove, handleMouseUp]);

  // Gesture Zoom Handler: Trackpad Pinch / Ctrl+Wheel / Cmd+Wheel / Touch Pinch
  useEffect(() => {
    const el = workspaceRef.current;
    if (!el || !onZoomChange) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        pendingFocalPointRef.current = { clientX: e.clientX, clientY: e.clientY };
        if (contentBoxRef.current) {
          lastBoxRectRef.current = contentBoxRef.current.getBoundingClientRect();
        }

        // Discrete mouse wheel notch vs smooth trackpad gesture
        const delta =
          Math.abs(e.deltaY) >= 50
            ? Math.sign(-e.deltaY) * 10
            : -e.deltaY * 0.6;

        onZoomChange((prev: number) => {
          const next = Math.round(prev + delta);
          return Math.max(40, Math.min(200, next));
        });
      }
    };

    let initialDistance: number | null = null;
    let initialZoomVal = zoom;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        initialDistance = Math.hypot(dx, dy);
        initialZoomVal = zoom;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && initialDistance !== null) {
        e.preventDefault();
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        pendingFocalPointRef.current = { clientX: midX, clientY: midY };
        if (contentBoxRef.current) {
          lastBoxRectRef.current = contentBoxRef.current.getBoundingClientRect();
        }

        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const currentDistance = Math.hypot(dx, dy);
        const scale = currentDistance / initialDistance;
        const next = Math.round(initialZoomVal * scale);
        onZoomChange(Math.max(40, Math.min(200, next)));
      }
    };

    const handleTouchEnd = () => {
      initialDistance = null;
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onZoomChange, zoom]);

  // Keep bounding rect ref synced on scroll and window resize
  useEffect(() => {
    const ws = workspaceRef.current;
    if (!ws) return;

    const updateRect = () => {
      if (contentBoxRef.current) {
        lastBoxRectRef.current = contentBoxRef.current.getBoundingClientRect();
      }
    };

    ws.addEventListener('scroll', updateRect, { passive: true });
    window.addEventListener('resize', updateRect);
    updateRect();

    return () => {
      ws.removeEventListener('scroll', updateRect);
      window.removeEventListener('resize', updateRect);
    };
  }, []);

  // Synchronous focal zoom anchor effect: Keeps the exact cursor/center position stationary during zoom
  useIsomorphicLayoutEffect(() => {
    const ws = workspaceRef.current;
    const box = contentBoxRef.current;
    if (!ws || !box) return;

    // Skip if document dimensions changed (e.g. orientation or paperSize change)
    if (prevDocDimRef.current.docW !== docW || prevDocDimRef.current.docH !== docH) {
      prevDocDimRef.current = { docW, docH };
      prevZoomRef.current = zoom;
      lastBoxRectRef.current = box.getBoundingClientRect();
      return;
    }

    // Reset scroll center when fit-to-screen was explicitly triggered
    if (isFitTriggeredRef.current) {
      isFitTriggeredRef.current = false;
      prevZoomRef.current = zoom;
      ws.scrollLeft = Math.max(0, (ws.scrollWidth - ws.clientWidth) / 2);
      ws.scrollTop = Math.max(0, (ws.scrollHeight - ws.clientHeight) / 2);
      lastBoxRectRef.current = box.getBoundingClientRect();
      return;
    }

    const prevZoom = prevZoomRef.current;
    prevZoomRef.current = zoom;

    const prevRect = lastBoxRectRef.current;
    const newRect = box.getBoundingClientRect();
    lastBoxRectRef.current = newRect;

    if (!prevRect || prevRect.width === 0 || prevRect.height === 0 || prevZoom === zoom) {
      return;
    }

    // Determine focal point in client coordinates
    let focalX: number;
    let focalY: number;

    if (pendingFocalPointRef.current) {
      focalX = pendingFocalPointRef.current.clientX;
      focalY = pendingFocalPointRef.current.clientY;
      pendingFocalPointRef.current = null;
    } else if (lastMousePosRef.current.inside) {
      focalX = lastMousePosRef.current.clientX;
      focalY = lastMousePosRef.current.clientY;
    } else {
      // Default to visible viewport center of the workspace
      const wsRect = ws.getBoundingClientRect();
      focalX = wsRect.left + wsRect.width / 2;
      focalY = wsRect.top + wsRect.height / 2;
    }

    // Relative ratio inside the paper before zoom
    const ratioX = (focalX - prevRect.left) / prevRect.width;
    const ratioY = (focalY - prevRect.top) / prevRect.height;

    // After DOM scale, determine where that same point landed on screen
    const targetX = newRect.left + ratioX * newRect.width;
    const targetY = newRect.top + ratioY * newRect.height;

    // Compute drift and adjust scroll offsets so the point remains precisely under cursor/center
    const diffX = targetX - focalX;
    const diffY = targetY - focalY;

    if (Number.isFinite(diffX) && Number.isFinite(diffY)) {
      ws.scrollLeft += diffX;
      ws.scrollTop += diffY;
      lastBoxRectRef.current = box.getBoundingClientRect();
    }
  }, [zoom, docW, docH]);

  // Handle file drop onto canvas
  const handleCanvasDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleCanvasDragLeave = () => {
    setIsDraggingFile(false);
  };

  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file && onUploadBlanko) {
      onUploadBlanko(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadBlanko) {
      onUploadBlanko(file);
      e.target.value = '';
    }
  };

  return (
    <div
      ref={workspaceRef}
      onClick={() => {
        if (hasDraggedRef.current) return;
        onSelectTag(null);
      }}
      onMouseMove={(e) => {
        lastMousePosRef.current = {
          clientX: e.clientX,
          clientY: e.clientY,
          inside: true,
        };
      }}
      onMouseLeave={() => {
        lastMousePosRef.current.inside = false;
      }}
      onDragOver={handleCanvasDragOver}
      onDragLeave={handleCanvasDragLeave}
      onDrop={handleCanvasDrop}
      className={cn(
        'flex-1 bg-slate-900 overflow-auto relative',
        dragMode && 'select-none'
      )}
      style={{
        backgroundImage:
          'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to right, #0f172a, #1e293b, #0f172a)',
        backgroundSize: '24px 24px, 100% 100%',
      }}
    >
      {/* Hidden File Input */}
      <input
        type="file"
        ref={canvasFileInputRef}
        onChange={handleFileInputChange}
        accept="application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
      />

      {/* Drag Over Overlay on Whole Canvas */}
      {isDraggingFile && (
        <div className="absolute inset-0 bg-primary/20 backdrop-blur-xs border-4 border-dashed border-primary z-50 flex items-center justify-center pointer-events-none">
          <div className="bg-slate-950/90 text-white px-6 py-4 rounded-2xl shadow-2xl border border-primary/50 flex items-center gap-3">
            <UploadSimpleIcon size={28} className="text-primary animate-bounce" />
            <span className="text-sm font-bold">
              Lepaskan file PDF / Gambar untuk dijadikan latar belakang
            </span>
          </div>
        </div>
      )}

      {/* Scrollable Viewport Wrapper: Ensures full scroll reach when zoomed in */}
      <div className="min-w-full min-h-full w-max h-max flex items-center justify-center p-8 sm:p-12">
        {/* Scaled Bounds Box: Reports exact physical layout dimensions to browser scrollbars */}
        <div
          ref={contentBoxRef}
          style={{
            width: `${Math.round(docW * (zoom / 100))}px`,
            height: `${Math.round(docH * (zoom / 100))}px`,
          }}
          className="relative shrink-0 flex items-center justify-center"
        >
          {/* Zoom Container with Dynamic Inversion */}
          <div
            style={{
              width: `${docW}px`,
              height: `${docH}px`,
              transform: `scale(${zoom / 100}) rotate(${cssRotation}deg)`,
              transformOrigin: 'center center',
              transition: 'none',
            }}
            className="shrink-0 relative"
          >
            {/* SINGLE CLEAN PDF PAPER SHEET SIMULATION */}
            <div
              style={{
                width: `${docW}px`,
                height: `${docH}px`,
              }}
              className="relative bg-white shadow-2xl rounded-sm border border-slate-300 overflow-hidden flex flex-col justify-between"
            >
          {/* BACKGROUND BLANKO RENDERING (IF PRESENT) */}
          {blankFile ? (
            <>
              {blankFile.type === 'image' ? (
                /* High-Res Image Background */
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={blankFile.url}
                  alt="Blanko Dokumen"
                  className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none z-0"
                />
              ) : (
                /* PDF Document Background via Iframe / Embed */
                <iframe
                  src={`${blankFile.url}#toolbar=0&navpanes=0&scrollbar=0`}
                  title="Pratinjau Blanko PDF"
                  className="absolute inset-0 w-full h-full pointer-events-none select-none z-0 border-0 bg-white"
                />
              )}
            </>
          ) : null}

          {/* Interactive Marking Tags */}
          {markings.map((tag) => {
            const isSelected = selectedTagId === tag.id;
            const isTable = tag.type === 'table';

            const boxWidth = tag.width ? `${tag.width}%` : 'auto';
            const boxHeight = tag.height ? `${tag.height}%` : 'auto';

            const justifyClass =
              tag.textAlign === 'center'
                ? 'justify-center'
                : tag.textAlign === 'right'
                ? 'justify-end'
                : 'justify-start';

            const alignClass =
              tag.verticalAlign === 'top'
                ? 'items-start'
                : tag.verticalAlign === 'bottom'
                ? 'items-end'
                : 'items-center';

            const allTableRows = tag.tableConfig?.sampleRows || defaultStudentGrades;

            return (
              <div
                key={tag.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTag(tag.id);
                }}
                onMouseDown={(e) => handleStartMove(tag.id, e)}
                style={{
                  left: `${tag.x}%`,
                  top: `${tag.y}%`,
                  width: boxWidth,
                  height: boxHeight,
                  transform: 'translate(-50%, -50%)',
                }}
                className={cn(
                  'absolute cursor-move transition-shadow z-20 group',
                  dragMode && 'select-none',
                  isSelected
                    ? 'ring-2 ring-primary ring-offset-1 ring-offset-white/80 bg-primary/10 shadow-lg rounded-xs'
                    : 'hover:ring-1 hover:ring-slate-400/80 rounded-xs'
                )}
              >
                {/* Bounding Box Border Line */}
                <div
                  className={cn(
                    'absolute inset-0 pointer-events-none rounded-xs',
                    isSelected
                      ? 'border border-dashed border-primary bg-primary/5'
                      : 'border border-transparent group-hover:border-slate-300'
                  )}
                />

                {/* Tag Content */}
                {isTable ? (
                  /* TABULAR RENDERING FOR TABLE TAGS */
                  <div className="w-full h-full bg-white border border-slate-300 shadow-2xs rounded-xs flex flex-col overflow-hidden">
                    {/* Table Column Headers */}
                    <div
                      style={{ backgroundColor: tag.tableConfig?.headerBg || '#f1f5f9' }}
                      className="flex items-center border-b border-slate-300 font-bold text-slate-800 text-[10px] shrink-0 py-1"
                    >
                      {(
                        tag.tableConfig?.columns || [
                          { key: 'no', label: 'No', widthPercent: 6, align: 'center' },
                          { key: 'mapel', label: 'Mata Pelajaran', widthPercent: 32, align: 'left' },
                          { key: 'nilai', label: 'Nilai Akhir', widthPercent: 12, align: 'center' },
                          { key: 'predikat', label: 'Predikat', widthPercent: 12, align: 'center' },
                          { key: 'deskripsi', label: 'Capaian Kompetensi', widthPercent: 38, align: 'left' },
                        ]
                      ).map((col, cIdx) => (
                        <div
                          key={cIdx}
                          style={{
                            width: `${col.widthPercent || 20}%`,
                            textAlign: col.align || 'left',
                          }}
                          className="px-1.5 truncate"
                        >
                          {col.label}
                        </div>
                      ))}
                    </div>

                    {/* Table Body Rows */}
                    <div
                      style={{ fontSize: `${tag.fontSize || 9}px` }}
                      className="flex-1 divide-y divide-slate-100 overflow-hidden text-slate-700"
                    >
                      {allTableRows.slice(0, 10).map((row, rIdx) => (
                        <div
                          key={rIdx}
                          className="flex items-center py-1 hover:bg-slate-50 transition-colors"
                        >
                          {(
                            tag.tableConfig?.columns || [
                              { key: 'no', widthPercent: 6, align: 'center' },
                              { key: 'mapel', widthPercent: 32, align: 'left' },
                              { key: 'nilai', widthPercent: 12, align: 'center' },
                              { key: 'predikat', widthPercent: 12, align: 'center' },
                              { key: 'deskripsi', widthPercent: 38, align: 'left' },
                            ]
                          ).map((col, cIdx) => (
                            <div
                              key={cIdx}
                              style={{
                                width: `${col.widthPercent || 20}%`,
                                textAlign: col.align || 'left',
                              }}
                              className="px-1.5 truncate"
                            >
                              {row[col.key] !== undefined ? String(row[col.key]) : '-'}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>

                    {/* Simple Table Footer */}
                    <div className="px-2 py-0.5 bg-slate-50 border-t border-slate-200 text-[8px] text-slate-500 flex items-center justify-between">
                      <span>
                        Menampilkan data nilai ({allTableRows.length} mata pelajaran)
                      </span>
                    </div>
                  </div>
                ) : (
                  /* REGULAR FIELD TEXT RENDERING */
                  <div
                    className={cn(
                      'w-full h-full p-1 flex overflow-hidden',
                      justifyClass,
                      alignClass
                    )}
                    style={{ opacity: tag.opacity !== undefined ? tag.opacity : 1 }}
                  >
                    <span
                      style={{
                        fontSize: `${tag.fontSize}px`,
                        fontFamily: tag.fontFamily,
                        fontWeight: tag.fontWeight,
                        fontStyle: tag.fontStyle,
                        color: tag.color,
                        textAlign: tag.textAlign,
                      }}
                      className="leading-tight max-w-full whitespace-pre-line truncate"
                    >
                      {showSamplePreview ? tag.sampleValue : tag.tagKey}
                    </span>
                  </div>
                )}

                {/* RESIZE HANDLES (Visible when selected, NO floating info pill) */}
                {isSelected && (
                  <>
                    {/* Right Handle: Width Resize */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => handleStartResize(tag.id, 'resize-right', e)}
                      title="Tarik untuk mengatur lebar"
                      className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3.5 h-6 bg-white border-2 border-primary rounded-xs cursor-ew-resize flex items-center justify-center shadow-xs hover:scale-110 transition-transform z-40"
                    >
                      <ArrowsHorizontalIcon size={10} className="text-primary" />
                    </div>

                    {/* Bottom Handle: Height Resize */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => handleStartResize(tag.id, 'resize-bottom', e)}
                      title="Tarik untuk mengatur tinggi"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-6 h-3.5 bg-white border-2 border-primary rounded-xs cursor-ns-resize flex items-center justify-center shadow-xs hover:scale-110 transition-transform z-40"
                    >
                      <ArrowsVerticalIcon size={10} className="text-primary" />
                    </div>

                    {/* Bottom-Right Corner Handle: Both Width & Height */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => handleStartResize(tag.id, 'resize-corner', e)}
                      title="Tarik untuk mengubah ukuran"
                      className="absolute right-0 bottom-0 translate-x-1/2 translate-y-1/2 w-4 h-4 bg-primary border-2 border-white rounded-xs cursor-nwse-resize shadow-md hover:scale-125 transition-transform z-50"
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  </div>
</div>
  );
}
