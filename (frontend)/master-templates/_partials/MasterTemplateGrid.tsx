'use client';

import { useRef, useState } from 'react';
import {
  EyeIcon,
  DotsThreeVerticalIcon,
  PencilIcon,
  TrashSimpleIcon,
  UploadSimpleIcon,
} from '@phosphor-icons/react';
import { cn } from '@/externals/utils/fe';
import ShortAction, { onClickShortAction, typeShortActionState } from '@/externals/components/tables/ShortAction';
import { typeSingleActionTable } from '@/externals/components/tables/Table';
import { MasterDocumentTemplate } from '../../_components/types';

interface MasterTemplateGridProps {
  templates: MasterDocumentTemplate[];
  onUseTemplate: (template: MasterDocumentTemplate) => void;
  onEditTemplate: (template: MasterDocumentTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
  onCreateNewClick: () => void;
}

interface MasterTemplateCardProps {
  template: MasterDocumentTemplate;
  onUseTemplate: (template: MasterDocumentTemplate) => void;
  onEditTemplate: (template: MasterDocumentTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
}

function MasterTemplateCard({
  template,
  onUseTemplate,
  onEditTemplate,
  onDeleteTemplate,
}: MasterTemplateCardProps) {
  const refShortAction = useRef<HTMLDivElement>(null);
  const refBtnAction = useRef<HTMLSpanElement>(null);
  const [actionState, setActionState] = useState<typeShortActionState>({ y: 0, x: 0, show: false });

  const actions: typeSingleActionTable[] = [
    {
      label: 'edit',
      icon: <PencilIcon weight="bold" className="text-base" />,
      onClick: () => onEditTemplate(template),
    },
    {
      label: 'hapus',
      icon: <TrashSimpleIcon weight="bold" className="text-base" />,
      onClick: () => onDeleteTemplate(template.id),
    },
  ];

  return (
    <div className="group bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
      {/* Card Top: Simulated Mini PDF Sheet Preview with Uniform Height */}
      <div className="h-44 bg-slate-50/80 border-b border-slate-100 flex items-center justify-center p-3 shrink-0">
        <div
          className={cn(
            'relative bg-white border border-slate-200 rounded shadow-xs overflow-hidden flex flex-col justify-between p-2 select-none pointer-events-none',
            template.orientation === 'landscape'
              ? 'h-[120px] aspect-[1.414/1]'
              : 'h-[148px] aspect-[1/1.414]'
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

      {/* Card Body: Content & Action Buttons */}
      <div className="p-4 flex flex-col gap-3 bg-white">
        <div>
          <h4 className="text-sm font-bold text-slate-800 line-clamp-1">
            {template.title}
          </h4>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
            <span className="capitalize">
              {template.paperSize} • {template.orientation}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              {template.updatedAt}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          {/* Prominent "Preview" Button on the left with EyeIcon */}
          <button
            type="button"
            onClick={() => onUseTemplate(template)}
            className="btn !h-8 h-8 text-xs px-3.5 flex items-center gap-1.5 shadow-xs font-semibold"
          >
            <EyeIcon size={14} weight="bold" />
            <span>Preview</span>
          </button>

          {/* 3-Dots Dropdown on the right */}
          <span
            ref={refBtnAction}
            className={cn(
              'h-8 w-8 shrink-0 flex items-center justify-center rounded-lg cursor-pointer text-slate-600 hover:bg-slate-100',
              actionState?.show && 'bg-sky-100 text-sky-700'
            )}
            onClick={(event) => {
              event.stopPropagation();
              const btnElement = event.currentTarget;
              setActionState(onClickShortAction(refShortAction, btnElement));
            }}
          >
            <DotsThreeVerticalIcon weight="bold" className="text-base" />
          </span>
        </div>
      </div>

      <ShortAction
        ref={refShortAction}
        actions={actions}
        stateShortAction={[actionState, setActionState]}
      />
    </div>
  );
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
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 p-5 pb-32 overflow-y-auto h-full items-start">
      {templates.map((template) => (
        <MasterTemplateCard
          key={template.id}
          template={template}
          onUseTemplate={onUseTemplate}
          onEditTemplate={onEditTemplate}
          onDeleteTemplate={onDeleteTemplate}
        />
      ))}
    </div>
  );
}
