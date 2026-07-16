const EQUIPMENT = {
  copperSword: {
    slot: "weapon",
    name: "銅の剣",
    weaponType: "sword",
    dice: "1d6",
    min: 1,
    count: 1,
    sides: 6,
    damageBonuses: {},
    modifiers: {},
  },
  ironSword: {
    slot: "weapon",
    name: "鉄の剣",
    weaponType: "sword",
    dice: "1d6（最低3）",
    min: 3,
    count: 1,
    sides: 6,
    damageBonuses: {
      slashing: 1,
    },
    modifiers: {},
  },
  ironTwinBlades: {
    slot: "weapon",
    name: "鉄の双剣",
    weaponType: "dualBlades",
    dice: "2d3",
    min: 1,
    count: 2,
    sides: 3,
    damageBonuses: {
      weapon: 1,
    },
    modifiers: {},
  },
  clothArmor: {
    slot: "gear",
    name: "旅人の装具",
    gearType: "外套",
    damageReduction: 0,
    damageBonuses: {},
    modifiers: {},
    effects: {},
  },
  ironArmor: {
    slot: "gear",
    name: "鉄の胸当て",
    gearType: "胸当て",
    damageReduction: 2,
    damageBonuses: {},
    modifiers: {},
    effects: {
      incomingDamageReduction: 2,
      maxHpBonus: 2,
      statBonuses: {
        con: 1,
      },
      statusResistances: {
        burn: {
          chanceMultiplier: 0.8,
        },
      },
    },
  },
  plainCharm: {
    slot: "gear",
    name: "煤けた護符",
    gearType: "護符",
    damageReduction: 0,
    damageBonuses: {},
    modifiers: {},
    effects: {
      modifierBonuses: {
        curseHpPenaltyPerCurse: -1,
      },
      explorationCheckBonuses: {
        pow: 1,
      },
      statusResistances: {
        poison: {
          chanceMultiplier: 0.85,
          turnsMultiplier: 0.85,
        },
      },
    },
  },
  crackedRing: {
    slot: "gear",
    name: "割れた指輪",
    gearType: "指輪",
    damageReduction: 0,
    damageBonuses: {},
    modifiers: {},
    effects: {
      taggedDamageBonuses: {
        magic: 1,
      },
      itemEffectBonuses: {
        potionHeal: 2,
      },
    },
  },
};

const EQUIPMENT_REWARD_SETS = {
  knightSpoils: {
    title: "戦利品",
    notice: "EQUIPMENT",
    text: "倒した敵のそばに、まだ使えそうな装備が残っている。選んだ装備枠は現在のものと入れ替わります。",
    options: [EQUIPMENT.ironSword, EQUIPMENT.ironTwinBlades, EQUIPMENT.ironArmor, EQUIPMENT.crackedRing],
    skipLabel: "装備を拾わずに進む",
    skipLog: "戦利品を見送った。",
    onComplete: () => renderLevelUpChoice(),
  },
  chapelRelics: {
    title: "礼拝堂の遺物",
    notice: "EQUIPMENT",
    text: "祭壇の裏に、王国の紋章が刻まれた装備が隠されている。ひとつだけ持っていけます。",
    options: [EQUIPMENT.ironArmor, EQUIPMENT.crackedRing],
    skipLabel: "遺物に触れず進む",
    skipLog: "礼拝堂の遺物を見送った。",
    onComplete: () => {},
  },
};
