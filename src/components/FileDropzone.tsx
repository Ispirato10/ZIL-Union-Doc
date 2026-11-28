import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Plus, AlertCircle, Cloud } from 'lucide-react';
import { DocumentItem } from '../types';
import { parsePdfFile } from '../utils/pdfHelper';
import { convertDocxToPdfWithDrive } from '../utils/googleDriveConverter';
import { ConversionEnergyOverlay } from './ConversionEnergyOverlay';
import { DocMatrixRain } from './DocMatrixRain';

interface FileDropzoneProps {
  onAddDocuments: (newDocs: DocumentItem[]) => void;
  isDriveConnected: boolean;
  onDocxDetected?: () => void;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  onAddDocuments,
  isDriveConnected,
  onDocxDetected,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [targetPercent, setTargetPercent] = useState(0);
  const [displayPercent, setDisplayPercent] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [currentFileName, setCurrentFileName] = useState('');
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  const [isConvertingWord, setIsConvertingWord] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Smoothly interpolate displayed percentage toward targetPercent
  useEffect(() => {
    if (!isLoading) {
      setDisplayPercent(0);
      setTargetPercent(0);
      return;
    }

    const timer = window.setInterval(() => {
      setDisplayPercent((prev) => {
        if (prev < targetPercent) {
          const step = Math.max(1, Math.ceil((targetPercent - prev) * 0.25));
          return Math.min(targetPercent, prev + step);
        }
        return prev;
      });
    }, 35);

    return () => window.clearInterval(timer);
  }, [isLoading, targetPercent]);

  const processFiles = async (files: FileList | File[]) => {
    setErrorMessage('');
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setIsLoading(true);
    setTotalFiles(fileArray.length);
    setCurrentFileIndex(0);
    setDisplayPercent(0);
    setTargetPercent(5);

    const newDocs: DocumentItem[] = [];
    let detectedWord = false;

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const ext = file.name.split('.').pop()?.toLowerCase();

      if (!['pdf', 'doc', 'docx'].includes(ext || '')) {
        setErrorMessage(`O arquivo "${file.name}" não é suportado. Use apenas PDF, DOC ou DOCX.`);
        continue;
      }

      const isWord = ext === 'doc' || ext === 'docx';
      if (isWord && !detectedWord) {
        detectedWord = true;
        onDocxDetected?.();
      }

      setCurrentFileIndex(i);
      setCurrentFileName(file.name);
      setIsConvertingWord(isWord);
      setTargetPercent(Math.round((i / fileArray.length) * 100) + 5);
      setLoadingMessage(`Processando ${file.name}...`);

      try {
        const arrayBuffer = await file.arrayBuffer();
        let pdfBuffer = arrayBuffer;
        let pageCount = 0;
        let firstPageThumbnail = '';
        let convertedViaDrive = false;
        const docType: 'pdf' | 'doc' | 'docx' = ext === 'pdf' ? 'pdf' : ext === 'doc' ? 'doc' : 'docx';

        const fileBasePercent = (i / fileArray.length) * 100;
        const fileSlice = 100 / fileArray.length;

        if (isWord) {
          const converted = await convertDocxToPdfWithDrive(
            file,
            arrayBuffer,
            (filePercent, stage) => {
              const overall = Math.min(99, Math.round(fileBasePercent + (filePercent / 100) * fileSlice));
              setTargetPercent(overall);
              setLoadingMessage(stage);
            }
          );
          pdfBuffer = converted.pdfArrayBuffer;
          pageCount = converted.pageCount;
          firstPageThumbnail = converted.firstPageThumbnail;
          convertedViaDrive = converted.usedDrive;
        } else {
          setLoadingMessage(`Lendo páginas e gerando miniatura de ${file.name}...`);
          setTargetPercent(Math.round(fileBasePercent + fileSlice * 0.45));
          const parsed = await parsePdfFile(arrayBuffer);
          pageCount = parsed.pageCount;
          firstPageThumbnail = parsed.firstPageThumbnail;
          setTargetPercent(Math.round(fileBasePercent + fileSlice * 0.95));
        }

        const docId = `doc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

        const docItem: DocumentItem = {
          id: docId,
          name: file.name,
          file,
          type: docType,
          pageCount,
          size: file.size,
          arrayBuffer: pdfBuffer,
          firstPageThumbnail,
          convertedViaDrive: isWord ? convertedViaDrive : undefined,
          batchDelayIndex: newDocs.length,
        };

        newDocs.push(docItem);
      } catch (err: any) {
        console.error('Error processing file:', err);
        setErrorMessage(`Erro ao processar ${file.name}: ${err.message || 'Formato inválido'}`);
      }
    }

    if (newDocs.length > 0) {
      setTargetPercent(100);
      setDisplayPercent(100);
      setLoadingMessage('Arquivos prontos!');
      await new Promise((resolve) => setTimeout(resolve, 260));
      onAddDocuments(newDocs);
    }

    setIsLoading(false);
    setIsConvertingWord(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isLoading && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isLoading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
        className={`glass-surface p-3 sm:p-4 transition-all duration-300 group ${
          isLoading
            ? 'cursor-wait'
            : isDragging
            ? 'cursor-pointer scale-[1.01] ring-2 ring-blue-500/40'
            : 'cursor-pointer hover:shadow-xl'
        }`}
      >
        <div
          className={`relative z-10 border-2 border-dashed rounded-2xl p-6 sm:p-10 text-center transition-colors overflow-hidden ${
            isLoading
              ? 'border-blue-400/60 dark:border-blue-500/50 bg-blue-50/20 dark:bg-blue-950/20'
              : isDragging
              ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/30'
              : 'border-slate-300/75 dark:border-slate-600/65 group-hover:border-blue-500/80 dark:group-hover:border-blue-400/80'
          }`}
        >
          {/* Creative Matrix Rain of Mini PDF & DOC Icons */}
          <DocMatrixRain isDragging={isDragging} isPaused={isLoading} />

          {isLoading ? (
            <div className="relative z-10">
              <ConversionEnergyOverlay
                percent={displayPercent}
                stageMessage={loadingMessage}
                currentFileName={currentFileName}
                currentFileIndex={currentFileIndex}
                totalFiles={totalFiles}
                isConvertingWord={isConvertingWord}
              />
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-2xl glass-control text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Upload className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
                Arraste múltiplos arquivos PDF, DOC ou DOCX aqui
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-5 max-w-md">
                {isDriveConnected
                  ? 'Google Drive conectado: conversão de Word para PDF com fidelidade máxima na nuvem.'
                  : 'Envie vários arquivos simultaneamente. Documentos Word são convertidos automaticamente para PDF.'}
              </p>
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-medium text-sm shadow-lg shadow-blue-500/25 group-hover:bg-blue-700 transition-colors">
                <Plus className="w-4 h-4" /> Selecionar Arquivos
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-6 text-xs text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-red-500" /> PDF
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-500" /> DOC e DOCX
                </span>
                {isDriveConnected && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                      <Cloud className="w-4 h-4" /> Google Drive Ativo
                    </span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};
