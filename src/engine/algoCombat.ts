import { HeroClassConfig, Skill } from '../types/game';

export function isSortedAscending(arr: number[]): boolean {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) return false;
  }
  return true;
}

export function countInversions(arr: number[]): number {
  let inv = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] > arr[j]) inv++;
    }
  }
  return inv;
}

export function getSortedReference(arr: number[]): number[] {
  return [...arr].sort((a, b) => a - b);
}

export function getFrequencyMap(arr: number[]): Record<number, number> {
  const freq: Record<number, number> = {};
  for (const val of arr) {
    freq[val] = (freq[val] || 0) + 1;
  }
  return freq;
}

export interface SkillExecutionResult {
  nextArray: number[];
  damageToMonster: number;
  manaCost: number;
  manaGain: number;
  shieldGain: number;
  ironGuardNextTurn: boolean;
  dodgeBoostNextTurn: number;
  nextStackDepth: number;
  triggeredStackOverflow: boolean;
  heroSelfDamage: number;
  isCritical: boolean;
  justSortedBreak: boolean;
  logMessage: string;
  soundType: 'slash' | 'spell' | 'crit' | 'swap' | 'overflow';
}

export function executeHeroSkill(params: {
  hero: HeroClassConfig;
  skill: Skill;
  currentArray: number[];
  selectedIndices: number[];
  currentStackDepth: number;
  alreadySorted: boolean;
}): SkillExecutionResult {
  const { hero, skill, currentArray, selectedIndices, currentStackDepth, alreadySorted } = params;
  const arr = [...currentArray];
  const invBefore = countInversions(arr);

  let damageToMonster = 0;
  let shieldGain = 0;
  let ironGuardNextTurn = false;
  let dodgeBoostNextTurn = 0;
  let manaGain = skill.manaGain ?? 0;
  let nextStackDepth = currentStackDepth;
  let triggeredStackOverflow = false;
  let heroSelfDamage = 0;
  let isCritical = false;
  let logMessage = '';
  let soundType: SkillExecutionResult['soundType'] = 'slash';

  // Stack Overflow check for Recursion Mage
  if (hero.usesStack) {
    if (skill.resetsStack) {
      nextStackDepth = 0;
    } else if (skill.stackDelta) {
      nextStackDepth = currentStackDepth + skill.stackDelta;
      if (nextStackDepth > hero.maxSafeStack) {
        triggeredStackOverflow = true;
        heroSelfDamage = 20;
        nextStackDepth = 0;
        return {
          nextArray: arr,
          damageToMonster: 0,
          manaCost: skill.manaCost,
          manaGain: 0,
          shieldGain: 0,
          ironGuardNextTurn: false,
          dodgeBoostNextTurn: 0,
          nextStackDepth: 0,
          triggeredStackOverflow: true,
          heroSelfDamage: 20,
          isCritical: false,
          justSortedBreak: false,
          logMessage: `Tràn Ngăn Xếp (Stack Overflow)! Độ sâu vượt ngưỡng ${hero.maxSafeStack}, Pháp Sư nhận 20 sát thương ngược và hủy phép!`,
          soundType: 'overflow',
        };
      }
    }
  }

  const stackMultiplier = hero.usesStack ? 1 + currentStackDepth * 0.35 : 1;

  switch (skill.id) {
    case 'knight_o1_strike': {
      const idx = selectedIndices[0] ?? 0;
      const val = arr[idx];
      damageToMonster = 14 + val;
      if (idx > 0 && arr[idx] < arr[idx - 1]) {
        [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
        logMessage = `Truy Xuất O(1) tại [${idx}] (giá trị ${val}): gây ${damageToMonster} sát thương và đẩy phần tử về bên trái!`;
      } else {
        logMessage = `Truy Xuất O(1) tại [${idx}] (giá trị ${val}): gây ${damageToMonster} sát thương trực diện!`;
      }
      soundType = 'slash';
      break;
    }

    case 'knight_two_pointer_swap': {
      const [i, j] = selectedIndices;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      const invAfter = countInversions(arr);
      const deltaInv = Math.max(0, invBefore - invAfter);
      shieldGain = 12;
      damageToMonster = 18 + deltaInv * 5;
      isCritical = deltaInv >= 3;
      soundType = isCritical ? 'crit' : 'swap';
      logMessage =
        deltaInv > 0
          ? `Hoán Đổi Hai Con Trỏ [${i}] ↔ [${j}]: giảm ${deltaInv} cặp nghịch thế, gây ${damageToMonster} sát thương và nhận +12 Giáp!`
          : `Hoán Đổi Hai Con Trỏ [${i}] ↔ [${j}]: gây ${damageToMonster} sát thương và nhận +12 Giáp.`;
      break;
    }

    case 'knight_iron_partition': {
      ironGuardNextTurn = true;
      shieldGain = 8;
      // Place the smallest unsorted element into the first out-of-order position
      let swapped = false;
      for (let i = 0; i < arr.length - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < arr.length; j++) {
          if (arr[j] < arr[minIdx]) minIdx = j;
        }
        if (minIdx !== i) {
          [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
          swapped = true;
          break;
        }
      }
      damageToMonster = swapped ? 28 : 24;
      soundType = 'swap';
      logMessage = `Khiên Chọn Tối Thiểu: ${
        swapped ? 'cố định phần tử nhỏ nhất vào đúng vị trí, ' : ''
      }gây ${damageToMonster} sát thương và giảm 50% sát thương nhận lượt tới!`;
      break;
    }

    case 'knight_bubble_sweep': {
      let swaps = 0;
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] > arr[i + 1]) {
          [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
          swaps++;
        }
      }
      damageToMonster = 16 + swaps * 7;
      isCritical = swaps >= 3;
      soundType = isCritical ? 'crit' : 'slash';
      logMessage = `Liên Hoàn Nổi Bọt: chỉnh lại ${swaps} cặp liền kề, gây ${damageToMonster} sát thương!`;
      break;
    }

    case 'mage_base_case': {
      damageToMonster = 15;
      soundType = 'spell';
      logMessage = `Điểm Dừng Cơ Sở: xả Stack về 0, hồi +25 Mana và gây 15 sát thương phép.`;
      break;
    }

    case 'mage_clone_divide': {
      // Sorts a small adjacent pair in the left or right half
      let fixed = 0;
      const mid = Math.floor(arr.length / 2);
      for (let i = 0; i < mid - 1; i++) {
        if (arr[i] > arr[i + 1]) {
          [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
          fixed++;
          break;
        }
      }
      if (fixed === 0) {
        for (let i = mid; i < arr.length - 1; i++) {
          if (arr[i] > arr[i + 1]) {
            [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
            fixed++;
            break;
          }
        }
      }
      damageToMonster = Math.round(24 * stackMultiplier);
      isCritical = currentStackDepth >= 2;
      soundType = 'spell';
      logMessage = `Triệu Hồi Phân Thân (Stack ${nextStackDepth}/${hero.maxSafeStack}): gây ${damageToMonster} sát thương diện rộng!`;
      break;
    }

    case 'mage_quicksort_pivot': {
      const pivotIdx = selectedIndices[0] ?? Math.floor(arr.length / 2);
      const pivotVal = arr[pivotIdx];
      const less = arr.filter((v) => v < pivotVal);
      const equal = arr.filter((v) => v === pivotVal);
      const greater = arr.filter((v) => v > pivotVal);
      const partitioned = [...less, ...equal, ...greater];

      let moved = 0;
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] !== partitioned[i]) moved++;
        arr[i] = partitioned[i];
      }
      damageToMonster = Math.round((24 + moved * 3) * stackMultiplier);
      isCritical = moved >= 3 || currentStackDepth >= 2;
      soundType = isCritical ? 'crit' : 'spell';
      logMessage = `Quicksort Phân Hoạch quanh Pivot ${pivotVal}: sắp lại ${moved} vị trí, gây ${damageToMonster} sát thương!`;
      break;
    }

    case 'mage_merge_sort': {
      // Merge-sort the unsorted segment or half the array cleanly
      const mid = Math.ceil(arr.length / 2);
      const leftSorted = [...arr.slice(0, mid)].sort((a, b) => a - b);
      const rightPart = arr.slice(mid);
      const leftChanged = leftSorted.some((v, idx) => v !== arr[idx]);
      if (leftChanged) {
        for (let i = 0; i < mid; i++) arr[i] = leftSorted[i];
      } else {
        const rightSorted = [...rightPart].sort((a, b) => a - b);
        for (let i = mid; i < arr.length; i++) arr[i] = rightSorted[i - mid];
      }
      damageToMonster = Math.round(38 * stackMultiplier);
      isCritical = true;
      soundType = 'crit';
      logMessage = `Merge Sort Hợp Nhất (Stack ${nextStackDepth}/${hero.maxSafeStack}): hợp nhất một nửa dãy số, giáng ${damageToMonster} sát thương nổ!`;
      break;
    }

    case 'assassin_hash_lookup': {
      const idx = selectedIndices[0] ?? 0;
      const targetVal = arr[idx];
      const freq = getFrequencyMap(arr);
      const isCollision = (freq[targetVal] ?? 0) >= 2;
      manaGain = 10;

      if (isCollision) {
        isCritical = true;
        damageToMonster = 36;
        // Pull duplicate pair closer toward sorted order
        const sorted = getSortedReference(arr);
        const desiredIdx = sorted.indexOf(targetVal);
        if (desiredIdx !== -1 && arr[desiredIdx] !== targetVal) {
          [arr[idx], arr[desiredIdx]] = [arr[desiredIdx], arr[idx]];
        }
        soundType = 'crit';
        logMessage = `Tra Cứu Điểm Yếu [${idx}] = ${targetVal} (Phát hiện Hash Collision!): CHÍ MẠNG x2 gây ${damageToMonster} sát thương & hồi +10 Nội năng!`;
      } else {
        damageToMonster = 18;
        soundType = 'slash';
        logMessage = `Tra Cứu Điểm Yếu [${idx}] = ${targetVal}: gây ${damageToMonster} sát thương & hồi +10 Nội năng.`;
      }
      break;
    }

    case 'assassin_phantom_dodge': {
      dodgeBoostNextTurn = 0.85;
      damageToMonster = 18;
      // Nudge minimum unsorted value left by 1
      for (let i = 1; i < arr.length; i++) {
        if (arr[i] < arr[i - 1]) {
          [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
          break;
        }
      }
      soundType = 'swap';
      logMessage = `Ảo Ảnh Né Tránh: gây 18 sát thương và nâng tỉ lệ né đòn lên 85% trong lượt tới!`;
      break;
    }

    case 'assassin_collision_strike': {
      // Fix the largest inversion pair in the array
      let bestI = 0;
      let bestJ = 0;
      let maxDiff = -1;
      for (let i = 0; i < arr.length; i++) {
        for (let j = i + 1; j < arr.length; j++) {
          if (arr[i] > arr[j] && arr[i] - arr[j] > maxDiff) {
            maxDiff = arr[i] - arr[j];
            bestI = i;
            bestJ = j;
          }
        }
      }
      if (maxDiff > 0) {
        [arr[bestI], arr[bestJ]] = [arr[bestJ], arr[bestI]];
      }
      damageToMonster = 32;
      isCritical = maxDiff > 0;
      soundType = isCritical ? 'crit' : 'slash';
      logMessage =
        maxDiff > 0
          ? `Xung Đột Băm: đảo cặp lệch lớn nhất [${bestI}] ↔ [${bestJ}], gây 32 sát thương xuyên giáp!`
          : `Xung Đột Băm: gây 32 sát thương xuyên giáp!`;
      break;
    }

    case 'assassin_counting_strike': {
      // Lock up to 2 smallest unsorted positions into sorted order
      const sorted = getSortedReference(arr);
      let locked = 0;
      for (let i = 0; i < arr.length && locked < 2; i++) {
        if (arr[i] !== sorted[i]) {
          const findIdx = arr.findIndex((v, pos) => pos > i && v === sorted[i]);
          if (findIdx !== -1) {
            [arr[i], arr[findIdx]] = [arr[findIdx], arr[i]];
            locked++;
          }
        }
      }
      damageToMonster = 36;
      isCritical = locked >= 2;
      soundType = 'crit';
      logMessage = `Sắp Xếp Đếm: khóa chuẩn ${locked} phần tử vào đúng vị trí tăng dần và gây 36 sát thương!`;
      break;
    }
  }

  // Apply Staggered 1.5x multiplier if already sorted prior to this strike
  if (alreadySorted && damageToMonster > 0) {
    damageToMonster = Math.round(damageToMonster * 1.5);
    logMessage += ' (Sát thương x1.5 lên mục tiêu Vỡ Trạng Thái!)';
  }

  // Check if this attack just completed sorting the monster's array!
  const nowSorted = isSortedAscending(arr);
  const justSortedBreak = !alreadySorted && nowSorted;
  if (justSortedBreak) {
    damageToMonster += 30;
    isCritical = true;
    logMessage += ' PHÁ VỠ TRẠNG THÁI! Dãy số đã tăng dần hoàn hảo: +30 sát thương kết liễu & khóa hồi máu vĩnh viễn!';
  }

  return {
    nextArray: arr,
    damageToMonster,
    manaCost: skill.manaCost,
    manaGain,
    shieldGain,
    ironGuardNextTurn,
    dodgeBoostNextTurn,
    nextStackDepth,
    triggeredStackOverflow,
    heroSelfDamage,
    isCritical,
    justSortedBreak,
    logMessage,
    soundType,
  };
}
