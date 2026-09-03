'use client';

import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ContextGlobal } from '@/externals/components/ContextGlobal';
import { ToastContainer } from 'react-toastify';
import Loading from '@/externals/components/Loading';
import PeriodWarning from '@/internals/components/PeriodWarning';
import 'react-toastify/dist/ReactToastify.css';

export const dummyUser: typeUserAuthed = {
  id: 1,
  username: 'admin_document',
  name: 'Administrator Dokumen',
  user_type: 'Admin',
  authStatus: 'authed',
  roles: {
    document: {
      user_role_id: 1,
      user_id: 1,
      role_id: 1,
      name: 'Super Admin',
      permissions: {
        'crud@all': ['read', 'write', 'delete'],
      },
    },
  },
};

export const ContextApp = createContext({} as {
  ca: (rules?: Record<string, string[]>) => string;
});

export function useContextApp() {
  return useContext(ContextApp);
}

export default function DocumentLayout({ children }: { children: ReactNode }) {
  const pathName = usePathname();
  const [UserAuthed, setUserAuthed] = useState<typeUserAuthed>({});
  const [StatusCode, setStatusCode] = useState(200);

  useEffect(() => {
    setUserAuthed(dummyUser);
    sessionStorage.setItem('userAuthed', JSON.stringify(dummyUser));
  }, []);

  useEffect(() => {
    if ([200, 202, 422].includes(StatusCode)) setStatusCode(200);
  }, [pathName]);

  if (typeof window !== 'undefined') {
    window.__app = { ...(window.__app ?? {}), appCode: 'document' };
  }

  const ca = () => 'read,write,delete';

  return (
    <ContextGlobal.Provider value={{ UserAuthed, setUserAuthed, StatusCode, setStatusCode }}>
      <ContextApp.Provider value={{ ca }}>
        <PeriodWarning UserAuthed={UserAuthed} />
        <main className="h-screen w-screen overflow-hidden bg-slate-100 flex flex-col antialiased select-none text-slate-800">
          {UserAuthed?.authStatus && [200, 202, 422].includes(StatusCode) ? (
            children
          ) : (
            <Loading statusCode={UserAuthed?.authStatus ? StatusCode : undefined} className="h-screen" />
          )}
        </main>
        <ToastContainer position="bottom-right" autoClose={3000} theme="colored" />
      </ContextApp.Provider>
    </ContextGlobal.Provider>
  );
}
