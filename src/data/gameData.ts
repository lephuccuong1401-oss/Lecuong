import { HeroClassConfig, MonsterConfig } from '../types/game';

export const ARENA_BACKDROP_URL =
  '/src/assets/images/arena_stone_backdrop_1796351580228.jpg';

export const HERO_CLASSES: HeroClassConfig[] = [
  {
    id: 'array_knight',
    name: 'Chiến Binh Mảng',
    englishName: 'Array Knight',
    roleSummary:
      'Phòng thủ kiên cố, truy xuất sức mạnh tức thì tại mọi chỉ số, chuyên trị các đòn đánh trực diện và kiểm soát trật tự.',
    complexityTag: 'O(1) Truy xuất · Giáp cao',
    maxHp: 140,
    maxMana: 80,
    manaLabel: 'Thể lực',
    baseArmor: 6,
    baseDodge: 0.08,
    usesStack: false,
    maxSafeStack: 0,
    portraitUrl: '/src/assets/images/hero_array_knight_1796351581424.jpg',
    accentHex: '#38BDF8',
    strengths: [
      'HP tối đa 140 và Giáp cơ bản 6 giúp trụ vững trước đòn va chạm.',
      'Hoán đổi trực tiếp 2 vị trí bất kỳ (Two-Pointer Swap) để khóa hồi máu.',
      'Dựng Khiên Mảng giảm 50% sát thương ở lượt quái vật.',
    ],
    skills: [
      {
        id: 'knight_o1_strike',
        name: 'Truy Xuất O(1)',
        complexity: 'O(1)',
        manaCost: 0,
        targetMode: 'single_index',
        targetHint: 'Chọn 1 ô số trên cơ thể quái vật để tấn công trực diện',
        summary: 'Đánh thẳng vào chỉ số đã chọn, gây 14 + giá trị ô sát thương và đẩy số nhỏ sang trái.',
      },
      {
        id: 'knight_two_pointer_swap',
        name: 'Hoán Đổi Hai Con Trỏ',
        complexity: 'O(1)',
        manaCost: 15,
        targetMode: 'two_indices',
        targetHint: 'Chọn 2 ô số bất kỳ để hoán đổi vị trí cho nhau',
        summary: 'Hoán đổi 2 phần tử, tăng +12 Giáp tạm thời và cộng dồn sát thương theo độ giảm hỗn loạn.',
      },
      {
        id: 'knight_iron_partition',
        name: 'Khiên Chọn Tối Thiểu',
        complexity: 'O(n)',
        manaCost: 25,
        targetMode: 'none',
        summary: 'Đặt số nhỏ nhất chưa đúng chỗ về vị trí chuẩn, gây 26 sát thương và giảm 50% sát thương nhận.',
      },
      {
        id: 'knight_bubble_sweep',
        name: 'Liên Hoàn Nổi Bọt',
        complexity: 'O(n)',
        manaCost: 35,
        targetMode: 'none',
        summary: 'Quét 1 lượt Bubble Sort qua toàn bộ dãy số, gây sát thương lớn cho mỗi cặp nghịch thế được sửa.',
      },
    ],
  },
  {
    id: 'recursion_mage',
    name: 'Pháp Sư Đệ Quy',
    englishName: 'Recursion Mage',
    roleSummary:
      'Sức công phá diện rộng cực lớn, triệu hồi phân thân chia để trị, nhưng cần cẩn thận kẻo cạn Mana hoặc tràn ngăn xếp.',
    complexityTag: 'O(n log n) Sát thương · Stack Depth',
    maxHp: 100,
    maxMana: 100,
    manaLabel: 'Mana',
    baseArmor: 2,
    baseDodge: 0.12,
    usesStack: true,
    maxSafeStack: 3,
    portraitUrl: '/src/assets/images/hero_recursion_mage_1796351581363.jpg',
    accentHex: '#F59E0B',
    strengths: [
      'Cộng dồn tầng Đệ Quy giúp khuếch đại sát thương phép lên đến +105%.',
      'Quicksort Phân Hoạch và Merge Sort Hợp Nhất tái cấu trúc dãy số cực nhanh.',
    ],
    warningNote:
      'Cảnh báo Stack Overflow: Nếu tầng đệ quy vượt quá 3 mà chưa dùng Điểm Dừng Cơ Sở, bạn mất 20 HP và bị choáng!',
    skills: [
      {
        id: 'mage_base_case',
        name: 'Điểm Dừng Cơ Sở',
        complexity: 'O(1)',
        manaCost: 0,
        manaGain: 25,
        targetMode: 'none',
        resetsStack: true,
        summary: 'Xả toàn bộ tầng Đệ Quy về 0 an toàn, hồi +25 Mana và gây 15 sát thương phép.',
      },
      {
        id: 'mage_clone_divide',
        name: 'Triệu Hồi Phân Thân',
        complexity: 'T(n/2)',
        manaCost: 20,
        targetMode: 'none',
        stackDelta: 1,
        summary: 'Tăng +1 tầng Đệ Quy. Phân tách dãy số và gây 24 sát thương khuếch đại theo độ sâu Stack.',
      },
      {
        id: 'mage_quicksort_pivot',
        name: 'Quicksort Phân Hoạch',
        complexity: 'O(n log n)',
        manaCost: 30,
        targetMode: 'pivot_index',
        targetHint: 'Chọn 1 ô số làm Pivot để phân hoạch dãy số thành 2 phe',
        stackDelta: 1,
        summary: 'Tăng +1 tầng Đệ Quy. Đưa số nhỏ hơn Pivot sang trái, lớn hơn sang phải và dồn sát thương cực mạnh.',
      },
      {
        id: 'mage_merge_sort',
        name: 'Merge Sort Hợp Nhất',
        complexity: 'O(n log n)',
        manaCost: 40,
        targetMode: 'none',
        stackDelta: 2,
        summary: 'Tăng +2 tầng Đệ Quy. Hợp nhất chuẩn nửa dãy số đang rối và giáng 40 sát thương nổ.',
      },
    ],
  },
  {
    id: 'hash_assassin',
    name: 'Sát Thủ Băm',
    englishName: 'Hash Assassin',
    roleSummary:
      'Tốc độ ánh sáng, tìm điểm yếu trùng lặp chỉ trong chớp mắt và né tránh mọi đòn đánh rườm rà.',
    complexityTag: 'O(1) Chí mạng · Né tránh cao',
    maxHp: 110,
    maxMana: 90,
    manaLabel: 'Nội năng',
    baseArmor: 3,
    baseDodge: 0.35,
    usesStack: false,
    maxSafeStack: 0,
    portraitUrl: '/src/assets/images/hero_hash_assassin_1796351582028.jpg',
    accentHex: '#10B981',
    strengths: [
      'Tỉ lệ né tránh cơ bản 35% và có thể nâng lên 85% trong chớp mắt.',
      'Phát hiện giá trị trùng lặp (Hash Collision) để kích hoạt đòn chí mạng x2.',
    ],
    skills: [
      {
        id: 'assassin_hash_lookup',
        name: 'Tra Cứu Điểm Yếu O(1)',
        complexity: 'O(1)',
        manaCost: 0,
        targetMode: 'single_index',
        targetHint: 'Chọn 1 ô số — nếu giá trị đó xuất hiện từ 2 lần trở lên sẽ Chí Mạng x2!',
        summary: 'Băm giá trị tại ô chọn: gây 18 sát thương (x2 lên 36 nếu trùng giá trị trong mảng) và hồi +10 Nội năng.',
      },
      {
        id: 'assassin_phantom_dodge',
        name: 'Ảo Ảnh Né Tránh',
        complexity: 'O(1)',
        manaCost: 15,
        targetMode: 'none',
        summary: 'Chém nhanh gây 18 sát thương và nâng Né Tránh lên 85% trong lượt phản công của quái.',
      },
      {
        id: 'assassin_collision_strike',
        name: 'Xung Đột Băm',
        complexity: 'O(n)',
        manaCost: 25,
        targetMode: 'none',
        summary: 'Gom các phần tử trùng khóa hoặc cặp nghịch thế rõ nhất về đúng trật tự, gây 32 sát thương xuyên giáp.',
      },
      {
        id: 'assassin_counting_strike',
        name: 'Sắp Xếp Đếm',
        complexity: 'O(n+k)',
        manaCost: 35,
        targetMode: 'none',
        summary: 'Đếm tần suất toàn mảng và khóa chuẩn 2 phần tử nhỏ nhất vào vị trí cuối cùng, gây 36 sát thương.',
      },
    ],
  },
];

export const MONSTERS: MonsterConfig[] = [
  {
    id: 'sorting_slime',
    stage: 1,
    name: 'Slime Sắp Xếp',
    englishName: 'Sorting Slime',
    maxHp: 100,
    initialArray: [5, 2, 9, 1, 5, 6],
    healPerTurn: 8,
    baseAttack: 14,
    spriteUrl: '/src/assets/images/monster_sorting_slime_1796351581908.jpg',
    traitDescription:
      'Cơ thể chứa dãy số hỗn loạn. Nếu chưa được đưa về trật tự tăng dần, Slime sẽ hồi +8 HP mỗi cuối lượt!',
  },
  {
    id: 'graph_golem',
    stage: 2,
    name: 'Golem Đồ Thị',
    englishName: 'Graph Golem',
    maxHp: 160,
    initialArray: [8, 3, 12, 3, 7, 15, 4],
    healPerTurn: 10,
    baseAttack: 18,
    spriteUrl: '/src/assets/images/monster_graph_golem_1796351582373.jpg',
    traitDescription:
      'Hộ vệ tầng sâu mang lõi trọng số hỗn loạn. Chừng nào lõi số chưa tăng dần, Golem hồi +10 HP mỗi lượt và giáng đòn nặng hơn.',
  },
];

export interface CodexEntry {
  title: string;
  complexity: string;
  category: string;
  description: string;
  tacticalTip: string;
}

export const ALGO_CODEX: CodexEntry[] = [
  {
    title: 'Truy xuất Mảng O(1)',
    complexity: 'O(1)',
    category: 'Chiến Binh Mảng',
    description:
      'Mảng (Array) lưu các phần tử liền kề trong bộ nhớ, cho phép đọc hoặc ghi bất kỳ chỉ số index nào trong thời gian hằng số O(1).',
    tacticalTip:
      'Dùng Hoán Đổi Hai Con Trỏ để đổi thẳng hai phần tử sai vị trí xa nhau, giảm nhanh số cặp nghịch thế của quái vật.',
  },
  {
    title: 'Đệ quy & Tràn ngăn xếp (Stack Overflow)',
    complexity: 'O(n log n)',
    category: 'Pháp Sư Đệ Quy',
    description:
      'Mỗi lần hàm tự gọi lại chính nó, một khung ngăn xếp (Stack Frame) được đẩy vào bộ nhớ. Nếu thiếu Điểm Dừng Cơ Sở (Base Case), ngăn xếp sẽ tràn.',
    tacticalTip:
      'Tích tối đa 3 tầng Đệ Quy để nhận hệ số sát thương lớn, sau đó dùng Điểm Dừng Cơ Sở để xả Stack và hồi Mana.',
  },
  {
    title: 'Bảng Băm & Xung Đột (Hash Collision)',
    complexity: 'O(1) trung bình',
    category: 'Sát Thủ Băm',
    description:
      'Bảng Băm ánh xạ khóa tới vị trí lưu trữ tức thì. Khi hai phần tử có cùng giá trị hoặc cùng mã băm (như hai số 5 trong [5, 2, 9, 1, 5, 6]), ta có xung đột băm.',
    tacticalTip:
      'Nhắm Tra Cứu Điểm Yếu vào các số bị trùng trong mảng quái vật để kích hoạt đòn Chí Mạng x2!',
  },
  {
    title: 'Cặp nghịch thế & Phá Vỡ Trạng Thái',
    complexity: 'Inversions',
    category: 'Cơ chế quái vật',
    description:
      'Một cặp (i < j) nhưng arr[i] > arr[j] gọi là một cặp nghịch thế. Dãy tăng dần có đúng 0 cặp nghịch thế.',
    tacticalTip:
      'Ngay khi đưa dãy số về 0 nghịch thế, quái vật ngừng hồi máu vĩnh viễn, chịu +30 sát thương phá vỡ và nhận x1.5 sát thương mọi đòn sau đó.',
  },
];
