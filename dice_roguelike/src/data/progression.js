const SKILL_DEFINITIONS = {
  slashI: {
    id: "slashI",
    label: "斬撃I",
    description: "攻撃ツリーの基本斬撃技。低コストで敵一体に武器ダメージを与える。",
    flavor: "正式名称に置き換えるまでの基本斬撃技。",
    usage: "攻撃ツリーの最初の火力選択肢。",
    actionId: "slashI",
    tree: {
      branch: "slashing",
      tier: 1,
      position: { x: 0, y: 0 },
      parentSkillIds: [],
    },
  },
  slashII: {
    id: "slashII",
    label: "斬撃II",
    description: "攻撃ツリーの上位斬撃技。高コストで敵一体に大きな武器ダメージを与える。",
    flavor: "正式名称に置き換えるまでの上位斬撃技。",
    usage: "高い出目を単体火力に変える攻撃ツリーの縦伸ばし技。",
    actionId: "slashII",
    tree: {
      branch: "slashing",
      tier: 2,
      position: { x: 1, y: 0 },
      parentSkillIds: ["slashI"],
    },
  },
  fireI: {
    id: "fireI",
    label: "火炎I",
    description: "魔法ツリーの基本火炎技。低コストで敵一体に魔法ダメージを与える。",
    flavor: "正式名称に置き換えるまでの基本火炎技。",
    usage: "魔法ツリーの最初の火力選択肢。",
    actionId: "fireI",
    tree: {
      branch: "magic",
      tier: 1,
      position: { x: 0, y: 0 },
      parentSkillIds: [],
    },
  },
  fireII: {
    id: "fireII",
    label: "火炎II",
    description: "魔法ツリーの上位火炎技。高コストで敵一体に大きな魔法ダメージを与える。",
    flavor: "正式名称に置き換えるまでの上位火炎技。",
    usage: "高い出目を単体魔法火力に変える魔法ツリーの縦伸ばし技。",
    actionId: "fireII",
    tree: {
      branch: "magic",
      tier: 2,
      position: { x: 1, y: 0 },
      parentSkillIds: ["fireI"],
    },
  },
  defenseI: {
    id: "defenseI",
    label: "防御I",
    description: "防御ツリーの基本防御技。低コストでこのターンの被ダメージを軽減する。",
    flavor: "正式名称に置き換えるまでの基本防御技。",
    usage: "防御ツリーの最初の軽減選択肢。",
    actionId: "defenseI",
    tree: {
      branch: "defense",
      tier: 1,
      position: { x: 0, y: 0 },
      parentSkillIds: [],
    },
  },
  defenseII: {
    id: "defenseII",
    label: "防御II",
    description: "防御ツリーの上位防御技。高コストでこのターンの被ダメージを大きく軽減する。",
    flavor: "正式名称に置き換えるまでの上位防御技。",
    usage: "高い出目を大きな軽減に変える防御ツリーの縦伸ばし技。",
    actionId: "defenseII",
    tree: {
      branch: "defense",
      tier: 2,
      position: { x: 1, y: 0 },
      parentSkillIds: ["defenseI"],
    },
  },
  slash: {
    id: "slash",
    label: "スラッシュ",
    description: "剣で鋭く切り払う攻撃技。斬撃タグを持つため、剣系の補正を受けやすい。",
    flavor: "斬撃によって敵一体にダメージを与える。",
    usage: "低コストで扱いやすい単体攻撃。",
    actionId: "slash",
    tree: {
      branch: "slashing",
      tier: 1,
      position: { x: 0, y: 0 },
      parentSkillIds: [],
    },
  },
  crossSlash: {
    id: "crossSlash",
    label: "クロススラッシュ",
    description: "スラッシュから派生する斬撃技。仮値では高コスト高威力の斬撃攻撃。",
    flavor: "交差する斬撃で敵一体に重いダメージを与える。",
    usage: "高い出目をまとまった斬撃火力に変える攻撃。",
    actionId: "crossSlash",
    tree: {
      branch: "slashing",
      tier: 2,
      position: { x: 1, y: 0 },
      parentSkillIds: ["slash"],
    },
  },
  multiSlash: {
    id: "multiSlash",
    label: "多重斬撃",
    description: "DEXで命中回数が増える小威力の連続斬撃。素早さを斬撃回数に変える。",
    flavor: "素早い踏み込みで敵一体へ斬撃を重ねる。",
    usage: "DEXが高いほど命中回数が増える連撃攻撃。",
    actionId: "multiSlash",
    tree: {
      branch: "slashing",
      tier: 2,
      position: { x: 1, y: 1 },
      parentSkillIds: ["slash"],
    },
  },
  heavyStrike: {
    id: "heavyStrike",
    label: "強打",
    description: "高コスト高威力の武器攻撃。出目をまとめて使う選択肢になる。",
    flavor: "武器を大きく振り抜き、敵一体に重い一撃を与える。",
    usage: "高い出目を単発火力に変える攻撃。",
    actionId: "heavyStrike",
    tree: {
      branch: "physical",
      tier: 1,
      position: { x: 0, y: 0 },
      parentSkillIds: [],
    },
  },
  ironGuard: {
    id: "ironGuard",
    label: "堅守",
    description: "防御を大きく積む技。強い敵行動が見えたターンの受けに向く。",
    flavor: "姿勢を固め、次に受ける攻撃への守りを厚くする。",
    usage: "強い敵行動が見えたターンの受けに向く防御。",
    actionId: "ironGuard",
    tree: {
      branch: "defense",
      tier: 1,
      position: { x: 0, y: 0 },
      parentSkillIds: [],
    },
  },
  manaBolt: {
    id: "manaBolt",
    label: "魔力弾",
    description: "低コストの魔法攻撃。余った出目を魔法ダメージに変えやすい。",
    flavor: "凝縮した魔力を放ち、敵一体に魔法ダメージを与える。",
    usage: "低コストで魔法ダメージを補える攻撃。",
    actionId: "manaBolt",
    tree: {
      branch: "magic",
      tier: 1,
      position: { x: 0, y: 0 },
      parentSkillIds: [],
    },
  },
  darkPulse: {
    id: "darkPulse",
    label: "深淵の脈動",
    description: "魔力弾から派生する隠し魔法。高いコストを払って大きな魔法ダメージを与える。",
    flavor: "深い闇の波動で、敵一体に大きな魔法ダメージを与える。",
    usage: "高コストで大きな魔法ダメージを狙う攻撃。",
    actionId: "darkPulse",
    tree: {
      branch: "magic",
      tier: 2,
      position: { x: 1, y: 0 },
      parentSkillIds: ["manaBolt"],
    },
  },
};

const TALENT_DEFINITIONS = {
  quickHands: {
    id: "quickHands",
    category: "special",
    tags: ["actionLimit"],
    setupSummary: "行動上限 +1",
    label: "早業",
    description: "戦闘中の行動上限 +1。",
    modifiers: {
      maxActionsPerTurn: 1,
    },
    damageBonuses: {},
  },
  swordAptitude: {
    id: "swordAptitude",
    category: "combat",
    tags: ["damage", "weapon", "slashing"],
    setupSummary: "剣装備時、斬撃 +1",
    label: "剣技I",
    description: "剣カテゴリの武器を装備している時、斬撃タグの攻撃に天賦補正 +1。",
    requiredWeaponTypes: ["sword"],
    modifiers: {},
    damageBonuses: {
      "slashing": 1,
    },
  },
  swordsmanshipI: {
    id: "swordsmanshipI",
    category: "combat",
    tags: ["damage", "weapon", "slashing"],
    setupSummary: "剣装備時、斬撃 +1",
    label: "剣術I",
    description: "剣カテゴリの武器を装備している時、斬撃タグの攻撃に天賦補正 +1。",
    requiredWeaponTypes: ["sword"],
    modifiers: {},
    damageBonuses: {
      "slashing": 1,
    },
  },
  magicAptitudeI: {
    id: "magicAptitudeI",
    category: "combat",
    tags: ["damage"],
    setupSummary: "魔法攻撃DMG +1",
    label: "魔術の素養I",
    description: "魔法タグの攻撃に天賦補正 +1。",
    modifiers: {},
    damageBonuses: {
      "magic": 1,
    },
  },
  magicAptitudePracticeI: {
    id: "magicAptitudePracticeI",
    category: "combat",
    tags: ["damage"],
    setupSummary: "魔法攻撃DMG +1",
    label: "魔術の素養I",
    description: "魔法タグの攻撃に天賦補正 +1。",
    modifiers: {},
    damageBonuses: {
      "magic": 1,
    },
  },
  battleReadinessI: {
    id: "battleReadinessI",
    category: "body",
    tags: ["startingStat"],
    setupSummary: "被ダメージ -1",
    label: "臨戦態勢I",
    description: "受けるダメージを1軽減する。",
    modifiers: {
      incomingDamageReduction: 1,
    },
    damageBonuses: {},
  },
  battleReadinessPracticeI: {
    id: "battleReadinessPracticeI",
    category: "body",
    tags: ["startingStat"],
    setupSummary: "被ダメージ -1",
    label: "臨戦態勢I",
    description: "受けるダメージを1軽減する。",
    modifiers: {
      incomingDamageReduction: 1,
    },
    damageBonuses: {},
  },
  lightFootwork: {
    id: "lightFootwork",
    category: "special",
    tags: ["actionLimit"],
    setupSummary: "行動上限 +1",
    label: "軽業",
    description: "身軽な立ち回りで、戦闘中の行動上限 +1。",
    modifiers: {
      maxActionsPerTurn: 1,
    },
    damageBonuses: {},
  },
  curseWard: {
    id: "curseWard",
    category: "body",
    tags: ["curseResistance"],
    setupSummary: "呪いHP圧迫 -1",
    label: "呪詛耐性",
    description: "呪いによる回復上限の圧迫を軽減する。呪い1ごとのHP上限低下 -1。",
    modifiers: {
      curseHpPenaltyPerCurse: -1,
    },
    damageBonuses: {},
  },
  ruinSurvey: {
    id: "ruinSurvey",
    category: "exploration",
    tags: ["explorationCheck"],
    setupSummary: "探索全判定 +1",
    label: "遺跡調査",
    description: "古びた痕跡を読み解く。探索判定の全判定に天賦補正 +1。",
    modifiers: {},
    explorationCheckBonuses: {
      all: 1,
    },
    damageBonuses: {},
  },
};

const TALENT_CHOICE_UI_TEST_TALENTS = createTalentChoiceUiTestTalents(24);

function createTalentChoiceUiTestTalents(count) {
  const templates = [
    {
      category: "combat",
      tags: ["damage"],
      setupSummary: "戦闘確認 +1",
      description: "候補一覧の戦闘カテゴリ表示を確認するための仮天賦。",
    },
    {
      category: "exploration",
      tags: ["explorationCheck"],
      setupSummary: "探索確認 +1",
      description: "候補一覧の探索カテゴリ表示を確認するための仮天賦。",
    },
    {
      category: "special",
      tags: ["actionLimit"],
      setupSummary: "特殊確認 +1",
      description: "候補一覧の特殊カテゴリ表示を確認するための仮天賦。",
    },
    {
      category: "body",
      tags: ["statusResistance"],
      setupSummary: "身体確認 +1",
      description: "候補一覧の身体カテゴリ表示を確認するための仮天賦。",
    },
  ];

  return Object.fromEntries(
    Array.from({ length: count }, (_, index) => {
      const number = index + 1;
      const template = templates[index % templates.length];
      const id = `__uiTestTalent${String(number).padStart(2, "0")}`;
      return [
        id,
        {
          id,
          category: template.category,
          tags: template.tags,
          setupSummary: `${template.setupSummary} ${number}`,
          label: `表示確認天賦${String(number).padStart(2, "0")}`,
          description: template.description,
          modifiers: {},
          damageBonuses: {},
          uiTestOnly: true,
        },
      ];
    })
  );
}

