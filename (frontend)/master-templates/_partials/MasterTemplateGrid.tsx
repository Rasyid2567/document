'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  DotsThreeVerticalIcon,
  PencilIcon,
  TrashSimpleIcon,
  UploadSimpleIcon,
  PrinterIcon,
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
      label: 'Preview & Cetak',
      icon: <PrinterIcon weight="bold" className="text-base" />,
      onClick: () => onUseTemplate(template),
    },
    {
      label: 'edit',
      icon: <PencilIcon weight="bold" className="text-base" />,
      href: `/document/master-templates/editor?id=${template.id}`,
    },
    {
      label: 'hapus',
      icon: <TrashSimpleIcon weight="bold" className="text-base" />,
      onClick: () => onDeleteTemplate(template.id),
    },
  ];

  return (
    <div className="group bg-white rounded-xl border border-slate-200 hover:border-slate-300/90 transition-colors duration-200 flex flex-col">
      {/* Card Top: Simulated Mini PDF Sheet Preview with Uniform Height */}
      <div className="relative h-40 bg-slate-50/70 group-hover:bg-slate-100/80 rounded-t-xl border-b border-slate-100 flex items-center justify-center p-3 shrink-0 transition-colors duration-200">
        {/* 3-Dots Dropdown on the Top-Right (Circular button without shadow) */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <span
            ref={refBtnAction}
            className={cn(
              'h-7 w-7 shrink-0 flex items-center justify-center rounded-full transition-colors',
              actionState?.show
                ? 'bg-sky-100 text-sky-700'
                : 'bg-white/80 hover:bg-white text-slate-600 hover:text-black cursor-pointer border border-slate-200/70'
            )}
            onClick={(event) => {
              event.stopPropagation();
              const btnElement = event.currentTarget;
              setActionState(onClickShortAction(refShortAction, btnElement));
            }}
            title="Opsi Template"
          >
            <DotsThreeVerticalIcon weight="bold" className="text-base" />
          </span>
        </div>

        {/* Mini Sheet Preview (Gambar preview - satu-satunya pemicu modal) */}
        <div
          onClick={() => onUseTemplate(template)}
          className={cn(
            'relative bg-white border border-slate-200 rounded shadow-xs overflow-hidden flex flex-col justify-between p-2 cursor-pointer transition-transform duration-200 ease-out hover:scale-105',
            template.orientation === 'landscape'
              ? 'h-[102px] aspect-[1.414/1]'
              : 'h-[126px] aspect-[1/1.414]'
          )}
          title={`Klik untuk pratinjau: ${template.title}`}
        >
          {/* Mini Frame */}
          <div className="absolute inset-1 border border-slate-200 rounded" />

          {/* Mini Header */}
          <div className="text-center opacity-40 leading-tight">
            <div className="text-[6px] font-bold text-slate-700">PEMERINTAH PROVINSI</div>
            <div className="text-[7px] font-bold text-slate-900">SMK TEKNOLOGI INFORMASI</div>
          </div>

          {/* Mini Tag Placeholders */}
          <div className="space-y-0.5 text-center my-auto">
            <div className="inline-block bg-blue-50 text-blue-700 text-[7px] font-bold px-1.5 py-0.5 rounded border border-blue-200/60 max-w-full truncate">
              {template.markings[0]?.tagKey || '{{nama}}'}
            </div>
            <div className="text-[6px] text-slate-400">
              {template.markings.length} tag dinamis
            </div>
          </div>

          {/* Mini Footer */}
          <div className="flex justify-between text-[5px] text-slate-400 px-1 opacity-50">
            <span>Kepala Sekolah</span>
            <span>Waka Kurikulum</span>
          </div>
        </div>
      </div>

      {/* Card Body: Content (Nama template berupa Link untuk open in new tab & background putih tetap) */}
      <div className="p-3.5 flex flex-col bg-white rounded-b-xl">
        <div
          className="text-[13px] font-bold text-slate-800"
          title={template.title}
        >
          {template.title}
        </div>
        <div className="text-xs text-slate-400 mt-1">
          <span className="capitalize text-slate-500 font-medium text-[11px]">
            {template.paperSize} • {template.orientation}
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
          Buat template master dokumen dengan atau tanpa blanko dan atur posisi tag dinamis.
        </p>
        <Link
          href="/document/master-templates/editor"
          className="btn text-xs py-2 px-4 flex items-center gap-1.5 shadow-xs"
        >
          <UploadSimpleIcon size={15} weight="bold" />
          <span>Tambah Master Dokumen</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-5 pb-32">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-start">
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
    </div>
  );
}
