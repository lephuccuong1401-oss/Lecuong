import React from 'react';
import { ArrowRight, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { BattleStats, MonsterConfig } from '../types/game';

interface EndModalProps {
  outcome: 'victory' | 'defeat';
  monster: MonsterConfig;
  hasNextStage: boolean;
  stats: BattleStats;
  onNextStage: () => void;
  onReplay: () => void;
  onChangeClass: () => void;
}

export const EndModal: React.FC<EndModalProps> = ({
  outcome,
  monster,
  hasNextStage,
  stats,
  onNextStage,
  onReplay,
  onChangeClass,
}) => {
  const isVictory = outcome === 'victory';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex items-center gap-4">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              isVictory
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
            }`}
          >
            {isVictory ? (
              <Trophy className="w-6 h-6" />
            ) : (
              <XCircle className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400">
              {isVictory
                ? `Hoàn thành ải ${monster.stage}`
                : `Thất bại tại ải ${monster.stage}`}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-50">
              {isVictory
                ? hasNextStage
                  ? `Đã hạ gục ${monster.name}!`
                  : 'Chinh phục toàn bộ đấu trường!'
                : 'Chiến binh đã gục ngã'}
            </h2>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          {isVictory
            ? hasNextStage
              ? `Bạn đã thuần hóa hoàn toàn dãy số hỗn loạn của ${monster.name}. Thử thách tiếp theo đang chờ ở tầng sâu hơn.`
              : `Bạn đã vượt qua cả Slime Sắp Xếp lẫn Golem Đồ Thị bằng tư duy thuật toán sắc bén!`
            : `${monster.name} đã áp đảo bạn trước khi bị kết liễu. Hãy điều chỉnh thứ tự kỹ năng hoặc đổi lớp nhân vật phù hợp hơn.`}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-slate-800/60">
            <div className="text-xs text-slate-400">Số lượt</div>
            <div className="font-mono text-lg font-bold tabular-nums text-slate-100 mt-0.5">
              {stats.turns}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60">
            <div className="text-xs text-slate-400">Tổng sát thương</div>
            <div className="font-mono text-lg font-bold tabular-nums text-amber-400 mt-0.5">
              {stats.totalDamageDealt}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60">
            <div className="text-xs text-slate-400">Số lần đổi chỗ</div>
            <div className="font-mono text-lg font-bold tabular-nums text-sky-400 mt-0.5">
              {stats.swapsPerformed}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/60">
            <div className="text-xs text-slate-400">Đòn chí mạng</div>
            <div className="font-mono text-lg font-bold tabular-nums text-emerald-400 mt-0.5">
              {stats.criticalHits}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onChangeClass}
            className="px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Đổi lớp nhân vật
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Chơi lại</span>
          </button>
          {isVictory && hasNextStage && (
            <button
              type="button"
              onClick={onNextStage}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Tiếp tục ải 2</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
