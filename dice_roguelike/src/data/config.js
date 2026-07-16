const ACTION_TAGS = {
  WEAPON: "weapon",
  PHYSICAL: "physical",
  SLASHING: "slashing",
  MAGIC: "magic",
  FIRE: "fire",
};

const ACTION_TAG_LABELS = {
  [ACTION_TAGS.WEAPON]: "武器攻撃",
  [ACTION_TAGS.PHYSICAL]: "物理",
  [ACTION_TAGS.SLASHING]: "斬撃",
  [ACTION_TAGS.MAGIC]: "魔法",
  [ACTION_TAGS.FIRE]: "炎",
};

const ACTION_EFFECTS = {
  DAMAGE: "damage",
  BLOCK: "block",
  HEAL: "heal",
  STATUS: "status",
  BUFF: "buff",
};

const COMBAT_ACTION_TYPES = {
  ATTACK: "attack",
  DEFEND: "defend",
  WAIT: "wait",
};

const ACTION_EFFECT_LABELS = {
  [ACTION_EFFECTS.DAMAGE]: "ダメージ",
  [ACTION_EFFECTS.BLOCK]: "防御",
  [ACTION_EFFECTS.HEAL]: "回復",
  [ACTION_EFFECTS.STATUS]: "状態異常",
  [ACTION_EFFECTS.BUFF]: "強化",
};

const WEAPON_TYPES = {
  SWORD: "sword",
  DUAL_BLADES: "dualBlades",
};

const WEAPON_TYPE_LABELS = {
  [WEAPON_TYPES.SWORD]: "剣",
  [WEAPON_TYPES.DUAL_BLADES]: "双剣",
};

const TALENT_CATEGORIES = {
  COMBAT: "combat",
  EXPLORATION: "exploration",
  SPECIAL: "special",
  BODY: "body",
};

const TALENT_TAGS = {
  DAMAGE: "damage",
  WEAPON: "weapon",
  SLASHING: "slashing",
  ACTION_LIMIT: "actionLimit",
  CURSE_RESISTANCE: "curseResistance",
  STATUS_RESISTANCE: "statusResistance",
  STARTING_STAT: "startingStat",
  EXPLORATION_CHECK: "explorationCheck",
};

const PRIMARY_STATS = ["str", "con", "dex", "int", "pow", "luck"];

const UPGRADE_CATEGORIES = {
  tree: {
    label: "統合ツリー",
    description: "技・天賦・ステータス強化を同じ強化盤で確認する。",
  },
  stat: {
    label: "ステータス強化",
    description: "探索開始時の基礎ステータスを上げる。",
  },
  skill: {
    label: "技解放",
    description: "探索中に習得できる技を解放する。",
  },
  talent: {
    label: "天賦解放",
    description: "探索開始前に選べる天賦を解放する。",
  },
};

const VISIBLE_UPGRADE_CATEGORY_IDS = ["tree"];

const UPGRADE_NODE_TYPES = {
  STAT: "stat",
  SKILL: "skill",
  TALENT: "talent",
};

const UPGRADE_TREE_BRANCH_IDS = {
  PHYSICAL: "physical",
  TECHNIQUE: "technique",
  MAGIC: "magic",
  SURVIVAL: "survival",
  EXPLORATION: "exploration",
  CURSE: "curse",
  SPECIAL: "special",
  OTHER: "other",
};

const UPGRADE_TREE_BRANCHES = {
  [UPGRADE_TREE_BRANCH_IDS.PHYSICAL]: {
    label: "物理",
    icon: "剣",
    order: 10,
    radialAngle: 270,
    description: "斬撃、打撃、武器攻撃、STR系の強化を扱う枝。",
  },
  [UPGRADE_TREE_BRANCH_IDS.TECHNIQUE]: {
    label: "技巧",
    icon: "技",
    order: 20,
    radialAngle: 315,
    description: "DEX、連撃、行動回数、取り回しの良さを扱う枝。",
  },
  [UPGRADE_TREE_BRANCH_IDS.MAGIC]: {
    label: "魔法",
    icon: "魔",
    order: 30,
    radialAngle: 0,
    description: "INT、属性魔法、状態異常付与を扱う枝。",
  },
  [UPGRADE_TREE_BRANCH_IDS.SURVIVAL]: {
    label: "生存",
    icon: "守",
    order: 40,
    radialAngle: 45,
    description: "CON、POW、防御、耐性、回復補助を扱う枝。",
  },
  [UPGRADE_TREE_BRANCH_IDS.EXPLORATION]: {
    label: "探索",
    icon: "探",
    order: 50,
    radialAngle: 90,
    description: "LUCK、探索判定、報酬発見、ルート選択を扱う枝。",
  },
  [UPGRADE_TREE_BRANCH_IDS.CURSE]: {
    label: "呪い",
    icon: "呪",
    order: 60,
    radialAngle: 135,
    description: "呪い、リスク選択、代償付き強化を扱う将来用の枝。",
  },
  [UPGRADE_TREE_BRANCH_IDS.SPECIAL]: {
    label: "特殊",
    icon: "特",
    order: 70,
    radialAngle: 180,
    description: "通常分類に収まらないメタ進行、特殊ルール、開始時変化を扱う枝。",
  },
  [UPGRADE_TREE_BRANCH_IDS.OTHER]: {
    label: "その他",
    icon: "?",
    order: 90,
    radialAngle: 225,
    description: "未分類の仮枝。",
  },
};

const UPGRADE_NODE_ICON_DEFINITIONS = {
  stat: { className: "stat", icon: "能", label: "ステータス強化" },
  "stat:str": { className: "stat-str", icon: "STR", label: "STR強化" },
  "stat:con": { className: "stat-con", icon: "CON", label: "CON強化" },
  "stat:dex": { className: "stat-dex", icon: "DEX", label: "DEX強化" },
  "stat:int": { className: "stat-int", icon: "INT", label: "INT強化" },
  "stat:pow": { className: "stat-pow", icon: "POW", label: "POW強化" },
  "stat:luck": { className: "stat-luck", icon: "LUC", label: "LUCK強化" },
  skill: { className: "skill", icon: "技", label: "技解放" },
  "skill:physical": { className: "skill-physical", icon: "斬", label: "物理技" },
  "skill:technique": { className: "skill-technique", icon: "連", label: "技巧技" },
  "skill:magic": { className: "skill-magic", icon: "魔", label: "魔法技" },
  "skill:survival": { className: "skill-survival", icon: "守", label: "生存技" },
  talent: { className: "talent", icon: "天", label: "天賦解放" },
};

const ITEM_SLOT_LIMIT = 3;
const DEFAULT_MAX_ACTIONS_PER_TURN = 2;
const SLOT_COMBAT_SLOT_COUNT = 4;
const BASE_PLAYER_STAT_VALUE = 5;
const PLAYER_HP_PER_CON = 4;
const CURSE_HP_PENALTY_PER_CURSE = 1;
const COMBAT_CURSE_TURN_INTERVAL = 3;
const MAX_SELECTED_TALENTS = 3;
const TALENT_CHOICE_PAGE_SIZE = 10;
const DEFAULT_TALENT_CHOICE_UI_TEST_DATA_ENABLED = true;
const TALENT_CHOICE_CATEGORIES = {
  all: {
    label: "すべて",
    description: "購入済み天賦をすべて表示する。",
  },
  [TALENT_CATEGORIES.COMBAT]: {
    label: "戦闘",
    description: "ダメージ計算式、命中、武器補正など戦闘結果に直接関わる天賦。",
  },
  [TALENT_CATEGORIES.EXPLORATION]: {
    label: "探索",
    description: "探索判定や探索報酬など探索パートに関わる天賦。",
  },
  [TALENT_CATEGORIES.SPECIAL]: {
    label: "特殊",
    description: "行動回数、習得数、ダイス操作など特殊なルールに関わる天賦。",
  },
  [TALENT_CATEGORIES.BODY]: {
    label: "身体",
    description: "基礎ステータス、状態異常耐性、呪い耐性など身体の強さに関わる天賦。",
  },
};
const META_SAVE_KEY = "ruined-kingdom-dice-meta";
const META_SAVE_VERSION = 3;
const PROGRESS_PER_ECHO = 10;
const DEBUG_WEAK_ENEMY_OVERRIDES = {
  maxHp: 4,
  hp: 4,
  str: 1,
  con: 1,
  dex: 1,
  int: 0,
  pow: 1,
};

const DETAIL_LOG_FILTERS = [
  { id: "all", label: "すべて" },
  { id: "combat", label: "戦闘" },
  { id: "exploration", label: "探索" },
  { id: "status", label: "状態" },
  { id: "enemy-ai", label: "敵AI" },
  { id: "item", label: "アイテム" },
  { id: "level-up", label: "成長" },
  { id: "other", label: "その他" },
];

