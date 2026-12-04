import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { ARENA_BACKDROP_URL } from '../data/gameData';
import {
  countInversions,
  executeHeroSkill,
  getFrequencyMap,
  getSortedReference,
  isSortedAscending,
} from '../engine/algoCombat';
import {
  BattleStats,
  CombatLogEntry,
  FloatingText,
  HeroClassConfig,
  MonsterConfig,
  Skill,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { ResilientImage } from './ResilientImage';

interface BattleArenaProps {
  hero: HeroClassConfig;
  monster: MonsterConfig;
  onVictory: (stats: BattleStats) => void;
  onDefeat: (stats: BattleStats) => void;
}

type TurnPhase = 'player' | 'resolving' | 'ended';

export const BattleArena: React.FC<BattleArenaProps> = ({
  hero,
  monster,
  onVictory,
  onDefeat,
}) => {
  const [turn, setTurn] = useState(1);
  const [phase, setPhase] = useState<TurnPhase>('player');

  const [heroHp, setHeroHp] = useState(hero.maxHp);
  const [heroMana, setHeroMana] = useState(hero.maxMana);
  const [heroShield, setHeroShield] = useState(0);
  const [ironGuard, setIronGuard] = useState(false);
  const [dodgeBoost, setDodgeBoost] = useState(0);
  const [stackDepth, setStackDepth] = useState(0);

  const [monsterHp, setMonsterHp] = useState(monster.maxHp);
  const [monsterArray, setMonsterArray] = useState<number[]>(monster.initialArray);
  const [isStaggered, setIsStaggered] = useState(() =>
    isSortedAscending(monster.initialArray)
  );

  const [pendingSkill, setPendingSkill] = useState<Skill | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  const [heroAnim, setHeroAnim] = useState<'idle' | 'lunge' | 'hit'>('idle');
  const [monsterAnim, setMonsterAnim] = useState<'idle' | 'lunge' | 'hit'>('idle');
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  const [logs, setLogs] = useState<CombatLogEntry[]>([
    {
      id: 'init-1',
      turn: 1,
      actor: 'system',
      message: `${monster.name} xuất hiện với dãy số hỗn loạn [${monster.initialArray.join(', ')}]. Hãy sắp xếp nó để khóa hồi máu!`,
    },
  ]);

  const [stats, setStats] = useState<BattleStats>({
    turns: 1,
    totalDamageDealt: 0,
    swapsPerformed: 0,
    overflowsTriggered: 0,
    criticalHits: 0,
  });

  const timeoutsRef = useRef<number[]>([]);

  const registerTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  };

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, []);

  const sortedReference = useMemo(
    () => getSortedReference(monsterArray),
    [monsterArray]
  );
  const inversions = useMemo(
    () => countInversions(monsterArray),
    [monsterArray]
  );
  const freqMap = useMemo(() => getFrequencyMap(monsterArray), [monsterArray]);

  const addFloatingText = (
    target: FloatingText['target'],
    text: string,
    tone: FloatingText['tone']
  ) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setFloatingTexts((prev) => [...prev, { id, target, text, tone }]);
    registerTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  };

  const appendLog = (
    turnNum: number,
    actor: CombatLogEntry['actor'],
    message: string
  ) => {
    setLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        turn: turnNum,
        actor,
        message,
      },
      ...prev,
    ]);
  };

  const handleSkillClick = (skill: Skill) => {
    if (phase !== 'player') return;
    if (heroMana < skill.manaCost) return;

    soundEngine.playSelect();

    if (skill.targetMode === 'none') {
      setPendingSkill(null);
      setSelectedIndices([]);
      runPlayerTurn(skill, []);
      return;
    }

    if (pendingSkill?.id === skill.id) {
      setPendingSkill(null);
      setSelectedIndices([]);
      return;
    }

    setPendingSkill(skill);
    setSelectedIndices([]);
  };

  const handleArrayTileClick = (index: number) => {
    if (phase !== 'player' || !pendingSkill) return;

    soundEngine.playSelect();

    if (
      pendingSkill.targetMode === 'single_index' ||
      pendingSkill.targetMode === 'pivot_index'
    ) {
      const skillToRun = pendingSkill;
      setPendingSkill(null);
      setSelectedIndices([]);
      runPlayerTurn(skillToRun, [index]);
      return;
    }

    if (pendingSkill.targetMode === 'two_indices') {
      if (selectedIndices.includes(index)) {
        setSelectedIndices(selectedIndices.filter((i) => i !== index));
        return;
      }
      const nextSelected = [...selectedIndices, index];
      if (nextSelected.length === 2) {
        const skillToRun = pendingSkill;
        setPendingSkill(null);
        setSelectedIndices([]);
        runPlayerTurn(skillToRun, nextSelected);
      } else {
        setSelectedIndices(nextSelected);
      }
    }
  };

  const runPlayerTurn = (skill: Skill, indices: number[]) => {
    setPhase('resolving');

    const result = executeHeroSkill({
      hero,
      skill,
      currentArray: monsterArray,
      selectedIndices: indices,
      currentStackDepth: stackDepth,
      alreadySorted: isStaggered,
    });

    // Sound effects
    if (result.soundType === 'overflow') {
      soundEngine.playOverflow();
    } else if (result.soundType === 'crit') {
      soundEngine.playCrit();
    } else if (result.soundType === 'spell') {
      soundEngine.playSpell();
    } else if (result.soundType === 'swap') {
      soundEngine.playSwap();
    } else {
      soundEngine.playSlash();
    }

    if (result.justSortedBreak) {
      registerTimeout(() => soundEngine.playBreak(), 160);
    }

    // Apply hero resource updates
    const nextMana = Math.min(
      hero.maxMana,
      Math.max(0, heroMana - result.manaCost + result.manaGain)
    );
    setHeroMana(nextMana);
    setStackDepth(result.nextStackDepth);

    if (result.shieldGain > 0) {
      setHeroShield((prev) => prev + result.shieldGain);
      addFloatingText('hero', `+${result.shieldGain} Giáp`, 'shield');
    }

    if (result.manaGain > 0) {
      addFloatingText('hero', `+${result.manaGain} ${hero.manaLabel}`, 'shield');
    }

    let nextHeroHp = heroHp;
    if (result.triggeredStackOverflow) {
      nextHeroHp = Math.max(0, heroHp - result.heroSelfDamage);
      setHeroHp(nextHeroHp);
      setHeroAnim('hit');
      addFloatingText('hero', `-${result.heroSelfDamage} Stack Overflow`, 'warn');
      registerTimeout(() => setHeroAnim('idle'), 380);
    } else {
      setHeroAnim('lunge');
      registerTimeout(() => setHeroAnim('idle'), 320);
    }

    // Apply monster updates
    const nextMonsterHp = Math.max(0, monsterHp - result.damageToMonster);
    setMonsterArray(result.nextArray);
    setMonsterHp(nextMonsterHp);

    if (result.justSortedBreak) {
      setIsStaggered(true);
    }

    if (result.damageToMonster > 0) {
      setMonsterAnim('hit');
      addFloatingText(
        'monster',
        `-${result.damageToMonster}${result.isCritical ? '!' : ''}`,
        result.isCritical ? 'crit' : 'damage'
      );
      registerTimeout(() => setMonsterAnim('idle'), 380);
    }

    appendLog(turn, 'hero', result.logMessage);

    const swapped =
      result.nextArray.some((v, idx) => v !== monsterArray[idx]) ? 1 : 0;

    const updatedStats: BattleStats = {
      turns: turn,
      totalDamageDealt: stats.totalDamageDealt + result.damageToMonster,
      swapsPerformed: stats.swapsPerformed + swapped,
      overflowsTriggered:
        stats.overflowsTriggered + (result.triggeredStackOverflow ? 1 : 0),
      criticalHits: stats.criticalHits + (result.isCritical ? 1 : 0),
    };
    setStats(updatedStats);

    if (nextHeroHp <= 0) {
      setPhase('ended');
      soundEngine.playDefeat();
      registerTimeout(() => onDefeat(updatedStats), 650);
      return;
    }

    if (nextMonsterHp <= 0) {
      setPhase('ended');
      soundEngine.playVictory();
      registerTimeout(() => onVictory(updatedStats), 650);
      return;
    }

    // Trigger monster turn after short visual beat
    registerTimeout(() => {
      runMonsterTurn({
        currentTurn: turn,
        currentHeroHp: nextHeroHp,
        currentHeroMana: nextMana,
        currentShield: heroShield + result.shieldGain,
        activeIronGuard: result.ironGuardNextTurn,
        activeDodgeBoost: result.dodgeBoostNextTurn,
        currentMonsterHp: nextMonsterHp,
        currentMonsterArray: result.nextArray,
        monsterSorted: isStaggered || result.justSortedBreak,
        currentStats: updatedStats,
      });
    }, 680);
  };

  const runMonsterTurn = (snapshot: {
    currentTurn: number;
    currentHeroHp: number;
    currentHeroMana: number;
    currentShield: number;
    activeIronGuard: boolean;
    activeDodgeBoost: number;
    currentMonsterHp: number;
    currentMonsterArray: number[];
    monsterSorted: boolean;
    currentStats: BattleStats;
  }) => {
    let mHp = snapshot.currentMonsterHp;
    const invCount = countInversions(snapshot.currentMonsterArray);

    // 1. Monster Heal if unsorted
    if (!snapshot.monsterSorted && invCount > 0) {
      const healed = Math.min(monster.maxHp - mHp, monster.healPerTurn);
      if (healed > 0) {
        mHp += healed;
        setMonsterHp(mHp);
        soundEngine.playHeal();
        addFloatingText('monster', `+${healed} HP`, 'heal');
        appendLog(
          snapshot.currentTurn,
          'monster',
          `${monster.name} hấp thụ sự hỗn loạn của dãy số, hồi +${healed} HP!`
        );
      }
    }

    // 2. Monster Attack
    setMonsterAnim('lunge');
    registerTimeout(() => setMonsterAnim('idle'), 320);

    const effectiveDodge = Math.min(
      0.9,
      hero.baseDodge + snapshot.activeDodgeBoost
    );
    const dodged = Math.random() < effectiveDodge;

    if (dodged) {
      soundEngine.playDodge();
      addFloatingText('hero', 'Né đòn O(1)!', 'shield');
      appendLog(
        snapshot.currentTurn,
        'hero',
        `${hero.name} né tránh hoàn hảo đòn tấn công của ${monster.name}!`
      );
    } else {
      const rawAttack =
        monster.baseAttack + (snapshot.monsterSorted ? 0 : Math.min(10, invCount * 2));
      const guardMult = snapshot.activeIronGuard ? 0.5 : 1;
      const afterArmor = Math.max(
        2,
        Math.round(rawAttack * guardMult) - hero.baseArmor
      );

      const shieldAbsorbed = Math.min(snapshot.currentShield, afterArmor);
      const hpLoss = afterArmor - shieldAbsorbed;
      const nextShield = snapshot.currentShield - shieldAbsorbed;
      const nextHeroHp = Math.max(0, snapshot.currentHeroHp - hpLoss);

      setHeroShield(nextShield);
      setHeroHp(nextHeroHp);

      if (hpLoss > 0) {
        soundEngine.playMonsterHit();
        setHeroAnim('hit');
        addFloatingText('hero', `-${hpLoss} HP`, 'damage');
        registerTimeout(() => setHeroAnim('idle'), 380);
      } else {
        soundEngine.playSwap();
        addFloatingText('hero', `Chắn -${shieldAbsorbed}`, 'shield');
      }

      appendLog(
        snapshot.currentTurn,
        'monster',
        `${monster.name} tung đòn Va Chạm Hỗn Loạn (${rawAttack} lực đánh): ${
          shieldAbsorbed > 0 ? `Khiên chặn ${shieldAbsorbed}, ` : ''
        }${hero.name} mất ${hpLoss} HP.`
      );

      if (nextHeroHp <= 0) {
        setPhase('ended');
        soundEngine.playDefeat();
        registerTimeout(() => onDefeat(snapshot.currentStats), 650);
        return;
      }
    }

    // Reset 1-turn buffs and passively recover +6 Mana for smooth loop
    setIronGuard(false);
    setDodgeBoost(0);
    setHeroMana(Math.min(hero.maxMana, snapshot.currentHeroMana + 6));
    setTurn(snapshot.currentTurn + 1);
    setPhase('player');
  };

  const heroHpPct = Math.round((heroHp / hero.maxHp) * 100);
  const heroManaPct = Math.round((heroMana / hero.maxMana) * 100);
  const monsterHpPct = Math.round((monsterHp / monster.maxHp) * 100);
  const effectiveDodgePct = Math.round(
    Math.min(0.9, hero.baseDodge + dodgeBoost) * 100
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Compact Battle Status Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:px-6">
        {/* Hero Telemetry */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display font-bold text-slate-100 text-base">
              {hero.name}
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-300">
              HP {heroHp}/{hero.maxHp}
            </span>
          </div>
          <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${heroHpPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-400">
            <span>
              {hero.manaLabel}: {heroMana}/{hero.maxMana}
            </span>
            <span>
              Giáp {hero.baseArmor + heroShield} · Né {effectiveDodgePct}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-400 transition-all duration-300"
              style={{ width: `${heroManaPct}%` }}
            />
          </div>
          {hero.usesStack && (
            <div className="flex items-center justify-between text-xs pt-0.5">
              <span className="text-slate-400">Độ sâu Đệ Quy (Stack):</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  stackDepth >= hero.maxSafeStack
                    ? 'text-rose-400'
                    : 'text-amber-400'
                }`}
              >
                {stackDepth} / {hero.maxSafeStack}{' '}
                {stackDepth >= hero.maxSafeStack ? '· Nguy cơ tràn!' : ''}
              </span>
            </div>
          )}
        </div>

        {/* Turn & Stage Center Indicator */}
        <div className="flex flex-col items-center justify-center text-center py-1 border-y md:border-y-0 md:border-x border-slate-800/80 px-4">
          <div className="text-xs font-medium text-slate-400">
            Ải {monster.stage} · Lượt {turn}
          </div>
          <div className="font-display text-lg font-bold text-amber-400 mt-0.5">
            {phase === 'player'
              ? 'Lượt của bạn'
              : phase === 'resolving'
              ? 'Đang thực thi thuật toán...'
              : 'Kết thúc trận đấu'}
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-400 mt-1">
            {isStaggered ? (
              <span className="text-emerald-400 font-semibold">
                Đã sắp xếp · Khóa hồi máu · Sát thương x1.5
              </span>
            ) : (
              <span>
                Độ hỗn loạn: {inversions} cặp nghịch thế · Hồi +{monster.healPerTurn} HP/lượt
              </span>
            )}
          </div>
        </div>

        {/* Monster Telemetry */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display font-bold text-slate-100 text-base">
              {monster.name}
            </span>
            <span className="font-mono text-xs tabular-nums text-rose-300">
              HP {monsterHp}/{monster.maxHp}
            </span>
          </div>
          <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-500 transition-all duration-300"
              style={{ width: `${monsterHpPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-400">
            <span>
              Trạng thái: {isStaggered ? 'Vỡ giáp' : 'Đang hồi phục'}
            </span>
            <span>
              Lực đánh: {monster.baseAttack + (isStaggered ? 0 : Math.min(10, inversions * 2))}
            </span>
          </div>
        </div>
      </section>

      {/* Main Arena Stage */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 min-h-[340px] sm:min-h-[370px] flex flex-col justify-between p-5 sm:p-8">
        <div className="absolute inset-0">
          <ResilientImage
            src={ARENA_BACKDROP_URL}
            alt="Nền đấu trường đá cổ"
            fallbackLabel="Đấu Trường"
            fallbackKind="arena"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/55 to-[#0B1120]/65" />
        </div>

        {/* Combatants Row */}
        <div className="relative z-10 grid grid-cols-2 gap-6 sm:gap-12 items-center my-auto">
          {/* Hero Sprite */}
          <div className="flex flex-col items-center relative">
            <div className="relative">
              {floatingTexts
                .filter((f) => f.target === 'hero')
                .map((f) => (
                  <div
                    key={f.id}
                    className={`absolute -top-8 left-1/2 -translate-x-1/2 z-30 font-mono text-sm sm:text-base font-bold whitespace-nowrap pointer-events-none drop-shadow-md ${
                      f.tone === 'shield'
                        ? 'text-sky-300'
                        : f.tone === 'warn'
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {f.text}
                  </div>
                ))}

              <div
                className={`w-32 h-32 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-2 border-slate-700/90 shadow-xl bg-slate-900 ${
                  heroAnim === 'lunge'
                    ? 'animate-lunge-right'
                    : heroAnim === 'hit'
                    ? 'animate-shake-hit'
                    : ''
                }`}
              >
                <ResilientImage
                  src={hero.portraitUrl}
                  alt={hero.name}
                  fallbackLabel={hero.name}
                  fallbackKind="hero"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            <div className="mt-3 text-center">
              <div className="text-sm font-semibold text-slate-100">
                {hero.name}
              </div>
              {ironGuard && (
                <div className="text-xs text-sky-400 font-medium mt-0.5">
                  Khiên Thép (-50% sát thương)
                </div>
              )}
            </div>
          </div>

          {/* Monster Sprite */}
          <div className="flex flex-col items-center relative">
            <div className="relative">
              {floatingTexts
                .filter((f) => f.target === 'monster')
                .map((f) => (
                  <div
                    key={f.id}
                    className={`absolute -top-8 left-1/2 -translate-x-1/2 z-30 font-mono text-base sm:text-xl font-bold whitespace-nowrap pointer-events-none drop-shadow-md ${
                      f.tone === 'crit'
                        ? 'text-amber-300 scale-110'
                        : f.tone === 'heal'
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {f.text}
                  </div>
                ))}

              <div
                className={`w-32 h-32 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-2 shadow-xl bg-slate-900 ${
                  isStaggered ? 'border-emerald-400/70' : 'border-slate-700/90'
                } ${
                  monsterAnim === 'lunge'
                    ? 'animate-lunge-left'
                    : monsterAnim === 'hit'
                    ? 'animate-shake-hit'
                    : 'animate-float-gentle'
                }`}
              >
                <ResilientImage
                  src={monster.spriteUrl}
                  alt={monster.name}
                  fallbackLabel={monster.name}
                  fallbackKind="monster"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="mt-3 text-center">
              <div className="text-sm font-semibold text-slate-100">
                {monster.name}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {isStaggered ? 'Đã thuần hóa trật tự' : 'Cơ thể đang hỗn loạn'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Monster Array Visualizer */}
        <div className="relative z-10 mt-6 pt-4 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="text-xs font-medium text-slate-300">
              Cấu trúc cơ thể của {monster.name} (Mục tiêu tăng dần:{' '}
              <span className="font-mono text-slate-400">
                [{sortedReference.join(', ')}]
              </span>
              )
            </div>
            {pendingSkill ? (
              <div className="flex items-center gap-3 text-xs font-semibold text-amber-300">
                <span>
                  {pendingSkill.targetHint} (
                  {pendingSkill.targetMode === 'two_indices'
                    ? `${selectedIndices.length}/2`
                    : 'chọn 1 ô'}
                  )
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPendingSkill(null);
                    setSelectedIndices([]);
                  }}
                  className="text-slate-300 hover:text-white underline cursor-pointer"
                >
                  Hủy chọn
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-400">
                Ô viền xanh là phần tử đã nằm đúng vị trí tăng dần
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {monsterArray.map((val, idx) => {
              const inPlace = val === sortedReference[idx];
              const isSelected = selectedIndices.includes(idx);
              const isDuplicate = (freqMap[val] ?? 0) >= 2;
              const isTargetable = phase === 'player' && pendingSkill !== null;

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!isTargetable}
                  onClick={() => handleArrayTileClick(idx)}
                  className={`group relative flex flex-col items-center justify-center w-14 h-16 sm:w-16 sm:h-[72px] rounded-xl border transition-all duration-150 font-mono tabular-nums ${
                    isSelected
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200 -translate-y-1 shadow-lg shadow-amber-500/20'
                      : isTargetable
                      ? 'bg-slate-800/95 border-amber-400/50 hover:border-amber-300 hover:-translate-y-0.5 text-slate-100 cursor-pointer'
                      : inPlace
                      ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200'
                      : 'bg-slate-900/90 border-slate-700 text-slate-100'
                  }`}
                >
                  <span className="text-[10px] text-slate-400 mb-0.5">
                    [{idx}]
                  </span>
                  <span className="text-lg sm:text-xl font-bold leading-none">
                    {val}
                  </span>
                  {isDuplicate && hero.id === 'hash_assassin' && (
                    <span
                      className="text-[9px] text-emerald-400 mt-1 font-sans"
                      title="Giá trị trùng lặp (Hash Collision)"
                    >
                      Trùng khóa
                    </span>
                  )}
                  {inPlace && !(isDuplicate && hero.id === 'hash_assassin') && (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 mt-1" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Command Deck & Combat Log */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 4 Algorithm Skills */}
        <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-slate-100">
              Bảng kỹ năng thuật toán
            </h2>
            <span className="text-xs text-slate-400">
              Hồi tự động +6 {hero.manaLabel} mỗi lượt
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {hero.skills.map((skill) => {
              const enoughMana = heroMana >= skill.manaCost;
              const isDisabled = phase !== 'player' || !enoughMana;
              const isActiveTarget = pendingSkill?.id === skill.id;
              const willOverflow =
                hero.usesStack &&
                !skill.resetsStack &&
                skill.stackDelta !== undefined &&
                stackDepth + skill.stackDelta > hero.maxSafeStack;

              return (
                <button
                  key={skill.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSkillClick(skill)}
                  className={`text-left p-4 rounded-xl border transition-all duration-150 flex flex-col justify-between gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isActiveTarget
                      ? 'bg-amber-400/15 border-amber-400 shadow-md'
                      : isDisabled
                      ? 'bg-slate-900/40 border-slate-800/70 opacity-50 cursor-not-allowed'
                      : 'bg-slate-800/70 border-slate-700/80 hover:border-slate-500 hover:bg-slate-800 cursor-pointer'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                        {skill.targetMode === 'none' ? (
                          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        ) : (
                          <Swords className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        )}
                        <span>{skill.name}</span>
                      </div>
                      <div className="text-xs font-mono text-slate-400 mt-0.5">
                        {skill.complexity}
                        {skill.targetMode !== 'none'
                          ? ' · Chọn ô mục tiêu'
                          : ''}
                      </div>
                    </div>

                    <div className="text-right font-mono text-xs tabular-nums shrink-0">
                      {skill.manaGain ? (
                        <span className="text-emerald-400 font-semibold">
                          +{skill.manaGain} {hero.manaLabel}
                        </span>
                      ) : skill.manaCost > 0 ? (
                        <span
                          className={
                            enoughMana ? 'text-sky-300 font-semibold' : 'text-rose-400'
                          }
                        >
                          -{skill.manaCost} {hero.manaLabel}
                        </span>
                      ) : (
                        <span className="text-slate-400">0 tiêu hao</span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {skill.summary}
                  </p>

                  {willOverflow && (
                    <div className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-400">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Cảnh báo: Sẽ gây Tràn Ngăn Xếp!</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Combat Log */}
        <div className="lg:col-span-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <h2 className="font-display text-lg font-bold text-slate-100">
              Diễn biến trận đấu
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {logs.length} sự kiện
            </span>
          </div>

          <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {logs.map((entry) => (
              <div
                key={entry.id}
                className="text-xs leading-relaxed pb-2.5 border-b border-slate-800/70 last:border-b-0"
              >
                <div className="flex items-center gap-1.5 font-mono text-[11px] mb-0.5">
                  {entry.actor === 'hero' ? (
                    <Zap className="w-3 h-3 text-amber-400" />
                  ) : entry.actor === 'monster' ? (
                    <Flame className="w-3 h-3 text-rose-400" />
                  ) : (
                    <Shield className="w-3 h-3 text-emerald-400" />
                  )}
                  <span
                    className={
                      entry.actor === 'hero'
                        ? 'text-amber-300 font-semibold'
                        : entry.actor === 'monster'
                        ? 'text-rose-300 font-semibold'
                        : 'text-emerald-300 font-semibold'
                    }
                  >
                    Lượt {entry.turn} ·{' '}
                    {entry.actor === 'hero'
                      ? hero.name
                      : entry.actor === 'monster'
                      ? monster.name
                      : 'Hệ thống'}
                  </span>
                </div>
                <p className="text-slate-300">{entry.message}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
