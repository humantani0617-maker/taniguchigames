const ENEMY_TEMPLATES = {
  knight: {
    id: "knight",
    behaviorId: "knight",
    name: "朽ちた騎士",
    maxHp: 12,
    hp: 12,
    str: 5,
    con: 5,
    dex: 4,
    int: 0,
    pow: 5,
    artId: "knight",
    art: "assets/knight.svg",
    backdrop: "oldRuins",
    statusResistances: {
      poison: { turnsMultiplier: 1, damageMultiplier: 1, chanceMultiplier: 1 },
      burn: { turnsMultiplier: 1, damageMultiplier: 1, chanceMultiplier: 1 },
    },
  },
  hungryPilgrim: {
    id: "hungryPilgrim",
    behaviorId: "knight",
    name: "飢えた巡礼者",
    maxHp: 6,
    hp: 6,
    str: 4,
    con: 3,
    dex: 3,
    int: 0,
    pow: 4,
    artId: "hungryPilgrim",
    art: "assets/knight.svg",
    backdrop: "caveSootPilgrimRoad",
    combatSlots: [
      ["attack", "wait"],
      ["attack", "attack"],
    ],
    battleIntro: "飢えた巡礼者が、言葉にならない祈りを漏らして襲いかかる。",
    statusResistances: {
      poison: { turnsMultiplier: 1, damageMultiplier: 1, chanceMultiplier: 1 },
      burn: { turnsMultiplier: 1, damageMultiplier: 1, chanceMultiplier: 1 },
    },
  },
  blackDog: {
    id: "blackDog",
    behaviorId: "knight",
    name: "眠る黒犬",
    maxHp: 20,
    hp: 20,
    str: 7,
    con: 4,
    dex: 7,
    int: 0,
    pow: 3,
    artId: "blackDog",
    art: "assets/knight.svg",
    backdrop: "caveSleepingBlackDog",
    combatSlots: [
      ["attack", "wait", "attack"],
    ],
    battleIntro: "眠っていた黒犬が、喉の奥で灰を鳴らすように唸った。",
    statusResistances: {
      poison: { turnsMultiplier: 0.85, damageMultiplier: 1, chanceMultiplier: 0.9 },
      burn: { turnsMultiplier: 1, damageMultiplier: 1, chanceMultiplier: 1 },
    },
  },
  forgottenWords: {
    id: "forgottenWords",
    behaviorId: "knight",
    name: "言葉を忘れた者",
    maxHp: 17,
    hp: 17,
    str: 3,
    con: 2,
    dex: 3,
    int: 7,
    pow: 6,
    artId: "forgottenWords",
    art: "assets/knight.svg",
    backdrop: "caveBeastWater",
    combatSlots: [
      ["incompleteMagic", "defend"],
    ],
    battleIntro: "口だけを動かす神官の残骸が、言葉にならない祈りを吐いた。",
    statusResistances: {
      poison: { turnsMultiplier: 1, damageMultiplier: 1, chanceMultiplier: 1 },
      burn: { turnsMultiplier: 0.85, damageMultiplier: 1, chanceMultiplier: 0.9 },
    },
  },
  skinEcho: {
    id: "skinEcho",
    behaviorId: "knight",
    name: "皮剥ぎの残影",
    maxHp: 22,
    hp: 22,
    str: 8,
    con: 4,
    dex: 5,
    int: 0,
    pow: 4,
    artId: "skinEcho",
    art: "assets/knight.svg",
    backdrop: "caveSkinningRoom",
    combatSlots: [
      ["weakAttack", "weakAttack"],
      ["heavyAttack", "wait"],
    ],
    battleIntro: "吊られた革の奥から、皮をまとわない影が這い出した。",
    statusResistances: {
      poison: { turnsMultiplier: 1, damageMultiplier: 1, chanceMultiplier: 1 },
      burn: { turnsMultiplier: 1, damageMultiplier: 1, chanceMultiplier: 1 },
    },
  },
  nameCollector: {
    id: "nameCollector",
    behaviorId: "commander",
    name: "名札を集めるもの",
    maxHp: 24,
    hp: 24,
    str: 4,
    con: 5,
    dex: 4,
    int: 8,
    pow: 6,
    artId: "nameCollector",
    art: "assets/commander.svg",
    backdrop: "caveStitchedDie",
    combatSlots: [
      ["chant", "chantMagic"],
    ],
    battleIntro: "腰に吊るした名札が鳴る。名札を集めるものが、空いた札をこちらへ向けた。",
    statusResistances: {
      poison: { turnsMultiplier: 0.85, damageMultiplier: 1, chanceMultiplier: 0.9 },
      burn: { turnsMultiplier: 0.85, damageMultiplier: 1, chanceMultiplier: 0.9 },
    },
  },
  wombBeast: {
    id: "wombBeast",
    behaviorId: "commander",
    name: "胎内の番獣",
    maxHp: 40,
    hp: 40,
    str: 9,
    con: 8,
    dex: 5,
    int: 0,
    pow: 8,
    artId: "wombBeast",
    art: "assets/commander.svg",
    backdrop: "caveVolgGate",
    boss: true,
    combatSlots: [
      ["heavyAttack", "heavyAttack", "defend"],
      ["wait", "weakAttack", "defend"],
    ],
    battleIntro: "獣の門の奥で、胎内の番獣が最初の呼吸をした。",
    statusResistances: {
      poison: { turnsMultiplier: 0.67, damageMultiplier: 1, chanceMultiplier: 0.85 },
      burn: { turnsMultiplier: 0.67, damageMultiplier: 1, chanceMultiplier: 0.85 },
    },
  },
  commander: {
    id: "commander",
    behaviorId: "commander",
    name: "黒鉄の騎士団長",
    maxHp: 24,
    hp: 24,
    str: 7,
    con: 6,
    dex: 4,
    int: 2,
    pow: 6,
    artId: "commander",
    art: "assets/commander.svg",
    backdrop: "chapel",
    boss: true,
    statusResistances: {
      poison: { turnsMultiplier: 0.67, damageMultiplier: 1, chanceMultiplier: 1 },
      burn: { turnsMultiplier: 0.5, damageMultiplier: 1, chanceMultiplier: 1 },
    },
  },
};

const ENEMY_ACTIONS = {
  weakAttack: {
    label: "弱攻撃",
    description: "低めの物理攻撃。複数行動の小刻みな圧力に使う。",
    type: "attack",
    power: "weak",
  },
  normalAttack: {
    label: "攻撃",
    description: "標準的な物理攻撃。敵の基本行動。",
    type: "attack",
    power: "normal",
  },
  heavyAttack: {
    label: "強攻撃",
    description: "出目6などで使う重い物理攻撃。溜めがあれば威力が上がる。",
    type: "heavy",
    power: "heavy",
  },
  weakGuard: {
    label: "防御姿勢",
    description: "軽く守りを固めながら小さな攻撃圧を残す。",
    type: "guard",
    power: "weak",
  },
  guard: {
    label: "防御",
    description: "盾を構えてプレイヤーの防御を崩す。直接ダメージはない。",
    type: "guard",
    power: "none",
  },
  chargeSmall: {
    label: "小さく溜める",
    description: "次の強攻撃に少量の溜めを加える。",
    type: "charge",
    focusGain: 1,
  },
  chargeLarge: {
    label: "大きく溜める",
    description: "次の強攻撃に大きな溜めを加える。",
    type: "charge",
    focusGain: 2,
  },
  poisonBlade: {
    label: "毒刃",
    description: "プレイヤーに毒を与える状態異常行動。装備耐性で付与率や持続が変わる。",
    type: "status",
    statusType: "poison",
    turns: 3,
    damage: 1,
  },
};

const ENEMY_ACTION_TABLES = {
  knight: {
    1: [
      ["normalAttack"],
      ["weakAttack"],
    ],
    2: [
      ["normalAttack"],
      ["weakAttack", "weakAttack"],
    ],
    3: [
      ["normalAttack"],
      ["weakAttack", "poisonBlade"],
    ],
    4: [
      ["weakGuard"],
      ["weakAttack", "guard"],
    ],
    5: [
      ["normalAttack"],
      ["weakAttack", "weakAttack"],
    ],
    6: [
      ["heavyAttack"],
      ["normalAttack", "weakAttack"],
    ],
  },
  commander: {
    1: [
      ["normalAttack"],
      ["weakAttack"],
    ],
    2: [
      ["normalAttack"],
      ["weakAttack", "weakAttack"],
    ],
    3: [
      ["normalAttack"],
      ["weakAttack", "poisonBlade"],
    ],
    4: [
      ["weakGuard"],
      ["weakAttack", "guard"],
    ],
    5: [
      ["chargeLarge"],
      ["weakAttack", "chargeSmall"],
    ],
    6: [
      ["heavyAttack"],
      ["chargeSmall", "normalAttack"],
    ],
  },
  commanderLowHp: {
    1: [
      ["normalAttack"],
      ["guard", "weakAttack"],
    ],
    2: [
      ["weakAttack", "weakAttack"],
      ["normalAttack", "guard"],
    ],
    3: [
      ["poisonBlade", "weakAttack"],
      ["chargeSmall", "normalAttack"],
    ],
    4: [
      ["chargeSmall", "heavyAttack"],
      ["normalAttack", "guard"],
    ],
    5: [
      ["chargeLarge"],
      ["weakAttack", "chargeSmall", "guard"],
    ],
    6: [
      ["heavyAttack", "weakAttack"],
      ["chargeSmall", "heavyAttack"],
    ],
  },
};

const ENEMY_FORCED_ACTION_RULES = {
  knight: [
    {
      id: "poisonedGuard",
      when: (enemy) => hasEnemyStatus(enemy, "poison"),
      patterns: [
        ["guard"],
        ["guard", "weakAttack"],
      ],
    },
  ],
  commander: [
    {
      id: "chargedFinisher",
      when: () => state.effects.enemy.charge >= 2,
      patterns: [
        ["heavyAttack"],
        ["heavyAttack", "guard"],
      ],
    },
    {
      id: "poisonedGuard",
      when: (enemy) => hasEnemyStatus(enemy, "poison"),
      patterns: [
        ["guard"],
        ["weakAttack", "guard"],
      ],
    },
    {
      id: "cursePressure",
      when: () => state.player.curse >= 2,
      patterns: [
        ["poisonBlade", "weakAttack"],
        ["chargeLarge"],
      ],
    },
    {
      id: "lowHpPressure",
      when: (enemy) => isEnemyHpAtOrBelow(enemy, 0.25),
      patterns: [
        ["chargeSmall", "heavyAttack"],
        ["normalAttack", "guard"],
      ],
    },
  ],
};

const DEFAULT_ENEMY_BEHAVIOR_ID = "knight";

const ENEMY_BEHAVIORS = {
  knight: {
    id: "knight",
    label: "通常敵型",
    description: "弱攻撃、通常攻撃、防御、毒刃を混ぜる基本行動。",
    actionTable: ENEMY_ACTION_TABLES.knight,
    forcedRules: ENEMY_FORCED_ACTION_RULES.knight,
  },
  commander: {
    id: "commander",
    label: "騎士団長型",
    description: "基本行動に加えて、溜め、呪い圧力、低HP時の攻勢を持つボス行動。",
    actionTable: ENEMY_ACTION_TABLES.commander,
    phases: [
      {
        id: "lowHp",
        label: "低HP攻勢",
        when: (enemy) => isEnemyHpAtOrBelow(enemy, 0.5),
        actionTable: ENEMY_ACTION_TABLES.commanderLowHp,
      },
    ],
    forcedRules: ENEMY_FORCED_ACTION_RULES.commander,
  },
};
