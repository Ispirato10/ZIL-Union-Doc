import React, { useEffect } from 'react';
import {
  X,
  FileText,
  Layers,
  Download,
  Cloud,
  ShieldCheck,
  GripVertical,
} from 'lucide-react';

interface QuickHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickHelpModal: React.FC<QuickHelpModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-help-title"
    >
      <div
        className="glass-modal w-full max-w-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-slate-700/70">
          <div>
            <h3
              id="quick-help-title"
              className="font-bold text-lg text-slate-900 dark:text-slate-100"
            >
              Como usar o Zil Union Doc
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Guia rápido de conversão, organização e exportação de documentos
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl glass-control text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
            aria-label="Fechar ajuda"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="relative z-10 p-6 overflow-auto space-y-6 text-sm text-slate-700 dark:text-slate-300">
          {/* Step 1 */}
          <div className="flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl glass-control text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 font-bold tabular-nums">
              1
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Envie vários arquivos PDF, DOC ou DOCX juntos</span>
              </h4>
              <p className="leading-relaxed">
                Arraste ou selecione múltiplos arquivos de uma só vez, misturando PDFs e documentos Word. Durante o envio, você acompanha o progresso em percentual em tempo real até os arquivos surgirem na lista.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl glass-control text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 font-bold tabular-nums">
              2
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Cloud className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Fidelidade máxima para DOC e DOCX via Google Drive</span>
              </h4>
              <p className="leading-relaxed">
                Sem conexão, os arquivos Word são convertidos localmente no navegador. Ao clicar em <strong className="font-semibold text-slate-900 dark:text-slate-100">Conectar Google Drive</strong>, a conversão preserva cabeçalhos, rodapés, margens, tabelas e fontes com precisão total — e também é possível reconverter arquivos já anexados em um clique.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl glass-control text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0 font-bold tabular-nums">
              3
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Organize a ordem de união pela miniatura</span>
              </h4>
              <p className="leading-relaxed">
                Cada item mostra a miniatura da primeira página, a quantidade de páginas e o tamanho do arquivo. Use o ícone <GripVertical className="inline w-3.5 h-3.5 text-slate-400" /> para arrastar e soltar os cartões ou utilize as setas para definir a sequência final, além de poder remover qualquer documento da fila.
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl glass-control text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0 font-bold tabular-nums">
              4
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Download className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Personalize o nome e salve na pasta desejada</span>
              </h4>
              <p className="leading-relaxed">
                Edite o nome do arquivo final, escolha entre qualidade padrão ou comprimida e clique em <strong className="font-semibold text-slate-900 dark:text-slate-100">Unificar e Salvar PDF</strong>. Em navegadores compatíveis, você escolhe diretamente a pasta no seu dispositivo onde deseja salvar o resultado.
              </p>
            </div>
          </div>

          {/* Privacy & Drive Cleanup Notice */}
          <div className="p-4 rounded-xl glass-card-item text-xs text-slate-700 dark:text-slate-300 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 relative z-10" />
            <p className="leading-relaxed relative z-10">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">Privacidade e espaço zero no Drive:</strong> A unificação de PDFs ocorre diretamente no seu navegador. Quando você usa o Google Drive para converter um arquivo DOC/DOCX, o arquivo temporário é removido automaticamente logo após gerar o PDF, sem ocupar espaço na sua conta.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 px-6 py-4 border-t border-slate-200/70 dark:border-slate-700/70 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors shadow-sm cursor-pointer"
          >
            Entendido, Começar
          </button>
        </div>
      </div>
    </div>
  );
};
