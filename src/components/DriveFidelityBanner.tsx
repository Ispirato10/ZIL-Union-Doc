import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Cloud, FileText, RefreshCw, ShieldCheck, X } from 'lucide-react';

interface DriveFidelityBannerProps {
  hasWordFiles: boolean;
  hasLocalWordFiles: boolean;
  isDriveConnected: boolean;
  isDismissed: boolean;
  isReconverting: boolean;
  isLoggingIn?: boolean;
  onDismiss: () => void;
  onGoogleLogin: () => void;
  onReconvertWithDrive: () => void;
}

export const DriveFidelityBanner: React.FC<DriveFidelityBannerProps> = ({
  hasWordFiles,
  hasLocalWordFiles,
  isDriveConnected,
  isDismissed,
  isReconverting,
  isLoggingIn = false,
  onDismiss,
  onGoogleLogin,
  onReconvertWithDrive,
}) => {
  // Show either:
  // 1) Word file attached & Drive NOT connected (and not dismissed)
  // 2) Drive IS connected & there are Word files that were previously converted locally
  const shouldShowConnectPrompt = hasWordFiles && !isDriveConnected && !isDismissed;
  const shouldShowReconvertPrompt = isDriveConnected && hasLocalWordFiles;

  const isVisible = shouldShowConnectPrompt || shouldShowReconvertPrompt;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface p-5 sm:p-6"
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-blue-400/20 dark:bg-blue-500/20 blur-3xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Left Creative Visual + Message */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Mini Pipeline Visual */}
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl glass-control shrink-0">
                <div className="flex flex-col items-center">
                  <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 mt-0.5">DOCX</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <div className="flex flex-col items-center">
                  <Cloud className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">Drive</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <div className="flex flex-col items-center">
                  <FileText className="w-5 h-5 text-red-500 dark:text-red-400" />
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 mt-0.5">PDF 100%</span>
                </div>
              </div>

              <div className="space-y-1">
                {shouldShowConnectPrompt ? (
                  <>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Quer seu arquivo Word com fidelidade de gráfica? Conecte o Google Drive
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                      Identificamos um documento <strong className="font-semibold text-slate-800 dark:text-slate-100">.doc / .docx</strong>. Ao conectar sua conta Google, convertemos na nuvem preservando cabeçalhos, rodapés, tabelas e margens exatas — e apagamos o arquivo temporário logo em seguida para não ocupar seu espaço.
                    </p>
                  </>
                ) : (
                  <>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Google Drive conectado! Eleve a fidelidade dos arquivos Word já anexados
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                      Você possui documentos Word convertidos no modo local. Clique ao lado para reconvertê-los agora pela nuvem do Google Drive com precisão total de margens, cabeçalhos e fontes.
                    </p>
                  </>
                )}

                <div className="flex items-center gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Limpeza automática via files.delete após gerar o PDF</span>
                </div>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {shouldShowConnectPrompt ? (
                <>
                  <button
                    onClick={onGoogleLogin}
                    disabled={isLoggingIn}
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-60 disabled:cursor-wait transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                    <span>{isLoggingIn ? 'Conectando...' : 'Conectar Google Drive'}</span>
                  </button>

                  <button
                    onClick={onDismiss}
                    className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Continuar no modo local"
                    aria-label="Fechar aviso"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={onReconvertWithDrive}
                  disabled={isReconverting}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${isReconverting ? 'animate-spin' : ''}`} />
                  <span>{isReconverting ? 'Reconvertendo...' : 'Reconverter com Fidelidade Máxima'}</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
