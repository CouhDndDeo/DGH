export type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20';

export type RollOutcome = 'critical' | 'hope' | 'fear' | 'none';

export interface DualRollResult {
  hopeRoll: number;
  fearRoll: number;
  modifier: number;
  total: number;
  outcome: RollOutcome;
  timestamp: number;
  traitName: string;
}

export interface DamageRollResult {
  die: DieType;
  rolls: number[];
  modifier: number;
  total: number;
  timestamp: number;
  label: string;
}

export type RollHistoryItem =
  | { type: 'dual'; data: DualRollResult }
  | { type: 'damage'; data: DamageRollResult };

export interface Trait {
  name: string;
  modifier: number;
}

export const TRAITS: Trait[] = [
  { name: 'Ловкость', modifier: 0 },
  { name: 'Сила', modifier: 0 },
  { name: 'Финес', modifier: 0 },
  { name: 'Инстинкт', modifier: 0 },
  { name: 'Присутствие', modifier: 0 },
  { name: 'Знание', modifier: 0 },
];

export const DIE_SIDES: Record<DieType, number> = {
  d4: 4,
  d6: 6,
  d8: 8,
  d10: 10,
  d12: 12,
  d20: 20,
};

// ── Character Sheet ───────────────────────────────────────────────

export type ArmorSlot = 'heavy' | 'medium' | 'light' | 'none';

export interface Weapon {
  id: string;
  name: string;
  isCustom: boolean;
  dieType: DieType;
  diceCount: number;
  modifier: number;
  trait: string;
  range: string;
  note: string;
  attackHint?: string;
}

export interface CharacterData {
  // Identity
  name: string;
  pronouns: string;
  class: string;
  subclass: string;
  ancestry: string;
  community: string;
  level: number;
  xp: number;

  // Traits
  traits: Trait[];

  // HP & Armor
  hpMax: number;
  hpCurrent: number;
  stressMax: number;
  stressCurrent: number;
  armorName: string;
  armorScore: number;
  armorCurrent: number;
  armorSlot: ArmorSlot;
  majorThreshold: number;
  severeThreshold: number;

  // Hope
  hopeMax: number;
  hopeCurrent: number;

  // Proficiency & Evasion
  proficiency: number;
  evasion: number;

  // Gold & Inventory
  gold: number;
  inventory: string;

  // Weapons
  weapons: Weapon[];

  // Class features / abilities
  classFeatures: string;
  domainCards: string;

  // Notes
  notes: string;
  bonds: string;
  background: string;

  // Experiences
  experiences: string[];

  // Appearance
  appearance: string;

  // Avatar
  avatarUrl: string;

  // Custom options
  customClasses: { name: string; subclasses: string[] }[];
  customAncestries: string[];
}

export const DEFAULT_CHARACTER: CharacterData = {
  name: '',
  pronouns: '',
  class: '',
  subclass: '',
  ancestry: '',
  community: '',
  level: 1,
  xp: 0,

  traits: TRAITS.map(t => ({ ...t })),

  hpMax: 6,
  hpCurrent: 6,
  stressMax: 6,
  stressCurrent: 0,
  armorName: '',
  armorScore: 0,
  armorCurrent: 0,
  armorSlot: 'none',
  majorThreshold: 7,
  severeThreshold: 14,

  hopeMax: 5,
  hopeCurrent: 0,

  proficiency: 1,
  evasion: 10,

  gold: 0,
  inventory: '',

  weapons: [],

  classFeatures: '',
  domainCards: '',

  notes: '',
  bonds: '',
  background: '',
  experiences: ['', '', ''],
  appearance: '',

  avatarUrl: '',
  customClasses: [],
  customAncestries: [],
};

// ── Official Daggerheart classes (daggerheart.su/class) ─────────────
export interface ClassEntry {
  name: string;
  subclasses: SubclassEntry[];
  isCustom?: boolean;
}

export interface SubclassEntry {
  name: string;
  description?: string;
}

export const CLASSES: ClassEntry[] = [
  {
    name: 'Ассасин',
    subclasses: [
      { name: 'Гильдия отравителей', description: 'Мастер ядов и тихих убийств' },
      { name: 'Гильдия палачей', description: 'Специалист по ликвидации целей' },
    ],
  },
  {
    name: 'Бард',
    subclasses: [
      { name: 'Трубадур', description: 'Мастер вдохновения и поднятия духа союзников' },
      { name: 'Оратор', description: 'Искусный манипулятор и исполнитель' },
    ],
  },
  {
    name: 'Боец',
    subclasses: [
      { name: 'Джаггернаут', description: 'Несокрушимая машина разрушения' },
      { name: 'Мастер боевых искусств', description: 'Виртуоз ближнего боя' },
    ],
  },
  {
    name: 'Ведьма',
    subclasses: [
      { name: 'Лунная', description: 'Черпает силу из лунного света и тайн ночи' },
      { name: 'Ведунья', description: 'Хранительница древних ритуалов и зелий' },
    ],
  },
  {
    name: 'Воин',
    subclasses: [
      { name: 'Зов храбреца', description: 'Бесстрашный лидер на поле боя' },
      { name: 'Зов истребителя', description: 'Специалист по уничтожению врагов' },
    ],
  },
  {
    name: 'Волшебник',
    subclasses: [
      { name: 'Школа знаний', description: 'Учёный маг, постигающий законы магии' },
      { name: 'Школа войны', description: 'Боевой маг, превращающий знания в оружие' },
    ],
  },
  {
    name: 'Друид',
    subclasses: [
      { name: 'Хранитель стихий', description: 'Повелитель природных сил' },
      { name: 'Хранитель жизни', description: 'Целитель и защитник живого мира' },
    ],
  },
  {
    name: 'Колдун',
    subclasses: [
      { name: 'Пакт мести', description: 'Заключил сделку ради возмездия' },
      { name: 'Пакт вечности', description: 'Ищет бессмертие через тёмный договор' },
    ],
  },
  {
    name: 'Кровавый охотник',
    subclasses: [
      { name: 'Орден призрачного убийцы', description: 'Охотники на нечисть из теней' },
      { name: 'Орден мутанта', description: 'Используют мутагены для усиления себя' },
      { name: 'Орден оборотня', description: 'Черпают силу из звериного начала' },
    ],
  },
  {
    name: 'Плут',
    subclasses: [
      { name: 'Тень', description: 'Мастер скрытности и внезапных атак' },
      { name: 'Синдикат', description: 'Связан с преступным миром и его ресурсами' },
    ],
  },
  {
    name: 'Серафим',
    subclasses: [
      { name: 'Божественный воитель', description: 'Воплощение священной силы в бою' },
      { name: 'Крылатый страж', description: 'Защитник с небесными крыльями' },
    ],
  },
  {
    name: 'Следопыт',
    subclasses: [
      { name: 'Странник', description: 'Мастер выживания и дальних походов' },
      { name: 'Звериные узы', description: 'Повелитель зверей и природных союзников' },
    ],
  },
  {
    name: 'Страж',
    subclasses: [
      { name: 'Заступник', description: 'Непробиваемый щит для союзников' },
      { name: 'Мститель', description: 'Карает врагов именем справедливости' },
    ],
  },
  {
    name: 'Чародей',
    subclasses: [
      { name: 'Первозданное начало', description: 'Черпает силу из древней магии мира' },
      { name: 'Стихийное начало', description: 'Управляет разрушительными стихиями' },
    ],
  },
];

export const CLASS_NAMES = CLASSES.map(c => c.name);

// ── Official Daggerheart ancestries (daggerheart.su/ancestry) ───────
export interface AncestryEntry {
  name: string;
  description?: string;
  isCustom?: boolean;
}

export const ANCESTRIES: AncestryEntry[] = [
  { name: 'Акван', description: 'Водные существа, рождённые из морских глубин' },
  { name: 'Аэрис', description: 'Воздушные создания, несущие силу ветра и бури' },
  { name: 'Великан', description: 'Огромные существа с великанской кровью и силой' },
  { name: 'Галапа', description: 'Черепахоподобные существа с мощным панцирем' },
  { name: 'Гном', description: 'Маленькие изобретатели с тягой к механизмам и магии' },
  { name: 'Гоблин', description: 'Хитрые и ловкие создания, мастера выживания' },
  { name: 'Дварф', description: 'Крепкие горные жители, закалённые подземными испытаниями' },
  { name: 'Драконорожденный', description: 'Потомки драконов с чешуёй и врождённым дыханием стихий' },
  { name: 'Игнис', description: 'Огненные существа, рождённые из вулканических глубин' },
  { name: 'Инфернис', description: 'Отпрыски инфернального мира с тёмной магией в крови' },
  { name: 'Катари', description: 'Кошкоподобные существа с острыми чувствами и грацией' },
  { name: 'Кланк', description: 'Механические создания, ожившие благодаря магии' },
  { name: 'Орк', description: 'Могучие воины с зелёной кожей и несгибаемой волей' },
  { name: 'Полурослик', description: 'Маленькие и ловкие, с удачей как врождённым даром' },
  { name: 'Риббет', description: 'Лягушкоподобные прыгуны, мастера водных мест' },
  { name: 'Симиан', description: 'Обезьяноподобные ловкачи с острым умом' },
  { name: 'Терран', description: 'Земляные существа, связанные с силой камня и почвы' },
  { name: 'Фавн', description: 'Козлоногие создания, хранители лесных тайн' },
  { name: 'Фангрил', description: 'Существа с клыками и звериной природой' },
  { name: 'Фейри', description: 'Хрупкие создания из мира Фей с природной магией' },
  { name: 'Фирболг', description: 'Великаньи полукровки, хранители лесных духов' },
  { name: 'Человек', description: 'Самое распространённое и адаптивное существо мира' },
  { name: 'Эльф', description: 'Древний народ, связанный с природой и магией' },
  { name: 'Эфирис', description: 'Эфирные существа, сотканные из чистой магической энергии' },
];

export const ANCESTRY_NAMES = ANCESTRIES.map(a => a.name);

// ── Official Daggerheart communities ─────────────────────────────────
export const COMMUNITIES = [
  'Высшее общество',
  'Криминальный синдикат',
  'Рабочий класс',
  'Религиозное',
  'Учёное',
  'Природное',
  'Странствующее',
  'Военное',
  'Гильдейское',
  'Выжившие',
  'Иное',
];

// ── Armor presets with thresholds (daggerheart.su/equipment) ─────────
export interface ArmorPreset {
  slot: ArmorSlot;
  label: string;
  name: string;
  score: number;
  major: number;
  severe: number;
  description: string;
  feature?: string;
}

export const ARMOR_PRESETS: ArmorPreset[] = [
  {
    slot: 'none',
    label: 'Без брони',
    name: 'Без брони',
    score: 0,
    major: 5,
    severe: 10,
    description: 'Без защиты',
    feature: '—',
  },
  {
    slot: 'light',
    label: 'Лёгкая броня',
    name: 'Кожаная броня',
    score: 1,
    major: 7,
    severe: 14,
    description: 'Кожаная, стёганая',
    feature: 'Без штрафов к скрытности',
  },
  {
    slot: 'light',
    label: 'Лёгкая броня',
    name: 'Кольчужная рубаха',
    score: 2,
    major: 8,
    severe: 15,
    description: 'Лёгкая кольчуга',
    feature: 'Лёгкая и гибкая',
  },
  {
    slot: 'medium',
    label: 'Средняя броня',
    name: 'Чешуйчатая броня',
    score: 2,
    major: 10,
    severe: 20,
    description: 'Чешуйчатая',
    feature: 'Сбалансированная защита',
  },
  {
    slot: 'medium',
    label: 'Средняя броня',
    name: 'Кольчуга',
    score: 3,
    major: 11,
    severe: 21,
    description: 'Стандартная кольчуга',
    feature: 'Надёжная защита',
  },
  {
    slot: 'heavy',
    label: 'Тяжёлая броня',
    name: 'Латная броня',
    score: 3,
    major: 14,
    severe: 28,
    description: 'Полная латная броня',
    feature: 'Максимальная защита',
  },
  {
    slot: 'heavy',
    label: 'Тяжёлая броня',
    name: 'Пластинчатая броня',
    score: 4,
    major: 15,
    severe: 30,
    description: 'Наборная пластинчатая',
    feature: 'Лучшая броня в мире',
  },
];

export const ARMOR_NAMES = ['Без брони', ...ARMOR_PRESETS.filter(a => a.slot !== 'none').map(a => a.name)];

// ── Official Daggerheart weapons (daggerheart.su/equipment) ──────────
export interface WeaponTemplate {
  name: string;
  category: string;
  diceCount: number;
  dieType: DieType;
  modifier: number;
  trait: string;
  range: string;
  feature: string;
  attackHint: string;
}

export const WEAPON_TEMPLATES: WeaponTemplate[] = [
  // ─── Ближнее оружие ────────────────────────────────
  {
    name: 'Кинжал',
    category: 'Ближнее',
    diceCount: 1,
    dieType: 'd6',
    modifier: 0,
    trait: 'Финес',
    range: 'Ближний (вплотную)',
    feature: 'Лёгкое. Можно использовать скрытно.',
    attackHint: 'Бросок Финеса. Лёгкое и незаметное. Используй для скрытных атак или в качестве запасного оружия.',
  },
  {
    name: 'Короткий меч',
    category: 'Ближнее',
    diceCount: 1,
    dieType: 'd8',
    modifier: 0,
    trait: 'Финес',
    range: 'Ближний (вплотную)',
    feature: 'Лёгкое. Быстрые удары.',
    attackHint: 'Бросок Финеса. Быстрое и точное оружие для ближнего боя. Подходит для двуручного стиля.',
  },
  {
    name: 'Длинный меч',
    category: 'Ближнее',
    diceCount: 1,
    dieType: 'd10',
    modifier: 0,
    trait: 'Сила',
    range: 'Ближний (вплотную)',
    feature: 'Можно использовать двуручным хватом (d12).',
    attackHint: 'Бросок Силы. Универсальное оружие. При двуручном хвате урон возрастает до d12.',
  },
  {
    name: 'Боевой топор',
    category: 'Ближнее',
    diceCount: 1,
    dieType: 'd10',
    modifier: 0,
    trait: 'Сила',
    range: 'Ближний (вплотную)',
    feature: 'Свирепое. +1 урон за каждую использованную броню цели.',
    attackHint: 'Бросок Силы. Рубит броню. Чем толще доспех врага — тем больше урона наносит топор.',
  },
  {
    name: 'Двуручный меч',
    category: 'Ближнее',
    diceCount: 2,
    dieType: 'd8',
    modifier: 0,
    trait: 'Сила',
    range: 'Ближний (вплотную)',
    feature: 'Тяжёлое. Урон 2d8.',
    attackHint: 'Бросок Силы. Мощный удар двуручным клинком. Огромный урон, но медленнее.',
  },
  {
    name: 'Боевой молот',
    category: 'Ближнее',
    diceCount: 1,
    dieType: 'd12',
    modifier: 0,
    trait: 'Сила',
    range: 'Ближний (вплотную)',
    feature: 'Тяжёлое. Сбивает с ног при ударе.',
    attackHint: 'Бросок Силы. Сокрушительный удар. При успехе может сбить врага с ног.',
  },
  {
    name: 'Копьё',
    category: 'Ближнее',
    diceCount: 1,
    dieType: 'd8',
    modifier: 0,
    trait: 'Сила',
    range: 'Ближний (досягаемость)',
    feature: 'Досягаемость. Атакуй врагов на расстоянии 1 клетки.',
    attackHint: 'Бросок Силы. Атакуй врагов на расстоянии. Отличное оружие против приближающихся противников.',
  },
  {
    name: 'Алебарда',
    category: 'Ближнее',
    diceCount: 1,
    dieType: 'd10',
    modifier: 0,
    trait: 'Сила',
    range: 'Ближний (досягаемость)',
    feature: 'Досягаемость. Тяжёлое. Можно атаковать по площади.',
    attackHint: 'Бросок Силы. Длинное древковое оружие. Досягаемость позволяет атаковать из-за союзников.',
  },
  {
    name: 'Кастет',
    category: 'Ближнее',
    diceCount: 1,
    dieType: 'd6',
    modifier: 0,
    trait: 'Ловкость',
    range: 'Ближний (вплотную)',
    feature: 'Лёгкое. Безоружная атака усилена.',
    attackHint: 'Бросок Ловкости. Быстрый удар кулаком. Хорош в сочетании с боевыми приёмами.',
  },
  {
    name: 'Серп',
    category: 'Ближнее',
    diceCount: 1,
    dieType: 'd6',
    modifier: 0,
    trait: 'Финес',
    range: 'Ближний (вплотную)',
    feature: 'Лёгкое. Кровотечение: −1 HP в начале хода врага.',
    attackHint: 'Бросок Финеса. Наносит кровоточащие раны. Хорош против целей с большим запасом HP.',
  },
  // ─── Дальнее оружие ────────────────────────────────
  {
    name: 'Короткий лук',
    category: 'Дальнее',
    diceCount: 1,
    dieType: 'd6',
    modifier: 0,
    trait: 'Ловкость',
    range: 'Дальний (малый)',
    feature: 'Лёгкое. Быстрая перезарядка.',
    attackHint: 'Бросок Ловкости. Быстрый лук для манёвренного боя. Хорош при движении.',
  },
  {
    name: 'Длинный лук',
    category: 'Дальнее',
    diceCount: 1,
    dieType: 'd8',
    modifier: 0,
    trait: 'Ловкость',
    range: 'Дальний (большой)',
    feature: 'Точное. +1 урон если цель неподвижна.',
    attackHint: 'Бросок Ловкости. Точный дальний бой. Бонус к урону против неподвижных целей.',
  },
  {
    name: 'Арбалет',
    category: 'Дальнее',
    diceCount: 1,
    dieType: 'd10',
    modifier: 0,
    trait: 'Ловкость',
    range: 'Дальний (большой)',
    feature: 'Точное. Медленная перезарядка (1 действие).',
    attackHint: 'Бросок Ловкости. Мощный выстрел. Требует действие на перезарядку, но наносит большой урон.',
  },
  {
    name: 'Ручной арбалет',
    category: 'Дальнее',
    diceCount: 1,
    dieType: 'd6',
    modifier: 0,
    trait: 'Финес',
    range: 'Дальний (малый)',
    feature: 'Лёгкое. Можно использовать скрытно.',
    attackHint: 'Бросок Финеса. Компактное и скрытное. Можно использовать одной рукой.',
  },
  {
    name: 'Дротики',
    category: 'Дальнее',
    diceCount: 1,
    dieType: 'd4',
    modifier: 0,
    trait: 'Ловкость',
    range: 'Дальний (малый)',
    feature: 'Лёгкое. 3 дротика в одной атаке.',
    attackHint: 'Бросок Ловкости. Быстрые метательные снаряды. Можно бросить несколько за раз.',
  },
  {
    name: 'Праща',
    category: 'Дальнее',
    diceCount: 1,
    dieType: 'd6',
    modifier: 0,
    trait: 'Ловкость',
    range: 'Дальний (малый)',
    feature: 'Боеприпасы — камни (неограниченно).',
    attackHint: 'Бросок Ловкости. Дешёвое и доступное оружие. Камни как боеприпасы всегда под рукой.',
  },
  {
    name: 'Метательные ножи',
    category: 'Дальнее',
    diceCount: 1,
    dieType: 'd4',
    modifier: 0,
    trait: 'Финес',
    range: 'Дальний (малый)',
    feature: 'Лёгкое. Можно метнуть несколько за раз.',
    attackHint: 'Бросок Финеса. Точные метательные ножи. Лёгкие и быстрые.',
  },
  // ─── Магическое ────────────────────────────────────
  {
    name: 'Магический посох',
    category: 'Магическое',
    diceCount: 1,
    dieType: 'd8',
    modifier: 0,
    trait: 'Знание',
    range: 'Дальний (малый)',
    feature: 'Магическое. +1 к броскам заклинаний.',
    attackHint: 'Бросок Знания. Проводник магической энергии. Усиливает заклинания и магические атаки.',
  },
  {
    name: 'Волшебная палочка',
    category: 'Магическое',
    diceCount: 1,
    dieType: 'd6',
    modifier: 0,
    trait: 'Знание',
    range: 'Дальний (малый)',
    feature: 'Магическое. Лёгкое. Точные магические снаряды.',
    attackHint: 'Бросок Знания. Быстрая и точная магическая атака. Хороша для мобильных магов.',
  },
  {
    name: 'Арканная орбита',
    category: 'Магическое',
    diceCount: 1,
    dieType: 'd10',
    modifier: 0,
    trait: 'Знание',
    range: 'Дальний (большой)',
    feature: 'Магическое. Парит вокруг тебя, атакует автоматически.',
    attackHint: 'Бросок Знания. Парящий магический предмет. Атакует врагов вокруг тебя автоматически.',
  },
  {
    name: 'Священный символ',
    category: 'Магическое',
    diceCount: 1,
    dieType: 'd6',
    modifier: 0,
    trait: 'Присутствие',
    range: 'Ближний (вплотную)',
    feature: 'Магическое. +1 к исцелению союзников.',
    attackHint: 'Бросок Присутствия. Усиливает исцеление и поддержку. Может наносить урон нежити.',
  },
  {
    name: 'Природный тотем',
    category: 'Магическое',
    diceCount: 1,
    dieType: 'd8',
    modifier: 0,
    trait: 'Инстинкт',
    range: 'Дальний (малый)',
    feature: 'Магическое. Призывает природные силы.',
    attackHint: 'Бросок Инстинкта. Призывает силы природы для атаки. Хорош для друидов.',
  },
];

export const WEAPON_CATEGORIES = ['Ближнее', 'Дальнее', 'Магическое'];
