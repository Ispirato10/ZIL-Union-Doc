import React, { useState } from 'react';
import { Download, Sparkles, FolderDown, FileCheck } from 'lucide-react';
import { DocumentItem, ExportSettings } from '../types';
import { PDFDocument } from 'pdf-lib';
import { SuccessModal } from './SuccessModal';

interface ExportPanelProps {
  documents: DocumentItem[];
  onClearAll: () => void;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({ documents, onClearAll }) => {
  const [settings, setSettings] = useState<ExportSettings>({
    fileName: 'documento_unificado_zil.pdf',
    quality: 'standard',
  });
  const [isMerging, setIsMerging] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [savedFileName, setSavedFileName] = useState('');

  const totalPages = documents.reduce((sum, doc) => sum + doc.pageCount, 0);

  const handleMergeAndSave = async () => {
    if (documents.length === 0) {
      setErrorMessage('Adicione pelo menos um documento para unificar.');
      return;
    }

    setIsMerging(true);
    setErrorMessage('');

    try {
      const mergedPdf = await PDFDocument.create();

      for (const docItem of documents) {
        const sourceDoc = await PDFDocument.load(docItem.arrayBuffer.slice(0));
        const copiedPages = await mergedPdf.copyPages(sourceDoc, sourceDoc.getPageIndices());
        for (const page of copiedPages) {
          mergedPdf.addPage(page);
        }
      }

      const pdfBytes = await mergedPdf.save({
        useObjectStreams: settings.quality === 'compressed',
      });

      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      const finalName = settings.fileName.endsWith('.pdf') ? settings.fileName : `${settings.fileName}.pdf`;

      let savedSuccessfully = false;

      if ('showSaveFilePicker' in window) {
        try {
          const handle = await (window as any).showSaveFilePicker({
            suggestedName: finalName,
            types: [
              {
                description: 'Arquivos PDF',
                accept: { 'application/pdf': ['.pdf'] },
              },
            ],
          });
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          savedSuccessfully = true;
        } catch (err: any) {
          if (err.name !== 'AbortError') {
            downloadBlob(blob, finalName);
            savedSuccessfully = true;
          }
        }
      } else {
        downloadBlob(blob, finalName);
        savedSuccessfully = true;
      }

      if (savedSuccessfully) {
        setSavedFileName(finalName);
        setIsSuccessModalOpen(true);
      }
    } catch (err: any) {
      console.error('Error merging PDFs:', err);
      setErrorMessage(`Erro ao gerar PDF: ${err.message || 'Falha na unificação'}`);
    } finally {
      setIsMerging(false);
    }
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (documents.length === 0) return null;

  return (
    <>
      <div className="glass-accent text-white p-6 transition-all duration-300">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-cyan-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-sky-200 backdrop-blur-md shadow-inner">
              <FolderDown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Unificar e Exportar PDF</h3>
              <p className="text-xs text-blue-100/90">
                Configure o nome e salve seu documento unificado no dispositivo
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-blue-100/90 mb-1.5">
                Nome do Arquivo Final
              </label>
              <input
                type="text"
                value={settings.fileName}
                onChange={(e) => setSettings({ ...settings, fileName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-white placeholder-blue-200/70 focus:outline-none focus:border-sky-300 text-sm shadow-inner"
                placeholder="ex: relatorio_final.pdf"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-blue-100/90 mb-1.5">
                Qualidade / Compressão
              </label>
              <select
                value={settings.quality}
                onChange={(e: any) => setSettings({ ...settings, quality: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/75 backdrop-blur-md border border-white/25 text-white text-sm focus:outline-none focus:border-sky-300"
              >
                <option value="standard">Padrão (Alta Qualidade)</option>
                <option value="compressed">Comprimido (Arquivo Menor)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/15">
            <div className="flex items-center gap-2.5 text-xs text-blue-100/90 tabular-nums">
              <span className="flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-300" /> {documents.length} documentos ({totalPages} páginas)
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" /> Processamento local
              </span>
            </div>

            <button
              onClick={handleMergeAndSave}
              disabled={isMerging || documents.length === 0}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white/20 hover:bg-white/30 border border-white/35 backdrop-blur-md active:scale-95 disabled:opacity-50 text-white font-semibold text-sm shadow-lg shadow-slate-950/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isMerging ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Unificando e salvando...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Unificar e Salvar PDF</span>
                </>
              )}
            </button>
          </div>

          {errorMessage && (
            <div className="mt-4 p-3.5 rounded-xl bg-red-500/25 backdrop-blur-md border border-red-400/35 text-red-100 text-sm flex items-center gap-2.5 animate-fadeIn">
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </div>

      <SuccessModal
        isOpen={isSuccessModalOpen}
        fileName={savedFileName}
        totalPages={totalPages}
        totalDocs={documents.length}
        onClear={() => {
          setIsSuccessModalOpen(false);
          onClearAll();
        }}
        onKeep={() => {
          setIsSuccessModalOpen(false);
        }}
      />
    </>
  );
};
