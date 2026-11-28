import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Trash2, Layers, ArrowUp, ArrowDown, GripVertical, Cloud, Monitor } from 'lucide-react';
import { DocumentItem } from '../types';

interface DocumentListProps {
  documents: DocumentItem[];
  onRemoveDocument: (docId: string) => void;
  onClearAll: () => void;
  onMoveDocument: (docId: string, direction: 'up' | 'down') => void;
  onReorderDocuments: (fromIndex: number, toIndex: number) => void;
}

export const DocumentList: React.FC<DocumentListProps> = ({
  documents,
  onRemoveDocument,
  onClearAll,
  onMoveDocument,
  onReorderDocuments,
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  if (documents.length === 0) return null;

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      onReorderDocuments(draggedIndex, dropIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="glass-surface p-5 sm:p-6">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
              Sequência de União de Arquivos ({documents.length})
            </h3>
          </div>
          <button
            onClick={onClearAll}
            className="text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-500/10 cursor-pointer"
          >
            Remover Todos
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 mb-5">
          Arraste os cartões ou use as setas para definir a ordem exata no PDF unificado. Cada miniatura exibe a primeira página.
        </p>

        <div className="space-y-3">
          <AnimatePresence initial={true} mode="popLayout">
            {documents.map((doc, index) => {
              const staggerDelay = Math.min((doc.batchDelayIndex ?? 0) * 0.09, 0.72);
              const isBeingDragged = draggedIndex === index;
              const isDropTarget = dragOverIndex === index;

              return (
                <motion.div
                  key={doc.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.94, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.92, y: -10, transition: { duration: 0.18 } }}
                  transition={{
                    delay: staggerDelay,
                    type: 'spring',
                    stiffness: 340,
                    damping: 26,
                    layout: { duration: 0.22 },
                  }}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e: any) => handleDragOver(e, index)}
                  onDrop={(e: any) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`glass-card-item flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 transition-all gap-4 cursor-grab active:cursor-grabbing ${
                    isBeingDragged
                      ? 'opacity-50 ring-2 ring-blue-500/50'
                      : isDropTarget
                      ? 'ring-2 ring-blue-500/60 scale-[1.01]'
                      : 'hover:shadow-lg'
                  }`}
                >
                  {/* Left: Drag Handle, Order Number, First-Page Thumbnail & Metadata */}
                  <div className="relative z-10 flex items-center gap-3.5 min-w-0 w-full sm:w-auto">
                    <div
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0 hidden sm:flex items-center"
                      title="Arraste para reordenar"
                    >
                      <GripVertical className="w-4 h-4" />
                    </div>

                    <span className="w-7 h-7 rounded-lg bg-blue-500/15 dark:bg-blue-400/20 text-blue-700 dark:text-blue-300 font-bold text-xs flex items-center justify-center shrink-0 tabular-nums border border-blue-500/20">
                      {index + 1}
                    </span>

                    {/* First Page Thumbnail */}
                    <div className="w-12 h-16 rounded-lg bg-slate-200/80 dark:bg-slate-900/80 overflow-hidden shrink-0 border border-white/60 dark:border-slate-700 flex items-center justify-center shadow-xs">
                      {doc.firstPageThumbnail ? (
                        <img
                          src={doc.firstPageThumbnail}
                          alt={`Primeira página de ${doc.name}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FileText className="w-5 h-5 text-slate-400" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate"
                        title={doc.name}
                      >
                        {doc.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                        <span>
                          {doc.pageCount} {doc.pageCount === 1 ? 'página' : 'páginas'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatFileSize(doc.size)}</span>
                        {doc.type !== 'pdf' && (
                          <>
                            <span aria-hidden="true">·</span>
                            {doc.convertedViaDrive ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                                <Cloud className="w-3.5 h-3.5" /> Convertido via Google Drive
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-medium">
                                <Monitor className="w-3.5 h-3.5" /> Convertido localmente
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Reorder & Remove Actions */}
                  <div className="relative z-10 flex items-center gap-2 self-end sm:self-center shrink-0">
                    <div className="flex items-center glass-control rounded-xl p-1">
                      <button
                        onClick={() => onMoveDocument(doc.id, 'up')}
                        disabled={index === 0}
                        className="p-1.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-700/70 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                        title="Mover para cima"
                        aria-label="Mover para cima"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onMoveDocument(doc.id, 'down')}
                        disabled={index === documents.length - 1}
                        className="p-1.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-700/70 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                        title="Mover para baixo"
                        aria-label="Mover para baixo"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      onClick={() => onRemoveDocument(doc.id)}
                      className="p-2 text-slate-500 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 rounded-xl glass-control hover:bg-red-500/10 transition-colors cursor-pointer"
                      title="Remover documento"
                      aria-label="Remover documento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
