import React from 'react';
import { ArrowRight, Shield, Sparkles, Zap } from 'lucide-react';
import { ARENA_BACKDROP_URL, HERO_CLASSES, MONSTERS } from '../data/gameData';
import { HeroClassId } from '../types/game';
import { ResilientImage } from './ResilientImage';

interface TitleClassSelectProps {
  selectedClassId: HeroClassId;
  onSelectClass: (id: HeroClassId) => void;
  onStartBattle: () => void;
}

export const TitleClassSelect: React.FC<TitleClassSelectProps> = ({
  selectedClassId,
  onSelectClass,
  onStartBattle,
}) => {
  const firstMonster = MONSTERS[0];
  const activeHero =
    HERO_CLASSES.find((c) => c.id === selectedClassId) ?? HERO_CLASSES[0];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Hero Banner & Stage 1 Monster Briefing */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        <div className="absolute inset-0">
          <ResilientImage
            src={ARENA_BACKDROP_URL}
            alt="Đấu trường đá cổ đại"
            fallbackLabel="Đấu Trường Thuật Toán"
            fallbackKind="arena"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1120] via-[#0B1120]/90 to-[#0B1120]/70" />
        </div>

        <div className="relative z-10 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs sm:text-sm font-medium text-amber-400 tracking-wide">
              Đấu trường nhập vai · Thuật toán &amp; Cấu trúc dữ liệu
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-50 leading-tight text-balance">
              Chọn lớp nhân vật và thuần hóa sự hỗn loạn
            </h1>
            <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
              Trong thế giới Algo-RPG Battle, mỗi kỹ năng chiến đấu là một phép biến đổi thuật toán thực thụ. Sắp xếp lại cơ thể quái vật, khai thác xung đột bảng băm hoặc làm chủ độ sâu đệ quy để giành chiến thắng.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartBattle}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <span>Bước vào trận chiến ({activeHero.name})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-sm text-slate-400">
                2 ải thử thách · Chiến đấu theo lượt tương tác trực tiếp
              </span>
            </div>
          </div>

          {/* Monster Encounter Card */}
          <div className="lg:col-span-5 bg-slate-900/90 border border-slate-700/80 rounded-xl p-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-5 items-center">
            <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
              <ResilientImage
                src={firstMonster.spriteUrl}
                alt={firstMonster.name}
                fallbackLabel={firstMonster.name}
                fallbackKind="monster"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-2.5 text-center sm:text-left lg:text-center xl:text-left">
              <div className="text-xs text-emerald-400 font-medium">
                Quái vật xuất hiện · Ải 1
              </div>
              <h2 className="font-display text-xl font-bold text-slate-100">
                {firstMonster.name}
              </h2>
              <div className="text-xs font-mono tabular-nums text-slate-300">
                HP: {firstMonster.maxHp} / {firstMonster.maxHp} · Hồi +{firstMonster.healPerTurn} HP/lượt
              </div>
              <div className="flex items-center justify-center sm:justify-start lg:justify-center xl:justify-start gap-1.5 pt-1">
                {firstMonster.initialArray.map((val, idx) => (
                  <span
                    key={idx}
                    className="w-7 h-7 flex items-center justify-center rounded bg-slate-800 border border-slate-700 font-mono text-xs font-semibold tabular-nums text-amber-300"
                  >
                    {val}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {firstMonster.traitDescription}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Class Selection Grid */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-100">
              1. Chọn lớp nhân vật
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Mỗi chiến binh sở hữu cấu trúc dữ liệu và bộ chiêu thức thuật toán riêng biệt.
            </p>
          </div>
          <span className="text-xs text-slate-400">
            Đang chọn: <strong className="text-slate-100">{activeHero.name}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {HERO_CLASSES.map((hero) => {
            const isSelected = hero.id === selectedClassId;
            return (
              <button
                key={hero.id}
                type="button"
                onClick={() => onSelectClass(hero.id)}
                className={`text-left rounded-2xl border transition-all duration-150 flex flex-col overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isSelected
                    ? 'bg-slate-800/90 border-amber-400/90 shadow-lg shadow-amber-500/10 -translate-y-0.5'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
                }`}
              >
                <div className="relative h-56 w-full bg-slate-950 overflow-hidden">
                  <ResilientImage
                    src={hero.portraitUrl}
                    alt={hero.name}
                    fallbackLabel={hero.name}
                    fallbackKind="hero"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <div>
                      <div className="text-xs text-slate-300 font-medium">
                        {hero.englishName}
                      </div>
                      <h3 className="font-display text-xl font-bold text-white">
                        {hero.name}
                      </h3>
                    </div>
                    {hero.id === 'array_knight' && (
                      <Shield className="w-5 h-5 text-sky-400 shrink-0" />
                    )}
                    {hero.id === 'recursion_mage' && (
                      <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
                    )}
                    {hero.id === 'hash_assassin' && (
                      <Zap className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="text-xs font-mono tabular-nums text-slate-400">
                      HP {hero.maxHp} · {hero.manaLabel} {hero.maxMana} ·{' '}
                      {hero.complexityTag}
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {hero.roleSummary}
                    </p>
                    <ul className="space-y-1.5 pt-2 border-t border-slate-800/90 text-xs text-slate-400">
                      {hero.strengths.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                          • {item}
                        </li>
                      ))}
                    </ul>
                    {hero.warningNote && (
                      <p className="text-xs text-amber-300/90 pt-1 leading-relaxed">
                        {hero.warningNote}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold">
                    <span
                      className={
                        isSelected ? 'text-amber-400' : 'text-slate-400'
                      }
                    >
                      {isSelected ? 'Đã chọn chiến binh này' : 'Nhấn để chọn'}
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {hero.skills.length} kỹ năng
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
