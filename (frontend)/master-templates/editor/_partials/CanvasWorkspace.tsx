'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import {
  ArrowsOutCardinalIcon,
  ArrowsHorizontalIcon,
  ArrowsVerticalIcon,
  DotsSixVerticalIcon,
  UploadSimpleIcon,
  FilePdfIcon,
  FileImageIcon,
  FileTextIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MarkingTag, MasterDocumentTemplate } from '../../../_components/types';
import { BlankoFileInfo } from './TagListPanel';

interface CanvasWorkspaceProps {
  paperSize: MasterDocumentTemplate['paperSize'];
  orientation: 'landscape' | 'portrait';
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
  const canvasRef = useRef<HTMLDivElement>(null);
  const canvasFileInputRef = useRef<HTMLInputElement>(null);

  const [dragMode, setDragMode] = useState<DragMode>(null);
  const [activeTagId, setActiveTagId] = useState<string | null>(null);
  const [dragStartPos, setDragStartPos] = useState<{ clientX: number; clientY: number } | null>(null);
  const [initialTagState, setInitialTagState] = useState<MarkingTag | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Helper to calculate fit-to-screen zoom based on current workspace container size
  const calculateFitZoom = useCallback(() => {
    if (!workspaceRef.current) return 75;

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
      } else {
        docW = 551;
        docH = 780;
      }
    }

    const clientW = workspaceRef.current.clientWidth || 640;
    const clientH = workspaceRef.current.clientHeight || 580;

    // Adequate padding around the paper sheet
    const paddingX = 48;
    const paddingY = 48;
    const availW = Math.max(200, clientW - paddingX);
    const availH = Math.max(200, clientH - paddingY);

    const scaleX = availW / docW;
    const scaleY = availH / docH;
    const fitScale = Math.min(scaleX, scaleY);
    return Math.min(100, Math.max(40, Math.round(fitScale * 100)));
  }, [paperSize, orientation]);

  // Automatically calculate fit zoom on mount and when orientation/paperSize/fitTrigger changes
  useEffect(() => {
    if (onZoomChange) {
      const timer = setTimeout(() => {
        const fit = calculateFitZoom();
        onZoomChange(fit);
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [orientation, paperSize, fitTrigger, calculateFitZoom, onZoomChange]);

  // Start moving a tag
  const handleStartMove = (tagId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectTag(tagId);
    const tag = markings.find((m) => m.id === tagId);
    if (!tag) return;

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

    setActiveTagId(tagId);
    setDragMode(mode);
    setDragStartPos({ clientX: e.clientX, clientY: e.clientY });
    setInitialTagState({ ...tag });
  };

  // Dragging interaction (Move / Resize)
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragMode || !activeTagId || !dragStartPos || !initialTagState || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const currentScale = zoom / 100;
      const unscaledWidth = rect.width / currentScale;
      const unscaledHeight = rect.height / currentScale;

      const deltaPixelX = (e.clientX - dragStartPos.clientX) / currentScale;
      const deltaPixelY = (e.clientY - dragStartPos.clientY) / currentScale;

      const deltaPercentX = (deltaPixelX / unscaledWidth) * 100;
      const deltaPercentY = (deltaPixelY / unscaledHeight) * 100;

      if (dragMode === 'move') {
        let newX = Math.round(initialTagState.x + deltaPercentX);
        let newY = Math.round(initialTagState.y + deltaPercentY);

        newX = Math.max(0, Math.min(100, newX));
        newY = Math.max(0, Math.min(100, newY));

        onUpdateTag(activeTagId, { x: newX, y: newY });
      } else if (dragMode === 'resize-right') {
        const initW = initialTagState.width || 40;
        let newWidth = Math.round(initW + deltaPercentX * 2);
        newWidth = Math.max(10, Math.min(95, newWidth));
        onUpdateTag(activeTagId, { width: newWidth });
      } else if (dragMode === 'resize-bottom') {
        const initH = initialTagState.height || 6;
        let newHeight = Math.round(initH + deltaPercentY * 2);
        newHeight = Math.max(3, Math.min(30, newHeight));
        onUpdateTag(activeTagId, { height: newHeight });
      } else if (dragMode === 'resize-corner') {
        const initW = initialTagState.width || 40;
        const initH = initialTagState.height || 6;
        let newWidth = Math.round(initW + deltaPercentX * 2);
        let newHeight = Math.round(initH + deltaPercentY * 2);
        newWidth = Math.max(10, Math.min(95, newWidth));
        newHeight = Math.max(3, Math.min(30, newHeight));
        onUpdateTag(activeTagId, { width: newWidth, height: newHeight });
      }
    },
    [dragMode, activeTagId, dragStartPos, initialTagState, onUpdateTag, zoom]
  );

  const handleMouseUp = useCallback(() => {
    setDragMode(null);
    setActiveTagId(null);
    setDragStartPos(null);
    setInitialTagState(null);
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
        const delta = -e.deltaY * 0.6;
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
      onClick={() => onSelectTag(null)}
      onDragOver={handleCanvasDragOver}
      onDragLeave={handleCanvasDragLeave}
      onDrop={handleCanvasDrop}
      className="flex-1 bg-slate-900 flex items-center justify-center p-6 sm:p-10 overflow-auto relative select-none"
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

      {/* Zoom Container */}
      <div
        style={{
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'center center',
          transition: dragMode ? 'none' : 'transform 0.15s ease-out',
        }}
        className="relative"
      >
        {/* PDF Paper Sheet Simulation */}
        <div
          ref={canvasRef}
          className={cn(
            'relative bg-white shadow-2xl rounded-sm border border-slate-300 overflow-hidden flex flex-col justify-between select-none transition-all duration-200',
            orientation === 'landscape'
              ? paperSize === 'F4'
                ? 'w-[840px] h-[551px]'
                : paperSize === 'Letter'
                ? 'w-[713px] h-[551px]'
                : paperSize === 'Legal'
                ? 'w-[890px] h-[551px]'
                : 'w-[780px] h-[551px]'
              : paperSize === 'F4'
              ? 'w-[551px] h-[840px]'
              : paperSize === 'Letter'
              ? 'w-[551px] h-[713px]'
              : paperSize === 'Legal'
              ? 'w-[551px] h-[890px]'
              : 'w-[551px] h-[780px]'
          )}
          style={{
            backgroundImage:
              'radial-gradient(circle, #f1f5f9 1px, transparent 1px), linear-gradient(to right, #fafafa, #ffffff, #fafafa)',
            backgroundSize: '16px 16px',
          }}
        >
          {/* BACKGROUND BLANKO RENDERING */}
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
          ) : markings.length === 0 ? (
            /* EMPTY STATE: INVITING BLANKO UPLOAD DROPZONE WHEN NO TAGS */
            <div
              onClick={(e) => {
                e.stopPropagation();
                canvasFileInputRef.current?.click();
              }}
              className="absolute inset-8 rounded-xl border-2 border-dashed border-slate-300 hover:border-primary/60 bg-slate-50/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center p-6 text-center cursor-pointer z-0 group"
            >
              <div className="w-14 h-14 rounded-2xl bg-white text-primary flex items-center justify-center shadow-md border border-slate-200 group-hover:scale-105 transition-transform mb-3">
                <UploadSimpleIcon size={28} weight="bold" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">
                Latar Belakang Blanko Belum Terpasang
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Klik atau seret file PDF / Gambar sertifikat resmi Anda ke sini untuk dijadikan latar belakang dokumen.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span className="btn !h-7.5 h-7.5 text-xs px-3 shadow-2xs font-semibold">
                  Pilih Berkas Blanko (PDF / Gambar)
                </span>
              </div>
              <span className="text-[10px] text-slate-400 mt-2 font-mono">
                Format: PDF, PNG, JPG, WEBP, SVG
              </span>
            </div>
          ) : (
            /* CLEAN FLOATING PILL WHEN TAGS EXIST: PREVENT OVERLAPPING WITH TAGS */
            <div
              onClick={(e) => {
                e.stopPropagation();
                canvasFileInputRef.current?.click();
              }}
              className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-30 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200/90 shadow-sm flex items-center gap-2 cursor-pointer hover:bg-white hover:border-primary/50 hover:shadow-md transition-all group"
            >
              <UploadSimpleIcon size={13} weight="bold" className="text-primary group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-medium text-slate-600 group-hover:text-slate-900">
                Latar belakang blanko belum terpasang
              </span>
              <span className="text-[10px] font-bold text-primary underline ml-0.5">
                Upload Blanko
              </span>
            </div>
          )}

          {/* Interactive Marking Tags with Width & Height Bounding Boxes */}
          {markings.map((tag) => {
            const isSelected = selectedTagId === tag.id;
            const displayText = showSamplePreview ? tag.sampleValue : tag.tagKey;

            const boxWidth = tag.width ? `${tag.width}%` : 'auto';
            const boxHeight = tag.height ? `${tag.height}%` : 'auto';

            // Alignment inside the bounding box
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

            return (
              <div
                key={tag.id}
                onMouseDown={(e) => handleStartMove(tag.id, e)}
                style={{
                  left: `${tag.x}%`,
                  top: `${tag.y}%`,
                  width: boxWidth,
                  height: boxHeight,
                  transform: 'translate(-50%, -50%)',
                }}
                className={cn(
                  'absolute cursor-move select-none transition-shadow z-20 group',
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

                {/* Tag Content Rendered Inside Bounding Box */}
                <div
                  className={cn(
                    'w-full h-full p-1 flex overflow-hidden',
                    justifyClass,
                    alignClass
                  )}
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
                    className="leading-tight select-none max-w-full truncate"
                  >
                    {displayText}
                  </span>
                </div>

                {/* Floating Info Pill above tag when selected */}
                {isSelected && (
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] font-mono px-2.5 py-0.5 rounded shadow-md flex items-center gap-1.5 whitespace-nowrap pointer-events-none z-40 border border-slate-700">
                    <ArrowsOutCardinalIcon size={11} className="text-primary" />
                    <span className="font-bold text-amber-300">
                      {tag.name || tag.label || tag.tagKey}
                    </span>
                    <span className="text-slate-300">
                      X:{tag.x}% Y:{tag.y}%
                    </span>
                    {tag.width && (
                      <span className="text-sky-300">
                        • L:{tag.width}% {tag.height ? `T:${tag.height}%` : ''}
                      </span>
                    )}
                  </div>
                )}

                {/* RESIZE HANDLES (Visible when selected) */}
                {isSelected && (
                  <>
                    {/* Right Handle: Width Resize */}
                    <div
                      onMouseDown={(e) => handleStartResize(tag.id, 'resize-right', e)}
                      title="Tarik untuk mengatur lebar perataan teks"
                      className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3.5 h-6 bg-white border-2 border-primary rounded-xs cursor-ew-resize flex items-center justify-center shadow-xs hover:scale-110 transition-transform z-40"
                    >
                      <ArrowsHorizontalIcon size={10} className="text-primary" />
                    </div>

                    {/* Bottom Handle: Height Resize */}
                    <div
                      onMouseDown={(e) => handleStartResize(tag.id, 'resize-bottom', e)}
                      title="Tarik untuk mengatur tinggi area penempatan teks"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-6 h-3.5 bg-white border-2 border-primary rounded-xs cursor-ns-resize flex items-center justify-center shadow-xs hover:scale-110 transition-transform z-40"
                    >
                      <ArrowsVerticalIcon size={10} className="text-primary" />
                    </div>

                    {/* Bottom-Right Corner Handle: Both Width & Height */}
                    <div
                      onMouseDown={(e) => handleStartResize(tag.id, 'resize-corner', e)}
                      title="Tarik untuk mengubah lebar & tinggi sekaligus"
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
  );
}
