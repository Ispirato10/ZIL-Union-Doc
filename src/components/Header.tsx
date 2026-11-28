import React from 'react';
import { FileStack, Moon, Sun, HelpCircle, ShieldCheck, LogOut } from 'lucide-react';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onOpenHelp: () => void;
  totalDocs: number;
  totalPages: number;
  userEmail: string | null;
  isLoggingIn?: boolean;
  onGoogleLogin: () => void;
  onGoogleLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  setDarkMode,
  onOpenHelp,
  totalDocs,
  totalPages,
  userEmail,
  isLoggingIn = false,
  onGoogleLogin,
  onGoogleLogout,
}) => {
  return (
    <header className="sticky top-0 z-30 glass-header border-b transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
            <FileStack className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent whitespace-nowrap">
                Zil Union Doc
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                <span aria-hidden="true">·</span>
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>{userEmail ? 'Google Drive Ativo' : '100% Privado'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              Organizador e unificador profissional de documentos
            </p>
          </div>
        </div>

        {/* Stats & Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {totalDocs > 0 && (
            <div className="hidden md:flex items-center gap-2.5 text-xs glass-control px-3 py-1.5 rounded-xl tabular-nums">
              <div>
                <span className="font-semibold text-blue-600 dark:text-blue-400">{totalDocs}</span>{' '}
                <span className="text-slate-600 dark:text-slate-300">docs</span>
              </div>
              <span aria-hidden="true" className="text-slate-400 dark:text-slate-500">·</span>
              <div>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">{totalPages}</span>{' '}
                <span className="text-slate-600 dark:text-slate-300">páginas</span>
              </div>
            </div>
          )}

          {/* Google Drive Auth Button */}
          {userEmail ? (
            <div className="flex items-center gap-2 glass-control px-3 py-1.5 rounded-xl text-xs text-emerald-700 dark:text-emerald-300">
              <span className="font-medium truncate max-w-[120px]" title={userEmail}>{userEmail}</span>
              <button
                onClick={onGoogleLogout}
                className="p-1 rounded-lg hover:bg-emerald-500/15 transition-colors cursor-pointer"
                title="Desconectar Google Drive"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onGoogleLogin}
              disabled={isLoggingIn}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl glass-control text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-white/80 dark:hover:bg-slate-800/80 disabled:opacity-60 disabled:cursor-wait transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Conectar com Google Drive para conversão de alta fidelidade"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>{isLoggingIn ? 'Conectando...' : 'Conectar Google Drive'}</span>
            </button>
          )}

          {/* Help Button */}
          <button
            onClick={onOpenHelp}
            className="p-2 rounded-xl glass-control text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
            title="Ajuda e Instruções"
            aria-label="Ajuda e Instruções"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl glass-control text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
            title={darkMode ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            aria-label={darkMode ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
          </button>
        </div>

      </div>
    </header>
  );
};
