import React from 'react';
import { BookOpen, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GameState } from '../types/game';

interface TopNavProps {
  gameState: GameState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenCodex: () => void;
  onReturnToMenu: () => void;
  onRestartBattle: () => void;
  onStartQuickBattle: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  gameState,
  soundEnabled,
  onToggleSound,
  onOpenCodex,
  onReturnToMenu,
  onRestartBattle,
  onStartQuickBattle,
}) => {
  return (
    <header className="w-full border-b border-slate-800/80 bg-[#0B1120]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text brand wordmark */}
        <button
          type="button"
          onClick={onReturnToMenu}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-100 hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
        >
          Algo-RPG Battle
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="flex items-center gap-5 sm:gap-7 text-sm font-medium text-slate-300">
          {gameState !== 'TITLE_MENU' && (
            <button
              type="button"
              onClick={onReturnToMenu}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-1 py-1"
            >
              Chọn lớp
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCodex}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-1 py-1"
          >
            <BookOpen className="w-4 h-4 text-slate-400" />
            <span>Cẩm nang</span>
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-1 py-1"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}
            </span>
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          {gameState === 'TITLE_MENU' ? (
            <button
              type="button"
              onClick={onStartQuickBattle}
              className="px-4 py-2 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              Vào trận đấu
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestartBattle}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi lại</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
