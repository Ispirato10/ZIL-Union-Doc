import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { FileDropzone } from './components/FileDropzone';
import { DocumentList } from './components/DocumentList';
import { ExportPanel } from './components/ExportPanel';
import { QuickHelpModal } from './components/QuickHelpModal';
import { DriveFidelityBanner } from './components/DriveFidelityBanner';
import { DocumentItem } from './types';
import { FileStack, AlertCircle } from 'lucide-react';
import { initAuth, googleSignIn, logout } from './utils/googleAuth';
import { convertDocxToPdfWithDrive } from './utils/googleDriveConverter';

export default function App() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isDriveBannerDismissed, setIsDriveBannerDismissed] = useState<boolean>(false);
  const [hasDetectedDocxInSession, setHasDetectedDocxInSession] = useState<boolean>(false);
  const [isReconverting, setIsReconverting] = useState<boolean>(false);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');

  const driveBannerRef = useRef<HTMLDivElement>(null);
  const documentListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => setUserEmail(user.email || 'Conectado'),
      () => setUserEmail(null)
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    if (isLoggingIn) return;
    setAuthError('');
    setIsLoggingIn(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setUserEmail(res.user.email || 'Conectado');
        setIsDriveBannerDismissed(false);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Não foi possível conectar ao Google Drive. Verifique se pop-ups estão liberados e tente novamente.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await logout();
    setUserEmail(null);
  };

  const handleAddDocuments = (newDocs: DocumentItem[]) => {
    setDocuments((prev) => [...prev, ...newDocs]);

    // Smooth scroll based on Google Drive connection status
    setTimeout(() => {
      if (!userEmail) {
        driveBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        documentListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 200);
  };

  const handleDocxDetected = () => {
    setHasDetectedDocxInSession(true);
    setIsDriveBannerDismissed(false);
  };

  const handleRemoveDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleClearAll = () => {
    setDocuments([]);
    setHasDetectedDocxInSession(false);
  };

  const handleMoveDocument = (docId: string, direction: 'up' | 'down') => {
    const index = documents.findIndex((d) => d.id === docId);
    if (index === -1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= documents.length) return;

    const newDocs = [...documents];
    const [movedItem] = newDocs.splice(index, 1);
    newDocs.splice(targetIndex, 0, movedItem);

    setDocuments(newDocs);
  };

  const handleReorderDocuments = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= documents.length ||
      toIndex >= documents.length ||
      fromIndex === toIndex
    ) {
      return;
    }

    const newDocs = [...documents];
    const [movedItem] = newDocs.splice(fromIndex, 1);
    newDocs.splice(toIndex, 0, movedItem);
    setDocuments(newDocs);
  };

  const handleReconvertWithDrive = async () => {
    if (!userEmail || isReconverting) return;

    setIsReconverting(true);
    setAuthError('');

    try {
      const updatedDocs = await Promise.all(
        documents.map(async (doc) => {
          if (doc.type === 'pdf' || doc.convertedViaDrive) {
            return doc;
          }

          const rawBuffer = await doc.file.arrayBuffer();
          const converted = await convertDocxToPdfWithDrive(doc.file, rawBuffer);
          return {
            ...doc,
            arrayBuffer: converted.pdfArrayBuffer,
            pageCount: converted.pageCount,
            firstPageThumbnail: converted.firstPageThumbnail,
            convertedViaDrive: converted.usedDrive,
          };
        })
      );
      setDocuments(updatedDocs);
    } catch (err: any) {
      setAuthError('Falha ao reconverter documentos via Google Drive.');
    } finally {
      setIsReconverting(false);
    }
  };

  const totalPagesCount = documents.reduce((sum, d) => sum + d.pageCount, 0);
  const hasWordFiles =
    hasDetectedDocxInSession || documents.some((d) => d.type === 'doc' || d.type === 'docx');
  const hasLocalWordFiles = documents.some(
    (d) => (d.type === 'doc' || d.type === 'docx') && !d.convertedViaDrive
  );

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-br from-slate-100 via-sky-50/70 to-indigo-100/70 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/80 text-slate-900 dark:text-slate-100 transition-colors overflow-x-hidden">
      {/* Ambient Atmospheric Orbs for Glassmorphism Refraction */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-36 -left-24 w-[28rem] h-[28rem] rounded-full bg-sky-300/35 dark:bg-blue-600/20 blur-3xl" />
        <div className="absolute top-1/3 -right-28 w-[30rem] h-[30rem] rounded-full bg-indigo-300/30 dark:bg-indigo-600/18 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-[26rem] h-[26rem] rounded-full bg-cyan-200/35 dark:bg-cyan-500/12 blur-3xl" />
      </div>

      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenHelp={() => setIsHelpOpen(true)}
        totalDocs={documents.length}
        totalPages={totalPagesCount}
        userEmail={userEmail}
        isLoggingIn={isLoggingIn}
        onGoogleLogin={handleGoogleLogin}
        onGoogleLogout={handleGoogleLogout}
      />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {documents.length === 0 && !hasDetectedDocxInSession && (
          <div className="text-center max-w-2xl mx-auto pt-4 pb-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mb-3 text-balance">
              Una múltiplos PDFs e documentos Word com fidelidade máxima
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-base">
              Envie quantos arquivos quiser ao mesmo tempo, reorganize a ordem arrastando os cartões e exporte um PDF unificado com facilidade.
            </p>
          </div>
        )}

        {authError && (
          <div className="glass-surface p-3.5 rounded-2xl border-red-300/70 dark:border-red-800/70 text-red-700 dark:text-red-300 text-sm flex items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-2 relative z-10">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{authError}</span>
            </div>
            <button
              onClick={() => setAuthError('')}
              className="relative z-10 text-xs font-semibold hover:underline shrink-0 cursor-pointer"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Dropzone for multi-file upload with energy & smoke progress */}
        <FileDropzone
          onAddDocuments={handleAddDocuments}
          isDriveConnected={!!userEmail}
          onDocxDetected={handleDocxDetected}
        />

        {/* Creative notice when DOC/DOCX is attached and Google Drive is not connected */}
        <div ref={driveBannerRef}>
          <DriveFidelityBanner
            hasWordFiles={hasWordFiles}
            hasLocalWordFiles={hasLocalWordFiles}
            isDriveConnected={!!userEmail}
            isDismissed={isDriveBannerDismissed}
            isReconverting={isReconverting}
            isLoggingIn={isLoggingIn}
            onDismiss={() => setIsDriveBannerDismissed(true)}
            onGoogleLogin={handleGoogleLogin}
            onReconvertWithDrive={handleReconvertWithDrive}
          />
        </div>

        {/* Document Sequence List */}
        <div ref={documentListRef}>
          <DocumentList
            documents={documents}
            onRemoveDocument={handleRemoveDocument}
            onClearAll={handleClearAll}
            onMoveDocument={handleMoveDocument}
            onReorderDocuments={handleReorderDocuments}
          />
        </div>

        {/* Export / Merge Panel */}
        <ExportPanel documents={documents} onClearAll={handleClearAll} />
      </main>

      {/* Footer */}
      <footer className="relative z-10 glass-header border-t py-6 text-center text-xs text-slate-600 dark:text-slate-400 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileStack className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">Zil Union Doc</span>
            <span>· Conversão via Google Drive e Local</span>
          </div>
          <p>© {new Date().getFullYear()} Zil Union Doc. Todos os direitos reservados.</p>
        </div>
      </footer>

      {/* Quick Help Modal */}
      <QuickHelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}
