const DEFAULT_STATUS_RESISTANCE = {
  chanceMultiplier: 1,
  turnsMultiplier: 1,
  damageMultiplier: 1,
};

const STATUS_DEFINITIONS = {
  poison: {
    label: "毒",
    description: "ターン終了時に継続ダメージを受ける。",
    merge: "max",
    tickTiming: "endOfTurn",
    tick: ({ targetType, target, status }) => {
      if (targetType === "player") {
        damagePlayer(status.damage);
      } else {
        target.hp = Math.max(0, target.hp - status.damage);
      }

      return `${getStatusTargetName(targetType, target)}のHPに${status.damage}ダメージ。`;
    },
    endText: ({ targetType, target }) => `${getStatusTargetName(targetType, target)}の毒が消えた。`,
  },
  burn: {
    label: "火傷",
    description: "ターン終了時に継続ダメージを受ける。",
    merge: "max",
    tickTiming: "endOfTurn",
    tick: ({ targetType, target, status }) => {
      if (targetType === "player") {
        damagePlayer(status.damage);
      } else {
        target.hp = Math.max(0, target.hp - status.damage);
      }

      return `${getStatusTargetName(targetType, target)}のHPに${status.damage}ダメージ。`;
    },
    endText: ({ targetType, target }) => `${getStatusTargetName(targetType, target)}の火傷が癒えた。`,
  },
};

const EFFECT_DISPLAY_DEFINITIONS = {
  block: {
    label: "防御",
    format: (value) => `${value}点`,
    description: "このターン中、受けるダメージを軽減する。",
  },
  powerBonus: {
    label: "集中",
    format: (value) => `次の攻撃/魔法 +${value}`,
    description: "次の攻撃または魔法の威力が上がる。",
  },
  charge: {
    label: "溜め",
    format: (value) => `+${value}`,
    description: "敵の次の強い攻撃に加算される。",
  },
  curse: {
    label: "呪い",
    format: (value) => `${value}（最大HP -${value}）`,
    description: "回復できる最大HPを下げる。",
  },
};

