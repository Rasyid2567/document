'use client';

import {
  UploadSimpleIcon,
  PencilSimpleIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import { MasterDocumentTemplate } from '../../_components/types';

interface MasterTemplateGridProps {
  templates: MasterDocumentTemplate[];
  onUseTemplate: (template: MasterDocumentTemplate) => void;
  onEditTemplate: (template: MasterDocumentTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
  onCreateNewClick: () => void;
}

export default function MasterTemplateGrid({
  templates,
  onUseTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onCreateNewClick,
}: MasterTemplateGridProps) {
  if (templates.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 border border-blue-200">
          <UploadSimpleIcon size={28} />
        </div>
        <h4 className="text-sm font-bold text-slate-700">Belum Ada Master Dokumen</h4>
        <p className="text-xs text-slate-400 max-w-sm mt-1 mb-4">
          Buat template master dokumen dengan mengunggah PDF blanko dan mengatur posisi tag dinamis.
        </p>
        <button
          onClick={onCreateNewClick}
          className="btn text-xs py-2 px-4 flex items-center gap-1.5 shadow-xs"
        >
          <UploadSimpleIcon size={15} weight="bold" />
          <span>Tambah Master Dokumen</span>
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-5 overflow-y-auto h-full">
      {templates.map((template) => (
        <div
          key={template.id}
          className="group bg-white rounded-xl border border-slate-200/90 hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden"
        >
          {/* Card Top: Simulated Mini PDF Sheet Preview */}
          <div className="p-4 bg-slate-50/80 border-b border-slate-100 flex items-center justify-center">
            <div
              className={cn(
                'relative bg-white border border-slate-200 rounded shadow-xs overflow-hidden flex flex-col justify-between p-2 select-none pointer-events-none group-hover:scale-101 transition-transform duration-200',
                template.orientation === 'landscape'
                  ? 'w-full max-w-[280px] aspect-[1.414/1]'
                  : 'w-[180px] aspect-[1/1.414]'
              )}
            >
              {/* Mini Frame */}
              <div className="absolute inset-1 border border-slate-200 rounded" />

              {/* Mini Header */}
              <div className="text-center opacity-40">
                <div className="text-[6px] font-bold text-slate-700">PEMERINTAH PROVINSI</div>
                <div className="text-[7px] font-bold text-slate-900">SMK TEKNOLOGI INFORMASI</div>
              </div>

              {/* Mini Tag Placeholders */}
              <div className="space-y-0.5 text-center my-auto">
                <div className="inline-block bg-blue-50 text-blue-700 text-[8px] font-bold px-1.5 py-0.2 rounded border border-blue-200/60">
                  {template.markings[0]?.tagKey || '{{nama}}'}
                </div>
                <div className="text-[6px] text-slate-400">
                  {template.markings.length} tag dinamis terpasang
                </div>
              </div>

              {/* Mini Footer */}
              <div className="flex justify-between text-[5px] text-slate-400 px-1 opacity-50">
                <span>Kepala Sekolah</span>
                <span>Waka Kurikulum</span>
              </div>
            </div>
          </div>

          {/* Card Middle: Content & Metadata */}
          <div className="p-4 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                  {template.category}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {template.paperSize} • {template.orientation}
                </span>
              </div>

              <h4 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-primary transition-colors">
                {template.title}
              </h4>
              <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                {template.description}
              </p>
            </div>

            {/* Dynamic Tags Preview */}
            <div className="mt-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1 flex-wrap">
                {template.markings.slice(0, 4).map((tag) => (
                  <span
                    key={tag.id}
                    className="text-[9px] font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded"
                  >
                    {tag.tagKey}
                  </span>
                ))}
                {template.markings.length > 4 && (
                  <span className="text-[9px] text-slate-400 font-semibold">
                    +{template.markings.length - 4} lainnya
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 mt-3 pt-2">
                <span>Diperbarui: {template.updatedAt}</span>
                <span>{template.usageCount}× Digunakan</span>
              </div>
            </div>
          </div>

          {/* Card Bottom: Action Buttons */}
          <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEditTemplate(template)}
                title="Edit Posisi Marking"
                className="btn-flat text-xs py-1.5 px-2.5 flex items-center gap-1 text-slate-700 hover:bg-slate-200/80"
              >
                <PencilSimpleIcon size={14} />
                <span>Marking</span>
              </button>

              <button
                type="button"
                onClick={() => onDeleteTemplate(template.id)}
                title="Hapus Master Template"
                className="p-1.5 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
              >
                <TrashIcon size={15} />
              </button>
            </div>

            {/* Prominent "Gunakan" Button */}
            <button
              type="button"
              onClick={() => onUseTemplate(template)}
              className="btn text-xs py-1.5 px-3.5 flex items-center gap-1.5 shadow-xs font-semibold"
            >
              <UploadSimpleIcon size={14} weight="bold" />
              <span>Gunakan</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
