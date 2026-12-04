import { useState } from 'react';
import { BattleArena } from './components/BattleArena';
import { CodexModal } from './components/CodexModal';
import { EndModal } from './components/EndModal';
import { TitleClassSelect } from './components/TitleClassSelect';
import { TopNav } from './components/TopNav';
import { HERO_CLASSES, MONSTERS } from './data/gameData';
import { BattleStats, GameState, HeroClassId } from './types/game';
import { soundEngine } from './utils/sound';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [selectedClassId, setSelectedClassId] =
    useState<HeroClassId>('array_knight');
  const [stageIndex, setStageIndex] = useState(0);
  const [battleInstanceKey, setBattleInstanceKey] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [codexOpen, setCodexOpen] = useState(false);

  const [lastOutcome, setLastOutcome] = useState<'victory' | 'defeat'>('victory');
  const [lastStats, setLastStats] = useState<BattleStats>({
    turns: 1,
    totalDamageDealt: 0,
    swapsPerformed: 0,
    overflowsTriggered: 0,
    criticalHits: 0,
  });

  const activeHero =
    HERO_CLASSES.find((h) => h.id === selectedClassId) ?? HERO_CLASSES[0];
  const activeMonster = MONSTERS[stageIndex] ?? MONSTERS[0];
  const hasNextStage = stageIndex < MONSTERS.length - 1;

  const handleToggleSound = () => {
    const next = !soundEnabled;
    soundEngine.enabled = next;
    setSoundEnabled(next);
    if (next) soundEngine.playSelect();
  };

  const handleStartBattle = () => {
    soundEngine.playSelect();
    setStageIndex(0);
    setBattleInstanceKey((k) => k + 1);
    setGameState('PLAYING');
  };

  const handleRestartCurrentStage = () => {
    soundEngine.playSelect();
    setBattleInstanceKey((k) => k + 1);
    setGameState('PLAYING');
  };

  const handleNextStage = () => {
    soundEngine.playSelect();
    if (hasNextStage) {
      setStageIndex((idx) => idx + 1);
      setBattleInstanceKey((k) => k + 1);
      setGameState('PLAYING');
    }
  };

  const handleVictory = (stats: BattleStats) => {
    setLastStats(stats);
    setLastOutcome('victory');
    setGameState('ROUND_SUMMARY');
  };

  const handleDefeat = (stats: BattleStats) => {
    setLastStats(stats);
    setLastOutcome('defeat');
    setGameState('GAME_OVER');
  };

  const handleReturnToMenu = () => {
    soundEngine.playSelect();
    setGameState('TITLE_MENU');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F1F5F9] flex flex-col">
      <TopNav
        gameState={gameState}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenCodex={() => {
          soundEngine.playSelect();
          setCodexOpen(true);
        }}
        onReturnToMenu={handleReturnToMenu}
        onRestartBattle={handleRestartCurrentStage}
        onStartQuickBattle={handleStartBattle}
      />

      <div className="flex-1">
        {gameState === 'TITLE_MENU' ? (
          <TitleClassSelect
            selectedClassId={selectedClassId}
            onSelectClass={(id) => {
              soundEngine.playSelect();
              setSelectedClassId(id);
            }}
            onStartBattle={handleStartBattle}
          />
        ) : (
          <BattleArena
            key={`${activeHero.id}-${activeMonster.id}-${battleInstanceKey}`}
            hero={activeHero}
            monster={activeMonster}
            onVictory={handleVictory}
            onDefeat={handleDefeat}
          />
        )}
      </div>

      <CodexModal isOpen={codexOpen} onClose={() => setCodexOpen(false)} />

      {(gameState === 'ROUND_SUMMARY' || gameState === 'GAME_OVER') && (
        <EndModal
          outcome={lastOutcome}
          monster={activeMonster}
          hasNextStage={hasNextStage}
          stats={lastStats}
          onNextStage={handleNextStage}
          onReplay={handleRestartCurrentStage}
          onChangeClass={handleReturnToMenu}
        />
      )}
    </div>
  );
}
