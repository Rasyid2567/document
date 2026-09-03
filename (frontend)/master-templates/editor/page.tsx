'use client';

import { Suspense } from 'react';
import MasterTemplateEditor from './_partials/MasterTemplateEditor';
import Loading from '@/externals/components/Loading';

export default function MasterTemplateEditorPage() {
  return (
    <Suspense fallback={<Loading className="h-screen w-screen" />}>
      <MasterTemplateEditor />
    </Suspense>
  );
}
