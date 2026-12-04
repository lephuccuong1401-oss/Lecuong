import React from 'react';
import { X } from 'lucide-react';
import { ALGO_CODEX } from '../data/gameData';

interface CodexModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="codex-title"
    >
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 id="codex-title" className="font-display text-2xl font-bold text-slate-100">
              Cẩm nang thuật toán đấu trường
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Hiểu bản chất cấu trúc dữ liệu để tối ưu sát thương và ngắt hồi máu của quái vật.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cẩm nang"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 divide-y divide-slate-800">
          {ALGO_CODEX.map((entry, index) => (
            <div key={entry.title} className={index > 0 ? 'pt-6 space-y-2' : 'space-y-2'}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-slate-100">
                  {entry.title}
                </h3>
                <span className="text-xs font-mono text-amber-400">
                  {entry.category} · {entry.complexity}
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {entry.description}
              </p>
              <p className="text-xs text-emerald-400 leading-relaxed">
                Mẹo thực chiến: {entry.tacticalTip}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
