const ITEMS = {
  potion: {
    id: "potion",
    name: "薬瓶",
    kind: "healing",
    heal: 8,
    description: "HPを回復する小瓶。",
    effects: {
      healHp: 8,
    },
    detail: "HPを8回復。探索中と自分の戦闘準備中に使用可能。ターンは消費しない。",
  },
  fireOil: {
    id: "fireOil",
    name: "火付け油",
    kind: "buff",
    powerBonus: 2,
    description: "武器や魔力に一時的な火勢を宿す油。",
    effects: {
      powerBonus: 2,
      battleOnly: true,
    },
    detail: "戦闘中のみ使用可能。次の攻撃か魔法の威力を+2。ターンは消費しない。",
  },
  antidote: {
    id: "antidote",
    name: "解毒薬",
    kind: "statusRecovery",
    description: "体内に回った毒を中和する薬。",
    effects: {
      clearStatuses: ["poison"],
    },
    detail: "毒を治す。探索中と自分の戦闘準備中に使用可能。ターンは消費しない。",
  },
  holyWater: {
    id: "holyWater",
    name: "聖水",
    kind: "curseRecovery",
    description: "王国の呪いをわずかに洗い流す水。",
    effects: {
      reduceCurse: 1,
    },
    detail: "呪いを1下げる。探索中と自分の戦闘準備中に使用可能。ターンは消費しない。",
  },
  oldOffering: {
    id: "oldOffering",
    name: "古い供物",
    kind: "offering",
    description: "灰と骨片を包んだ小さな供物。",
    effects: {},
    detail: "洞窟の祭壇や獣に差し出せるかもしれない。現在は使用効果なし。",
  },
};

const ITEM_DISPLAY_ORDER = ["potion", "fireOil", "antidote", "holyWater", "oldOffering"];
