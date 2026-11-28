import React from 'react';
import { Zap, FileText } from 'lucide-react';

interface ConversionEnergyOverlayProps {
  percent: number;
  stageMessage: string;
  currentFileName: string;
  currentFileIndex: number;
  totalFiles: number;
  isConvertingWord: boolean;
}

export const ConversionEnergyOverlay: React.FC<ConversionEnergyOverlayProps> = ({
  percent,
  stageMessage,
  currentFileName,
  currentFileIndex,
  totalFiles,
  isConvertingWord,
}) => {
  const clampedPercent = Math.min(100, Math.max(0, Math.round(percent)));

  return (
    <div
      className="relative flex flex-col items-center justify-center py-6 px-4 overflow-hidden select-none"
      aria-live="polite"
    >
      {/* Atmospheric Smoke Plumes & Energy Aura */}
      <div className="relative flex items-center justify-center w-44 h-44 mb-4">
        {/* Rising Smoke Wisps */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div
            className="animate-smoke-left absolute w-24 h-24 rounded-full blur-2xl bg-gradient-to-t from-blue-500/35 via-indigo-400/25 to-slate-300/20 dark:from-blue-500/30 dark:via-indigo-400/20 dark:to-slate-500/15"
            style={{ animationDelay: '0s' }}
          />
          <div
            className="animate-smoke-center absolute w-28 h-28 rounded-full blur-2xl bg-gradient-to-t from-cyan-400/35 via-blue-500/25 to-slate-200/25 dark:from-cyan-400/25 dark:via-blue-500/20 dark:to-slate-400/15"
            style={{ animationDelay: '0.7s' }}
          />
          <div
            className="animate-smoke-right absolute w-20 h-20 rounded-full blur-2xl bg-gradient-to-t from-indigo-500/35 via-sky-400/25 to-slate-300/20 dark:from-indigo-500/30 dark:via-sky-400/20 dark:to-slate-500/15"
            style={{ animationDelay: '1.4s' }}
          />
          <div
            className="animate-smoke-center absolute w-20 h-20 rounded-full blur-xl bg-gradient-to-t from-slate-400/30 via-blue-400/20 to-transparent dark:from-slate-300/20 dark:via-blue-400/15"
            style={{ animationDelay: '2.1s' }}
          />
        </div>

        {/* Floating Energy Sparks */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className="animate-spark-float absolute w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"
            style={{ ['--spark-x' as string]: '-26px', animationDelay: '0.1s' }}
          />
          <span
            className="animate-spark-float absolute w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]"
            style={{ ['--spark-x' as string]: '28px', animationDelay: '0.6s' }}
          />
          <span
            className="animate-spark-float absolute w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_10px_#818cf8]"
            style={{ ['--spark-x' as string]: '-10px', animationDelay: '1.1s' }}
          />
          <span
            className="animate-spark-float absolute w-1.5 h-1.5 rounded-full bg-sky-300 shadow-[0_0_8px_#7dd3fc]"
            style={{ ['--spark-x' as string]: '18px', animationDelay: '1.5s' }}
          />
        </div>

        {/* Outer Pulsing Energy Glow */}
        <div
          aria-hidden="true"
          className="animate-energy-glow absolute w-32 h-32 rounded-full bg-gradient-to-tr from-blue-600/25 via-cyan-400/20 to-indigo-600/25 blur-xl"
        />

        {/* Rotating Electric Energy Rings */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 140"
          className="animate-energy-orbit absolute w-36 h-36"
        >
          <defs>
            <linearGradient id="energyArc1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="1" />
              <stop offset="55%" stopColor="#3b82f6" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle
            cx="70"
            cy="70"
            r="60"
            fill="none"
            stroke="url(#energyArc1)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="130 70 40 60"
          />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 140 140"
          className="animate-energy-orbit-reverse absolute w-28 h-28"
        >
          <defs>
            <linearGradient id="energyArc2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle
            cx="70"
            cy="70"
            r="52"
            fill="none"
            stroke="url(#energyArc2)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="90 50 30 90"
          />
        </svg>

        {/* Central Percentage Core */}
        <div className="relative z-10 w-24 h-24 rounded-full bg-white/95 dark:bg-slate-900/95 border border-blue-200 dark:border-blue-500/40 shadow-lg shadow-blue-500/20 flex flex-col items-center justify-center backdrop-blur-md">
          <div className="flex items-center gap-1 text-blue-600 dark:text-cyan-400 mb-0.5">
            {isConvertingWord ? (
              <Zap className="w-3.5 h-3.5 fill-current" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
          </div>
          <span className="text-2xl font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white leading-none">
            {clampedPercent}%
          </span>
        </div>
      </div>

      {/* File & Stage Status */}
      <div className="relative z-10 max-w-md w-full space-y-2.5 text-center">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate px-2">
            {currentFileName || 'Processando documentos'}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            {stageMessage}
          </p>
        </div>

        {/* Energized Progress Track */}
        <div className="relative w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-300/60 dark:border-slate-700/80">
          <div
            className="relative h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-500 transition-[width] duration-300 ease-out shadow-[0_0_12px_rgba(37,99,235,0.6)]"
            style={{ width: `${clampedPercent}%` }}
          >
            <div
              aria-hidden="true"
              className="animate-energy-beam absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent"
            />
          </div>
        </div>

        {totalFiles > 1 && (
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            Arquivo {currentFileIndex + 1} de {totalFiles}
          </p>
        )}
      </div>
    </div>
  );
};
