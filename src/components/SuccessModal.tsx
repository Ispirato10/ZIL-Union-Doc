import React from 'react';
import { CheckCircle2, Sparkles, Trash2, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SuccessModalProps {
  isOpen: boolean;
  fileName: string;
  totalPages: number;
  totalDocs: number;
  onClear: () => void;
  onKeep: () => void;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  isOpen,
  fileName,
  totalPages,
  totalDocs,
  onClear,
  onKeep,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative w-full max-w-md glass-modal p-6 sm:p-8 text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden rounded-3xl border border-white/30 dark:border-slate-700/60"
        >
          {/* Ambient glow */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-5 shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Sucesso Total
            </div>

            <h3 className="text-xl font-bold tracking-tight mb-2">
              PDF Unificado com Sucesso!
            </h3>

            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
              O arquivo <span className="font-semibold text-slate-800 dark:text-slate-100">"{fileName}"</span> foi gerado e salvo no seu dispositivo contendo <span className="font-semibold">{totalDocs} documentos</span> ({totalPages} páginas).
            </p>

            <div className="w-full p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 mb-6 text-left space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-500" /> Documentos Unificados:
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{totalDocs}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Total de Páginas A4:
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{totalPages}</span>
              </div>
            </div>

            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-4">
              Deseja limpar os arquivos atuais da tela para iniciar um novo projeto?
            </p>

            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                onClick={onClear}
                className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Trash2 className="w-4 h-4" /> Sim, limpar
              </button>
              <button
                onClick={onKeep}
                className="px-4 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm transition-all cursor-pointer"
              >
                Não, manter
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
