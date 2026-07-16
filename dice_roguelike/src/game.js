const state = {
  mode: "menu",
  sceneId: "gate",
  player: null,
  enemy: null,
  rolled: false,
  die: null,
  diceRemaining: 0,
  queue: [],
  activeCommandCategory: null,
  selectedBattleSlotIndex: null,
  effects: createEmptyEffects(),
  enemyIntent: null,
  enemySlots: [],
  combatTurns: 0,
  pendingAfterBattle: null,
  pendingLevelUp: null,
  pendingSkillLearnChoices: [],
  pendingSkillLearnReturn: null,
  pendingSkillLearnContext: null,
  pendingBattleEffects: [],
  pendingExploration: null,
  pendingCombatText: null,
  openItemMenuIndex: null,
  runInfoPanelOpen: false,
  detailLogOpen: false,
  detailLogFilter: "all",
  activeUpgradeCategory: null,
  selectedUpgradeId: null,
  skillTreeZoom: 1,
  skillTreeViewport: { scrollLeft: 0, scrollTop: 0 },
  resetConfirmArmed: false,
  configReturnHandler: null,
  talentChoiceUiTestDataEnabled: DEFAULT_TALENT_CHOICE_UI_TEST_DATA_ENABLED,
  debugWeakEnemies: false,
  selectedTalents: [],
  activeTalentChoiceCategory: "all",
  talentChoicePage: 0,
  stats: {
    progress: 0,
    turns: 0,
    enemiesDefeated: 0,
    choices: 0,
    itemsUsed: 0,
    itemUses: {},
    equipmentChanges: 0,
    skillsLearned: [],
    maxCurse: 0,
    victoriesWhilePoisoned: 0,
  },
  meta: loadMetaProgress(),
  log: [],
  detailLog: [],
};

const DEBUG_CAVE_ROUTE_ENTRIES = [
  { area: 1, label: "洞窟入り口", destination: "caveMouth" },
  { area: 2, label: "煤けた巡礼路", destination: "caveSootPilgrimRoad" },
  { area: 3, label: "戦: 飢えた巡礼者", destination: "battleHungryPilgrim" },
  { area: 4, label: "名を削られた石", destination: "caveNameScrapedStone" },
  { area: 5, label: "骨の骰子", destination: "caveBoneDie" },
  { area: 6, label: "眠る黒犬", destination: "caveSleepingBlackDog" },
  { area: 7, label: "獣の水場", destination: "caveBeastWater" },
  { area: 8, label: "戦: 言葉を忘れた者", destination: "battleForgottenWords" },
  { area: 9, label: "空腹の祭壇", destination: "caveHungryAltar" },
  { area: 10, label: "灰の休所", destination: "caveAshRest" },
  { area: 11, label: "皮剥ぎの間", destination: "caveSkinningRoom" },
  { area: 12, label: "縫われた骰子", destination: "caveStitchedDie" },
  { area: 13, label: "戦: 名を集めるもの", destination: "battleNameCollector" },
  { area: 14, label: "ヴォルグの門", destination: "caveVolgGate" },
  { area: 15, label: "戦: 胎内の番獣", destination: "battleWombBeast" },
];

const els = {
  hpText: document.querySelector("#hpText"),
  hpFill: document.querySelector("#hpFill"),
  hpCurseFill: document.querySelector("#hpCurseFill"),
  playerStatus: document.querySelector("#playerStatus"),
  itemSlots: document.querySelector("#itemSlots"),
  equipmentName: document.querySelector("#equipmentName"),
  sceneBackdrop: document.querySelector("#sceneBackdrop"),
  enemyArt: document.querySelector("#enemyArt"),
  playerActor: document.querySelector("#playerActor"),
  playerFieldHpFill: document.querySelector("#playerFieldHpFill"),
  playerFieldHpText: document.querySelector("#playerFieldHpText"),
  playerInfo: document.querySelector("#playerInfo"),
  playerInfoHpFill: document.querySelector("#playerInfoHpFill"),
  playerInfoHpText: document.querySelector("#playerInfoHpText"),
  playerInfoStatus: document.querySelector("#playerInfoStatus"),
  battleActionOverlay: document.querySelector("#battleActionOverlay"),
  battleDamageLayer: document.querySelector("#battleDamageLayer"),
  enemyInfo: document.querySelector("#enemyInfo"),
  floatingNotice: document.querySelector("#floatingNotice"),
  combatPanel: document.querySelector("#combatPanel"),
  actionQueue: document.querySelector("#actionQueue"),
  clearQueueButton: document.querySelector("#clearQueueButton"),
  combatButton: document.querySelector("#combatButton"),
  battleRollButton: document.querySelector("#battleRollButton"),
  battleCombatButton: document.querySelector("#battleCombatButton"),
  battleDiceStatus: document.querySelector("#battleDiceStatus"),
  dicePanel: document.querySelector("#dicePanel"),
  dieFace: document.querySelector("#dieFace"),
  diceRemain: document.querySelector("#diceRemain"),
  rollButton: document.querySelector("#rollButton"),
  speakerName: document.querySelector("#speakerName"),
  storyText: document.querySelector("#storyText"),
  textPanel: document.querySelector(".text-panel"),
  runInfoPanel: document.querySelector("#runInfoPanel"),
  runInfoContent: document.querySelector("#runInfoContent"),
  runInfoCloseButton: document.querySelector("#runInfoCloseButton"),
  menuConfigButton: document.querySelector("#menuConfigButton"),
  choiceArea: document.querySelector("#choiceArea"),
  commandArea: document.querySelector("#commandArea"),
  logArea: document.querySelector("#logArea"),
  detailLogButton: document.querySelector("#detailLogButton"),
  detailLogPanel: document.querySelector("#detailLogPanel"),
  detailLogFilters: document.querySelector("#detailLogFilters"),
  detailLogCloseButton: document.querySelector("#detailLogCloseButton"),
  detailLogContent: document.querySelector("#detailLogContent"),
  restartButton: document.querySelector("#restartButton"),
  equipmentButton: document.querySelector("#equipmentButton"),
  gameShell: document.querySelector(".game-shell"),
  mainStage: document.querySelector(".main-stage"),
  bottomArea: document.querySelector(".bottom-area"),
};

function newPlayer(options = {}) {
  const permanentStats = getPermanentStatBonuses();
  const talents = options.talents ?? [];
  const baseCon = BASE_PLAYER_STAT_VALUE + permanentStats.con;
  const maxHp = calculatePlayerMaxHpFromCon(baseCon);

  return {
    maxHp,
    hp: maxHp,
    str: BASE_PLAYER_STAT_VALUE + permanentStats.str,
    con: baseCon,
    dex: BASE_PLAYER_STAT_VALUE + permanentStats.dex,
    int: BASE_PLAYER_STAT_VALUE + permanentStats.int,
    pow: BASE_PLAYER_STAT_VALUE + permanentStats.pow,
    luck: BASE_PLAYER_STAT_VALUE + permanentStats.luck,
    curse: 0,
    baseMaxActionsPerTurn: DEFAULT_MAX_ACTIONS_PER_TURN,
    talents,
    learnedSkills: [],
    items: {
      potion: 0,
      fireOil: 0,
    },
    equipment: {
      weapon: { ...EQUIPMENT.copperSword },
      gear: { ...EQUIPMENT.clothArmor },
    },
  };
}

function calculatePlayerMaxHpFromCon(con) {
  return Math.max(1, con * PLAYER_HP_PER_CON);
}

function createEmptyEffects() {
  return {
    player: {
      block: 0,
      powerBonus: 0,
      statuses: {},
    },
    enemy: {
      charge: 0,
      statuses: {},
    },
  };
}

function getCurseHpPenalty() {
  const penaltyPerCurse = Math.max(0, CURSE_HP_PENALTY_PER_CURSE + getModifierTotal("curseHpPenaltyPerCurse"));
  return (state.player?.curse ?? 0) * penaltyPerCurse;
}

function getEffectiveMaxHp() {
  if (!state.player) return 0;
  return Math.max(1, state.player.maxHp + getEquipmentMaxHpBonus());
}

function getRecoverableMaxHp() {
  if (!state.player) return 0;
  return Math.max(1, getEffectiveMaxHp() - getCurseHpPenalty());
}

function healPlayer(amount) {
  state.player.hp = Math.min(getRecoverableMaxHp(), state.player.hp + amount);
}

function clampPlayerHpToRecoverableMax() {
  if (!state.player) return;
  state.player.hp = Math.min(state.player.hp, getRecoverableMaxHp());
}

function addCurse(amount) {
  state.player.curse = Math.max(0, state.player.curse + amount);
  recordCursePeak();
  state.player.hp = Math.min(state.player.hp, getRecoverableMaxHp());
  pushLog(`呪い +${amount}。回復可能HPが${getRecoverableMaxHp()}まで下がった。`);
}

function reduceCurse(amount) {
  const before = state.player.curse;
  state.player.curse = Math.max(0, state.player.curse - amount);
  const reduced = before - state.player.curse;

  if (reduced <= 0) {
    pushLog("呪いはすでに薄れている。");
    return;
  }

  pushLog(`呪い -${reduced}。回復可能HPが${getRecoverableMaxHp()}まで戻った。`);
}

function createRunStats() {
  return {
    progress: 0,
    turns: 0,
    enemiesDefeated: 0,
    choices: 0,
    itemsUsed: 0,
    itemUses: {},
    equipmentChanges: 0,
    skillsLearned: [],
    maxCurse: 0,
    victoriesWhilePoisoned: 0,
  };
}

function recordItemUse(itemId) {
  state.stats.itemsUsed += 1;
  state.stats.itemUses[itemId] = (state.stats.itemUses[itemId] ?? 0) + 1;
}

function recordEquipmentChange(slot, item) {
  state.stats.equipmentChanges += 1;
  pushDetailLog("run", `装備変更記録: ${getEquipmentSlotLabel(slot)} -> ${item.name}`, {
    slot,
    itemName: item.name,
    equipmentChanges: state.stats.equipmentChanges,
  });
}

function recordSkillLearned(skillId) {
  if (!state.stats.skillsLearned.includes(skillId)) {
    state.stats.skillsLearned.push(skillId);
  }
}

function recordCursePeak() {
  state.stats.maxCurse = Math.max(state.stats.maxCurse, state.player?.curse ?? 0);
}

function startGame() {
  renderCharacterSetup({ resetSelection: true });
}

function beginRun(options = {}) {
  const startDestination = options.startDestination ?? "caveMouth";
  const debugStartLabel = options.debugStartLabel ?? "";
  const debugStartArea = Number.isFinite(options.debugStartArea) ? Math.max(1, Math.floor(options.debugStartArea)) : 1;

  state.mode = "scene";
  state.sceneId = null;
  state.player = newPlayer(options);
  state.enemy = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  state.queue = [];
  state.activeCommandCategory = null;
  state.effects = createEmptyEffects();
  state.enemyIntent = null;
  state.enemySlots = [];
  state.pendingAfterBattle = null;
  state.pendingLevelUp = null;
  state.pendingSkillLearnChoices = [];
  state.pendingSkillLearnReturn = null;
  state.pendingSkillLearnContext = null;
  state.pendingBattleEffects = [];
  state.pendingExploration = null;
  state.pendingCombatText = null;
  state.openItemMenuIndex = null;
  state.runInfoPanelOpen = false;
  state.detailLogOpen = false;
  state.detailLogFilter = "all";
  state.activeUpgradeCategory = null;
  state.selectedTalents = [];
  state.stats = createRunStats();
  if (debugStartLabel) {
    state.stats.progress = Math.max(0, debugStartArea - 1);
  }
  state.log = debugStartLabel
    ? [`デバッグ開始: ${debugStartLabel}`]
    : ["獣口の前で、最初の骰子が沈黙している。"];
  state.detailLog = [];
  pushDetailLog("run", debugStartLabel ? `デバッグ開始地点: ${debugStartLabel}` : "探索開始。通常ログとは別に詳細ログを記録する。");
  getActiveTalents().forEach((talent) => {
    pushLog(`天賦 ${talent.label}: ${talent.description}`);
    pushDetailLog("run", `持ち込み天賦: ${talent.label}`, { talentId: talent.id });
  });
  if (debugStartLabel) {
    goToDestination(startDestination);
    return;
  }

  renderScene("caveMouth");
}

function renderMainMenu() {
  state.mode = "menu";
  state.sceneId = null;
  state.player = null;
  state.enemy = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  state.queue = [];
  state.activeCommandCategory = null;
  state.effects = createEmptyEffects();
  state.enemyIntent = null;
  state.enemySlots = [];
  state.pendingAfterBattle = null;
  state.pendingLevelUp = null;
  state.pendingSkillLearnChoices = [];
  state.pendingSkillLearnReturn = null;
  state.pendingSkillLearnContext = null;
  state.pendingBattleEffects = [];
  state.pendingExploration = null;
  state.pendingCombatText = null;
  state.openItemMenuIndex = null;
  state.runInfoPanelOpen = false;
  state.detailLogOpen = false;
  state.detailLogFilter = "all";
  state.resetConfirmArmed = false;
  state.selectedTalents = [];
  state.log = [`刻銘 ${state.meta.echoes}`];
  state.detailLog = [];

  setBackdrop("ruins");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = "MENU";
  els.speakerName.textContent = "滅びた王国のダイス";
  els.storyText.textContent =
    `刻銘: ${state.meta.echoes}\n獣の洞窟へ踏み込む準備をする。`;
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  els.choiceArea.append(
    createMenuActionRow([
      { label: "ゲームスタート", onClick: startGame },
      {
        label: isMetaProgressionRevealed() ? "強化" : "？？？",
        onClick: isMetaProgressionRevealed() ? renderUpgradeRoot : renderUnrevealedMetaNotice,
      },
      {
        label: isMetaProgressionRevealed() ? "実績" : "？？？",
        onClick: isMetaProgressionRevealed() ? renderAchievementsMenu : renderUnrevealedMetaNotice,
      },
    ], "menu-screen-actions main-menu-actions")
  );
  renderShared();
}

function isMetaProgressionRevealed() {
  return Boolean(state.meta.upgradeRevealed);
}

function renderUnrevealedMetaNotice() {
  state.mode = "menu";
  els.speakerName.textContent = "？？？";
  els.storyText.textContent = [
    "まだ、何も刻まれていない。",
    "",
    "獣の洞窟へ踏み込み、探索の結末を迎えるまで、この記録は開かない。",
  ].join("\n");
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  els.choiceArea.append(
    createMenuActionRow([
      { label: "戻る", onClick: renderMainMenu },
    ], "menu-screen-actions main-menu-actions")
  );
  renderShared();
}

function renderCharacterSetup(options = {}) {
  const resetSelection = options.resetSelection ?? state.mode !== "characterSetup";

  state.mode = "characterSetup";
  state.player = null;
  state.enemy = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  state.queue = [];
  state.pendingExploration = null;
  state.pendingCombatText = null;
  state.openItemMenuIndex = null;
  if (resetSelection) state.selectedTalents = [];
  state.selectedTalents = state.selectedTalents.filter(isTalentChoiceSelectable);

  setBackdrop("ruins");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = "SETUP";
  els.speakerName.textContent = "探索準備";
  renderTalentChoiceText();
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  if (resetSelection) {
    state.activeTalentChoiceCategory = "all";
    state.talentChoicePage = 0;
  }

  renderRunPreparationSummary();
  renderSelectedTalentSlots();
  renderTalentChoiceCards();
  renderTalentChoiceFooter();
  renderShared();
}

function renderTalentChoice() {
  renderCharacterSetup({ resetSelection: true });
}

function renderTalentChoiceScreen() {
  renderCharacterSetup({ resetSelection: false });
}

function renderTalentChoiceText() {
  els.storyText.textContent = [
    "探索準備",
    "天賦を選び、獣の洞窟へ踏み込む。",
  ].join("\n");
}

function formatTalentHelp(talent) {
  return [
    `${talent.label}`,
    talent.description,
    "クリックで選択/解除します。",
  ].join("\n");
}

function renderRunPreparationSummary() {
  const panel = document.createElement("section");
  panel.className = "run-prep-summary";
  const preview = createRunPreparationPreview();
  const talentCount = state.selectedTalents.length;
  const selectedTalents = getSelectedTalentLabels();
  panel.innerHTML = `
    <div class="run-prep-summary-item run-prep-summary-item-stats">
      <span class="run-prep-summary-label">ステータス</span>
      <span class="run-prep-summary-highlight">HP ${preview.maxHp}</span>
      <span class="run-prep-summary-value">${formatRunPreparationStats(preview)}</span>
    </div>
    <div class="run-prep-summary-item run-prep-summary-item-equipment">
      <span class="run-prep-summary-label">出目 / 行動</span>
      <span class="run-prep-summary-highlight">${preview.equipment.weapon.dice}</span>
      <span class="run-prep-summary-value">行動上限 ${preview.maxActionsPerTurn}</span>
    </div>
    <div class="run-prep-summary-item run-prep-summary-item-loadout">
      <span class="run-prep-summary-label">持ち込み</span>
      <span class="run-prep-summary-value">天賦 ${talentCount}/${MAX_SELECTED_TALENTS}</span>
      <span class="run-prep-summary-note">${selectedTalents.length ? selectedTalents.join(" / ") : "選択なし"}</span>
    </div>
  `;
  els.choiceArea.append(panel);
}

function createRunPreparationPreview() {
  const player = newPlayer({ talents: getSelectedRealTalentIds() });
  const equipmentEffects = Object.values(player.equipment).map((item) => item.effects ?? {});
  const equipmentModifiers = sumModifiers([
    ...Object.values(player.equipment).map((item) => item.modifiers),
    ...equipmentEffects.map((effect) => effect.modifierBonuses),
  ]);
  const talentModifiers = sumModifiers(
    player.talents
      .map((talentId) => TALENT_DEFINITIONS[talentId])
      .filter(Boolean)
      .map((talent) => talent.modifiers)
  );
  const statBonuses = sumModifiers(equipmentEffects.map((effect) => effect.statBonuses));
  const maxHpBonus = equipmentEffects.reduce((total, effect) => total + (effect.maxHpBonus ?? 0), 0);

  return {
    ...player,
    maxHp: player.maxHp + maxHpBonus,
    maxActionsPerTurn: clampNumber(
      player.baseMaxActionsPerTurn + (equipmentModifiers.maxActionsPerTurn ?? 0) + (talentModifiers.maxActionsPerTurn ?? 0),
      1,
      SLOT_COMBAT_SLOT_COUNT
    ),
    effectiveStats: {
      ...Object.fromEntries(PRIMARY_STATS.map((stat) => [stat, player[stat] + (statBonuses[stat] ?? 0)])),
    },
  };
}

function formatRunPreparationStats(preview) {
  return PRIMARY_STATS
    .map((stat) => `${stat.toUpperCase()} ${preview.effectiveStats[stat]}`)
    .join(" / ");
}

function getSelectedTalentLabels() {
  return state.selectedTalents
    .map((talentId) => getTalentChoiceDefinition(talentId)?.label)
    .filter(Boolean);
}

function renderSelectedTalentSlots() {
  const panel = document.createElement("section");
  panel.className = "selected-talent-panel";
  panel.innerHTML = `
    <div class="selected-talent-header">
      <span class="selected-talent-title">持ち込む天賦</span>
      <span class="selected-talent-count">${state.selectedTalents.length}/${MAX_SELECTED_TALENTS}</span>
    </div>
  `;

  const slots = document.createElement("div");
  slots.className = "selected-talent-slots";
  for (let index = 0; index < MAX_SELECTED_TALENTS; index += 1) {
    renderSelectedTalentSlot(index, slots);
  }

  panel.append(slots);
  els.choiceArea.append(panel);
}

function renderSelectedTalentSlot(index, container) {
  const talentId = state.selectedTalents[index];
  const talent = getTalentChoiceDefinition(talentId);

  if (!talent) {
    const emptySlot = document.createElement("div");
    emptySlot.className = "selected-talent-slot empty";
    emptySlot.innerHTML = `
      <span class="selected-talent-slot-index">${index + 1}</span>
      <span class="selected-talent-slot-name">空き枠</span>
      <span class="selected-talent-slot-effect">候補から天賦を選択</span>
    `;
    container.append(emptySlot);
    return;
  }

  const slot = createButton("", "selected-talent-slot filled", () => toggleSelectedTalent(talentId));
  slot.title = `${talent.label}: ${talent.description}`;
  slot.innerHTML = `
    <span class="selected-talent-slot-index">${index + 1}</span>
    <span class="selected-talent-slot-name">${talent.label}</span>
    <span class="selected-talent-slot-effect">${formatTalentSetupSummary(talent)}</span>
    <span class="selected-talent-slot-remove">クリックで外す</span>
  `;
  setHoverHelp(slot, formatTalentHelp(talent), renderTalentChoiceText);
  container.append(slot);
}

function renderTalentChoiceCards() {
  const list = document.createElement("section");
  list.className = "talent-choice-list";
  const category = getActiveTalentChoiceCategory();
  const unlockedTalentIds = getUnlockedTalentIds();
  const categoryCounts = getTalentChoiceCategoryCounts(unlockedTalentIds);
  const filteredTalentIds = getFilteredTalentChoiceIds(unlockedTalentIds, category);
  const totalPages = getTalentChoiceTotalPages(filteredTalentIds);
  state.talentChoicePage = clampNumber(state.talentChoicePage, 0, totalPages - 1);
  const pageTalentIds = getTalentChoicePageIds(filteredTalentIds);

  list.innerHTML = `
    <div class="talent-choice-list-header">
      <span class="talent-choice-list-title">候補天賦</span>
      <span class="talent-choice-list-note">${formatTalentChoiceListNote(filteredTalentIds.length, totalPages)}</span>
    </div>
  `;

  renderTalentChoiceCategoryTabs(list, category, categoryCounts);

  const grid = document.createElement("div");
  grid.className = "talent-choice-grid";

  if (unlockedTalentIds.length === 0) {
    renderNoUnlockedTalentNotice(grid);
  } else if (filteredTalentIds.length === 0) {
    renderNoCategoryTalentNotice(grid);
  } else {
    pageTalentIds.forEach((talentId) => renderTalentChoiceCard(talentId, grid));
  }

  list.append(grid);
  renderTalentChoicePager(list, filteredTalentIds.length, totalPages);
  els.choiceArea.append(list);
}
function getUnlockedTalentIds() {
  const realTalentIds = Object.keys(TALENT_DEFINITIONS).filter(isTalentUnlocked);
  if (!state.talentChoiceUiTestDataEnabled) return realTalentIds;
  return [...realTalentIds, ...Object.keys(TALENT_CHOICE_UI_TEST_TALENTS)];
}

function getTalentChoiceDefinition(talentId) {
  return TALENT_DEFINITIONS[talentId] ?? getTalentChoiceUiTestDefinition(talentId);
}

function getTalentChoiceUiTestDefinition(talentId) {
  if (!state.talentChoiceUiTestDataEnabled) return null;
  return TALENT_CHOICE_UI_TEST_TALENTS[talentId] ?? null;
}

function isTalentChoiceSelectable(talentId) {
  if (TALENT_DEFINITIONS[talentId]) return isTalentUnlocked(talentId);
  return Boolean(getTalentChoiceUiTestDefinition(talentId));
}

function getSelectedRealTalentIds() {
  return state.selectedTalents.filter((talentId) => TALENT_DEFINITIONS[talentId] && isTalentUnlocked(talentId));
}

function getActiveTalentChoiceCategory() {
  if (TALENT_CHOICE_CATEGORIES[state.activeTalentChoiceCategory]) {
    return state.activeTalentChoiceCategory;
  }
  state.activeTalentChoiceCategory = "all";
  return state.activeTalentChoiceCategory;
}

function getTalentCategory(talentId) {
  const category = getTalentChoiceDefinition(talentId)?.category ?? "uncategorized";
  return TALENT_CHOICE_CATEGORIES[category] ? category : "uncategorized";
}

function getFilteredTalentChoiceIds(talentIds, category) {
  if (category === "all") return talentIds;
  return talentIds.filter((talentId) => getTalentCategory(talentId) === category);
}

function getTalentChoiceCategoryCounts(talentIds) {
  const counts = Object.fromEntries(Object.keys(TALENT_CHOICE_CATEGORIES).map((categoryId) => [categoryId, 0]));
  counts.all = talentIds.length;

  talentIds.forEach((talentId) => {
    const category = getTalentCategory(talentId);
    if (counts[category] !== undefined) counts[category] += 1;
  });

  return counts;
}

function getTalentChoiceTotalPages(talentIds) {
  return Math.max(1, Math.ceil(talentIds.length / TALENT_CHOICE_PAGE_SIZE));
}

function getTalentChoicePageIds(talentIds) {
  const start = state.talentChoicePage * TALENT_CHOICE_PAGE_SIZE;
  return talentIds.slice(start, start + TALENT_CHOICE_PAGE_SIZE);
}

function formatTalentChoiceListNote(count, totalPages) {
  if (count === 0) return "0件";

  const start = state.talentChoicePage * TALENT_CHOICE_PAGE_SIZE + 1;
  const end = Math.min(count, start + TALENT_CHOICE_PAGE_SIZE - 1);
  return `${start}-${end} / ${count}件・${state.talentChoicePage + 1}/${totalPages}頁`;
}

function renderTalentChoiceCategoryTabs(container, activeCategory, categoryCounts) {
  const tabs = document.createElement("div");
  tabs.className = "talent-choice-tabs";

  Object.entries(TALENT_CHOICE_CATEGORIES).forEach(([categoryId, category]) => {
    const button = createButton(category.label, `talent-choice-tab${categoryId === activeCategory ? " active" : ""}`, () => {
      state.activeTalentChoiceCategory = categoryId;
      state.talentChoicePage = 0;
      renderTalentChoiceScreen();
    });
    button.title = category.description;
    button.innerHTML = `
      <span class="talent-choice-tab-label">${category.label}</span>
      <span class="talent-choice-tab-count">${categoryCounts[categoryId] ?? 0}</span>
    `;
    tabs.append(button);
  });

  container.append(tabs);
}

function renderTalentChoicePager(container, count, totalPages) {
  if (count === 0 || totalPages <= 1) return;

  const pager = document.createElement("div");
  pager.className = "talent-choice-pager";

  const previous = createButton("前", "talent-choice-page-button", () => {
    state.talentChoicePage = Math.max(0, state.talentChoicePage - 1);
    renderTalentChoiceScreen();
  });
  previous.disabled = state.talentChoicePage <= 0;

  const page = document.createElement("span");
  page.className = "talent-choice-page-label";
  page.textContent = `${state.talentChoicePage + 1}/${totalPages}`;

  const next = createButton("次", "talent-choice-page-button", () => {
    state.talentChoicePage = Math.min(totalPages - 1, state.talentChoicePage + 1);
    renderTalentChoiceScreen();
  });
  next.disabled = state.talentChoicePage >= totalPages - 1;

  pager.append(previous, page, next);
  container.append(pager);
}

function renderNoUnlockedTalentNotice(container) {
  const notice = document.createElement("div");
  notice.className = "talent-choice-empty";
  notice.innerHTML = `
    <span class="talent-choice-name">持ち込める天賦なし</span>
    <span class="talent-choice-description">強化画面で天賦を解放すると、この画面で選択できるようになります。</span>
  `;
  container.append(notice);
}

function renderNoCategoryTalentNotice(container) {
  const notice = document.createElement("div");
  notice.className = "talent-choice-empty";
  notice.innerHTML = `
    <span class="talent-choice-name">このカテゴリの天賦なし</span>
    <span class="talent-choice-description">別のカテゴリを選ぶか、強化画面で天賦を解放してください。</span>
  `;
  container.append(notice);
}

function renderTalentChoiceFooter() {
  els.choiceArea.append(
    createMenuActionRow([
      { label: "探索を開始", onClick: () => beginRun({ talents: getSelectedRealTalentIds() }) },
      { label: "選択をクリア", onClick: clearSelectedTalents },
      { label: "メインメニューへ戻る", onClick: renderMainMenu },
    ])
  );
}

function renderTalentChoiceCard(talentId, container) {
  const talent = getTalentChoiceDefinition(talentId);
  if (!talent) return;

  const selected = state.selectedTalents.includes(talentId);
  const limitReached = state.selectedTalents.length >= MAX_SELECTED_TALENTS;
  const stateLabel = selected ? "選択中" : limitReached ? "満杯" : "";
  const button = createButton("", "talent-choice-card", () => toggleSelectedTalent(talentId));
  button.disabled = !selected && limitReached;
  button.classList.toggle("selected", selected);
  button.classList.toggle("available", !selected && !limitReached);
  button.classList.toggle("limit-reached", !selected && limitReached);
  button.title = talent.description;
  button.innerHTML = `
    <span class="talent-choice-header">
      <span class="talent-choice-name">${talent.label}</span>
      ${stateLabel ? `<span class="talent-choice-state">${stateLabel}</span>` : ""}
    </span>
    <span class="talent-choice-effect">${formatTalentSetupSummary(talent)}</span>
    <span class="talent-choice-description">${talent.description}</span>
  `;
  setHoverHelp(button, formatTalentHelp(talent), renderTalentChoiceText);
  container.append(button);
}

function toggleSelectedTalent(talentId) {
  if (!isTalentChoiceSelectable(talentId)) return;

  if (state.selectedTalents.includes(talentId)) {
    state.selectedTalents = state.selectedTalents.filter((id) => id !== talentId);
    renderTalentChoiceScreen();
    return;
  }

  if (state.selectedTalents.length >= MAX_SELECTED_TALENTS) {
    pushLog(`天賦は${MAX_SELECTED_TALENTS}つまで選択できます。`);
    renderTalentChoiceScreen();
    return;
  }

  state.selectedTalents.push(talentId);
  renderTalentChoiceScreen();
}

function clearSelectedTalents() {
  state.selectedTalents = [];
  renderTalentChoiceScreen();
}

function renderUpgradeRoot() {
  state.activeUpgradeCategory = "tree";
  renderUpgradeMenu();
}

function renderUpgradeMenu() {
  rememberSkillTreeViewportPosition();
  state.mode = "upgrade";
  state.enemy = null;
  setBackdrop("chapel");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = "UPGRADE";
  els.speakerName.textContent = "強化";
  renderUpgradeText();
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";

  if (!VISIBLE_UPGRADE_CATEGORY_IDS.includes(state.activeUpgradeCategory)) {
    state.activeUpgradeCategory = "tree";
  }

  renderUpgradeLayout();
  renderShared();
}

function renderUpgradeLayout() {
  const layout = document.createElement("div");
  layout.className = "upgrade-layout";

  const header = document.createElement("div");
  header.className = "upgrade-header";
  const titleBlock = document.createElement("div");
  titleBlock.className = "upgrade-title-block";
  titleBlock.innerHTML = `
    <span class="upgrade-header-title">強化</span>
    <span class="upgrade-header-category">${UPGRADE_CATEGORIES[state.activeUpgradeCategory]?.label ?? ""}</span>
  `;

  const tabs = document.createElement("div");
  tabs.className = "upgrade-tabs";

  getVisibleUpgradeCategoryEntries().forEach(([category, definition]) => {
    const button = createButton(definition.label, `upgrade-tab${state.activeUpgradeCategory === category ? " active" : ""}`, () => {
      state.activeUpgradeCategory = category;
      state.selectedUpgradeId = null;
      renderUpgradeMenu();
    });
    button.title = definition.description;
    tabs.append(button);
  });

  const headerActions = document.createElement("div");
  headerActions.className = "upgrade-header-actions";
  const echoBadge = document.createElement("span");
  echoBadge.className = "upgrade-echo-badge";
  echoBadge.textContent = `刻銘 ${state.meta.echoes}`;
  const backButton = createButton("戻る", "upgrade-back-button", renderMainMenu);
  backButton.title = "メインメニューへ戻る";
  const configButton = createButton("⚙", "upgrade-config-button", openConfigMenu);
  configButton.title = "CONFIG";
  configButton.setAttribute("aria-label", "CONFIG");
  headerActions.append(echoBadge, backButton, configButton);
  header.append(titleBlock, tabs, headerActions);

  const main = document.createElement("div");
  main.className = "upgrade-main";

  const content = document.createElement("div");
  content.className = `upgrade-content${isTreeUpgradeCategory(state.activeUpgradeCategory) ? " skill-tree-content" : ""}`;

  const detail = document.createElement("aside");
  detail.className = "upgrade-detail";

  main.append(content);
  layout.append(header, main, detail);
  els.choiceArea.append(layout);

  renderUpgradeCategory(state.activeUpgradeCategory, content, detail);
}

function getVisibleUpgradeCategoryEntries() {
  return VISIBLE_UPGRADE_CATEGORY_IDS
    .map((category) => [category, UPGRADE_CATEGORIES[category]])
    .filter(([, definition]) => Boolean(definition));
}

function renderUpgradeText() {
  els.storyText.textContent =
    [
      `刻銘: ${state.meta.echoes}`,
      "刻銘を使って次以降の探索を強化する。",
      ...getPermanentStatUpgradeStatusLines(),
      ...getSkillUnlockStatusLines(),
      `早業: ${isTalentUnlocked("quickHands") ? "解放済み" : "未解放"}`,
      `剣技I: ${isTalentUnlocked("swordAptitude") ? "解放済み" : "未解放"}`,
      `剣術I: ${isTalentUnlocked("swordsmanshipI") ? "解放済み" : "未解放"}`,
      "",
      state.activeUpgradeCategory
        ? `${UPGRADE_CATEGORIES[state.activeUpgradeCategory].label}: ${UPGRADE_CATEGORIES[state.activeUpgradeCategory].description}`
        : "強化カテゴリを選んでください。",
    ].join("\n");
}

function getPermanentStatUpgradeStatusLines() {
  const bonuses = getPermanentStatBonuses();
  return PRIMARY_STATS.map((stat) => {
    return `現在の恒久${stat.toUpperCase()}: +${bonuses[stat] ?? 0}`;
  });
}

function getSkillUnlockStatusLines() {
  return getVisibleSkillUnlocks().map(([, upgrade]) => {
    const skill = SKILL_DEFINITIONS[upgrade.skillId];
    return `${skill.label}: ${getSkillStateLabel(skill.id)}`;
  });
}

function renderUpgradeCategory(category, container = els.choiceArea, detailPanel = null) {
  const definition = UPGRADE_CATEGORIES[category];

  let upgrades = getUpgradeCategoryEntries(category);

  if (upgrades.some(([upgradeId]) => upgradeId === state.selectedUpgradeId)) {
    renderUpgradeDetail(detailPanel, state.selectedUpgradeId);
  } else {
    state.selectedUpgradeId = null;
    setUpgradeDetail(detailPanel, `${definition.label}\n${definition.description}\n\n項目を選択すると、ここに詳細と購入ボタンを表示します。`);
  }

  if (category === "tree") {
    renderUnifiedUpgradeTree(upgrades, container, detailPanel);
    return;
  }

  if (category === "skill") {
    renderSkillTree(upgrades, container, detailPanel);
    return;
  }

  if (category === "stat") {
    renderStatUpgradeCards(upgrades, container, detailPanel);
    return;
  }

  if (category === "talent") {
    renderTalentUpgradeCards(upgrades, container, detailPanel);
    return;
  }

  upgrades.forEach(([upgradeId]) => renderUpgradeButton(upgradeId, container, detailPanel));
}

function getUpgradeCategoryEntries(category) {
  if (category === "tree") {
    return Object.entries(UPGRADE_DEFINITIONS)
      .filter(([upgradeId]) => PROTOTYPE_CORE_UPGRADE_TREE_VISIBLE_IDS.has(upgradeId))
      .filter(([upgradeId]) => Boolean(UPGRADE_TREE_NODES[upgradeId]));
  }

  return Object.entries(UPGRADE_DEFINITIONS)
    .filter(([, upgrade]) => upgrade.category === category)
    .filter(([, upgrade]) => category === "skill" || isUpgradeVisible(upgrade));
}

function isTreeUpgradeCategory(category) {
  return category === "tree" || category === "skill";
}

function renderStatUpgradeCards(upgrades, container, detailPanel) {
  const grid = document.createElement("div");
  grid.className = "stat-upgrade-grid";

  upgrades.forEach(([upgradeId]) => renderStatUpgradeCard(upgradeId, grid, detailPanel));
  container.append(grid);
}

function renderStatUpgradeCard(upgradeId, container, detailPanel) {
  const upgrade = UPGRADE_DEFINITIONS[upgradeId];
  const level = getUpgradeLevel(upgradeId);
  const isMaxed = upgrade.maxLevel ? level >= upgrade.maxLevel : false;
  const availability = getUpgradeAvailability(upgrade, upgradeId);
  const purchaseState = getUpgradePurchaseState(upgradeId);
  const access = getUpgradeAccessDisplay(upgradeId, upgrade, level, isMaxed);
  const currentValue = level * upgrade.amount;
  const nextValue = (level + 1) * upgrade.amount;
  const maxLevel = upgrade.maxLevel ?? "∞";
  const progress = upgrade.maxLevel ? Math.min(100, (level / upgrade.maxLevel) * 100) : 0;

  const card = createButton("", "stat-upgrade-card", () => selectUpgrade(upgradeId, detailPanel));
  card.dataset.upgradeId = upgradeId;
  card.dataset.stateLabel = getUpgradeButtonStateLabel(upgrade, availability, isMaxed);
  card.classList.toggle("available", purchaseState.canPurchase);
  card.classList.toggle("maxed", isMaxed);
  card.classList.toggle("locked", !availability.available);
  card.classList.add(access.className);
  card.classList.toggle("selected", state.selectedUpgradeId === upgradeId);
  card.innerHTML = `
    <span class="stat-card-header">
      <span class="stat-card-name">${upgrade.label}</span>
      <span class="stat-card-state">${card.dataset.stateLabel}</span>
    </span>
    <span class="stat-card-body">
      <span class="stat-card-value">現在 +${currentValue}</span>
      <span class="stat-card-next">${isMaxed ? "上限到達" : `購入後 +${nextValue}`}</span>
    </span>
    <span class="stat-card-progress" aria-hidden="true">
      <span style="width: ${progress}%"></span>
    </span>
    <span class="stat-card-footer">Lv ${level}/${maxLevel}</span>
  `;
  card.addEventListener("mouseenter", () => previewUpgradeDetail(detailPanel, upgradeId));
  card.addEventListener("focus", () => previewUpgradeDetail(detailPanel, upgradeId));
  container.append(card);
}

function renderTalentUpgradeCards(upgrades, container, detailPanel) {
  const grid = document.createElement("div");
  grid.className = "talent-upgrade-grid";

  upgrades.forEach(([upgradeId]) => renderTalentUpgradeCard(upgradeId, grid, detailPanel));
  container.append(grid);
}

function renderTalentUpgradeCard(upgradeId, container, detailPanel) {
  const upgrade = UPGRADE_DEFINITIONS[upgradeId];
  const talent = TALENT_DEFINITIONS[upgrade.talentId];
  if (!talent) return;

  const level = getUpgradeLevel(upgradeId);
  const isMaxed = upgrade.maxLevel ? level >= upgrade.maxLevel : false;
  const availability = getUpgradeAvailability(upgrade, upgradeId);
  const purchaseState = getUpgradePurchaseState(upgradeId);
  const access = getUpgradeAccessDisplay(upgradeId);
  const stateLabel = access.label;

  const card = createButton("", "talent-upgrade-card", () => selectUpgrade(upgradeId, detailPanel));
  card.dataset.upgradeId = upgradeId;
  card.dataset.stateLabel = stateLabel;
  card.classList.toggle("available", purchaseState.canPurchase);
  card.classList.toggle("maxed", isMaxed);
  card.classList.toggle("locked", !availability.available);
  card.classList.add(access.className);
  card.classList.toggle("selected", state.selectedUpgradeId === upgradeId);
  card.innerHTML = `
    <span class="talent-card-header">
      <span class="talent-card-name">${talent.label}</span>
      <span class="talent-card-state">${stateLabel}</span>
    </span>
    <span class="talent-card-type">開始前に選択できる天賦</span>
    <span class="talent-card-effect">${formatTalentCardEffect(talent)}</span>
    <span class="talent-card-footer ${access.className}">${access.summary}</span>
  `;
  card.addEventListener("mouseenter", () => previewUpgradeDetail(detailPanel, upgradeId));
  card.addEventListener("focus", () => previewUpgradeDetail(detailPanel, upgradeId));
  container.append(card);
}

function formatTalentCardEffect(talent) {
  const effects = [];

  const maxActions = talent.modifiers?.maxActionsPerTurn ?? 0;
  if (maxActions) effects.push(`行動上限 +${maxActions}`);

  const incomingReduction = talent.modifiers?.incomingDamageReduction ?? 0;
  if (incomingReduction) effects.push(`被ダメージ -${incomingReduction}`);

  Object.entries(talent.damageBonuses ?? {}).forEach(([tag, amount]) => {
    effects.push(`${ACTION_TAG_LABELS[tag] ?? tag} +${amount}`);
  });

  Object.entries(talent.explorationCheckBonuses ?? {}).forEach(([stat, amount]) => {
    effects.push(`探索 ${stat === "all" ? "全判定" : stat.toUpperCase()} +${amount}`);
  });

  if (talent.requiredWeaponTypes?.length) {
    const weapons = talent.requiredWeaponTypes.map((type) => WEAPON_TYPE_LABELS[type] ?? type).join(" / ");
    effects.push(`${weapons}装備時`);
  }

  return effects.length ? effects.join(" / ") : talent.description;
}

function formatTalentSetupSummary(talent) {
  return talent.setupSummary ?? formatTalentCardEffect(talent);
}

function renderSkillTree(upgrades, container, detailPanel) {
  renderUpgradeTree(upgrades, container, detailPanel, {
    rootLabel: "戦技の心得",
    rootTitle: "今後の正式UIで物理系・技能系・魔法系へ枝分かれするための仮起点です。",
    rootDetail: "戦技の心得\n全ての技系統へつながる仮の起点です。\n現時点では購入対象ではなく、スキルツリーの構造を見せるための表示です。",
  });
}

function renderUnifiedUpgradeTree(upgrades, container, detailPanel) {
  renderUpgradeTree(upgrades, container, detailPanel, {
    rootLabel: "刻銘の核",
    rootTitle: "技・天賦・ステータス強化をつなぐ統合強化ツリーの仮起点です。",
    rootDetail: "刻銘の核\n技・天賦・ステータス強化を同じ強化盤に置くための仮起点です。\n現時点では購入対象ではなく、統合ツリーの構造を確認するための表示です。",
  });
}

function renderUpgradeTree(upgrades, container, detailPanel, options = {}) {
  const viewport = document.createElement("div");
  viewport.className = "skill-tree-viewport";

  const canvas = document.createElement("div");
  canvas.className = "skill-tree-canvas";

  const tree = document.createElement("div");
  tree.className = "skill-tree";
  tree.style.transform = `scale(${state.skillTreeZoom})`;

  const connectors = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  connectors.classList.add("upgrade-tree-connectors");
  connectors.setAttribute("aria-hidden", "true");

  const rootColumn = document.createElement("div");
  rootColumn.className = "skill-tree-root-column";
  const root = document.createElement("div");
  root.className = "skill-root-node";
  root.textContent = options.rootLabel ?? "強化の起点";
  root.title = options.rootTitle ?? "強化ツリーの仮起点です。";
  root.addEventListener("mouseenter", () => {
    if (state.selectedUpgradeId) return;
    setUpgradeDetail(detailPanel, options.rootDetail ?? "強化の起点\n現時点では購入対象ではなく、ツリー構造を見せるための表示です。");
  });
  rootColumn.append(root);
  tree.append(connectors, rootColumn);

  const groups = groupUpgradeTreeEntriesByBranch(upgrades);
  const branches = document.createElement("div");
  branches.className = "skill-tree-branches";

  groups.forEach(([branch, entries]) => {
    const lane = document.createElement("div");
    lane.className = "skill-tree-lane";
    lane.dataset.branch = branch;
    lane.dataset.pathCount = String(getUpgradeTreeBranchPathCount(entries));
    lane.style.minHeight = `${getUpgradeTreeLaneHeight(entries)}px`;

    const branchDisplay = getUpgradeTreeBranchDisplay(branch);
    const label = document.createElement("div");
    label.className = "skill-tree-lane-label";
    label.title = `${branchDisplay.label}: ${branchDisplay.description}`;
    label.setAttribute("aria-label", branchDisplay.label);
    label.innerHTML = `
      <span class="skill-tree-lane-icon">${branchDisplay.icon}</span>
    `;

    const rowStack = document.createElement("div");
    rowStack.className = "skill-tree-row-stack";
    groupUpgradeTreeEntriesByPath(entries).forEach(([path, pathEntries]) => {
      const nodes = document.createElement("div");
      nodes.className = "skill-tree-row";
      nodes.dataset.path = path;
      const offset = getUpgradeTreePathOffset(pathEntries);
      if (offset > 0) {
        const spacer = document.createElement("span");
        spacer.className = "skill-tree-row-spacer";
        spacer.style.width = `${offset}px`;
        spacer.setAttribute("aria-hidden", "true");
        nodes.append(spacer);
      }
      pathEntries.forEach(([upgradeId]) => renderUpgradeButton(upgradeId, nodes, detailPanel, { treeNode: true }));
      rowStack.append(nodes);
    });
    lane.append(label, rowStack);
    branches.append(lane);
  });

  tree.append(branches);

  const maxPositionX = Math.max(
    0,
    ...groups.flatMap(([, entries]) => entries.map(([upgradeId, upgrade]) => {
      return getUpgradeTreePosition(getUpgradeTreeNode(upgradeId, upgrade)).x;
    }))
  );
  const totalLaneHeight = groups.reduce((height, [, entries], index) => {
    const gap = index > 0 ? UPGRADE_TREE_LAYOUT.branchGap : 0;
    return height + gap + getUpgradeTreeLaneHeight(entries);
  }, UPGRADE_TREE_LAYOUT.canvasPaddingHeight);
  const baseWidth = UPGRADE_TREE_LAYOUT.rootColumnWidth +
    UPGRADE_TREE_LAYOUT.branchLabelWidth +
    UPGRADE_TREE_LAYOUT.rootBranchGap +
    (maxPositionX + 1) * UPGRADE_TREE_LAYOUT.nodeStepX +
    UPGRADE_TREE_LAYOUT.nodeWidth;
  const baseHeight = Math.max(UPGRADE_TREE_LAYOUT.minCanvasHeight, totalLaneHeight);
  canvas.style.width = `${baseWidth * state.skillTreeZoom}px`;
  canvas.style.height = `${baseHeight * state.skillTreeZoom}px`;
  canvas.append(tree);
  viewport.append(canvas);
  setupSkillTreeViewport(viewport, tree, canvas, baseWidth, baseHeight, () => {
    renderUpgradeTreeConnectors(tree, connectors, upgrades);
  });
  container.append(viewport);
  window.requestAnimationFrame(() => {
    restoreSkillTreeViewportPosition(viewport);
    renderUpgradeTreeConnectors(tree, connectors, upgrades);
  });
}

function rememberSkillTreeViewportPosition() {
  const viewport = els.choiceArea?.querySelector?.(".skill-tree-viewport");
  if (!viewport) return;
  state.skillTreeViewport = {
    scrollLeft: viewport.scrollLeft,
    scrollTop: viewport.scrollTop,
  };
}

function restoreSkillTreeViewportPosition(viewport) {
  if (!viewport || !state.skillTreeViewport) return;
  viewport.scrollLeft = state.skillTreeViewport.scrollLeft ?? 0;
  viewport.scrollTop = state.skillTreeViewport.scrollTop ?? 0;
}

function renderUpgradeTreeConnectors(tree, connectors, upgrades) {
  connectors.replaceChildren();

  const treeRect = tree.getBoundingClientRect();
  const zoom = state.skillTreeZoom || 1;
  const width = Math.max(tree.scrollWidth, treeRect.width / zoom);
  const height = Math.max(tree.scrollHeight, treeRect.height / zoom);
  connectors.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const root = tree.querySelector(".skill-root-node");
  const visibleNodes = getVisibleUpgradeTreeNodeMap(tree);
  tree.querySelectorAll(".skill-tree-row").forEach((row) => {
    const nodes = [...row.querySelectorAll("[data-upgrade-id]")];
    if (!nodes.length) return;

    nodes.forEach((node, index) => {
      const previous = index > 0 ? nodes[index - 1] : null;
      const parent = findVisibleUpgradeTreeParent(node, visibleNodes);
      const source = parent ?? previous;
      if (!source && !(root && row.dataset.path === "main" && index === 0)) return;

      const from = source
        ? getTreeConnectorPoint(source, treeRect, zoom, "right")
        : getTreeConnectorPoint(root, treeRect, zoom, "right");
      const to = getTreeConnectorPoint(node, treeRect, zoom, "left");
      connectors.append(createUpgradeTreeConnectorPath(from, to, !source, getUpgradeTreeConnectorState(node), node.dataset.visualTheme));
    });
  });
}

function getVisibleUpgradeTreeNodeMap(tree) {
  const visibleNodes = new Map();
  tree.querySelectorAll("[data-upgrade-id]").forEach((node) => {
    visibleNodes.set(node.dataset.upgradeId, node);
  });
  return visibleNodes;
}

function findVisibleUpgradeTreeParent(node, visibleNodes) {
  const upgradeId = node?.dataset.upgradeId;
  const parentIds = UPGRADE_TREE_NODES[upgradeId]?.parentUpgradeIds ?? [];
  const parentId = parentIds.find((id) => visibleNodes.has(id));
  return parentId ? visibleNodes.get(parentId) : null;
}

function getUpgradeTreeConnectorState(targetNode) {
  if (!targetNode) return "neutral";
  if (
    targetNode.classList.contains("access-no-access") ||
    targetNode.classList.contains("locked") ||
    targetNode.classList.contains("secret")
  ) {
    return "locked";
  }
  if (targetNode.classList.contains("access-purchased") || targetNode.classList.contains("maxed")) return "purchased";
  if (targetNode.classList.contains("access-no-echoes")) return "pending";
  if (targetNode.classList.contains("available") || targetNode.classList.contains("access-ready")) return "available";
  return "neutral";
}

function getTreeConnectorPoint(element, treeRect, zoom, side) {
  const rect = element.getBoundingClientRect();
  const x = (rect.left - treeRect.left) / zoom + (side === "right" ? rect.width / zoom : 0);
  const y = (rect.top - treeRect.top) / zoom + rect.height / zoom / 2;
  return { x, y };
}

function createUpgradeTreeConnectorPath(from, to, fromRoot = false, state = "neutral", branch = UPGRADE_TREE_BRANCH_IDS.OTHER) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const isStraight = Math.abs(from.y - to.y) < 2;
  const gap = Math.max(0, to.x - from.x);
  const elbowX = from.x + Math.max(18, Math.min(48, gap * 0.45));
  const d = isStraight
    ? `M ${from.x} ${from.y} L ${to.x} ${to.y}`
    : [
      `M ${from.x} ${from.y}`,
      `L ${elbowX} ${from.y}`,
      `L ${elbowX} ${to.y}`,
      `L ${to.x} ${to.y}`,
    ].join(" ");
  path.setAttribute("d", d);
  path.classList.add("upgrade-tree-connector", `state-${state}`, `branch-${branch}`);
  if (fromRoot) path.classList.add("from-root");
  return path;
}

function groupUpgradeTreeEntriesByBranch(upgrades) {
  const groups = new Map();

  upgrades.forEach(([upgradeId, upgrade]) => {
    const branch = getUpgradeTreeNode(upgradeId, upgrade).branch;
    if (!groups.has(branch)) groups.set(branch, []);
    groups.get(branch).push([upgradeId, upgrade]);
  });

  return [...groups.entries()].sort(compareSkillBranchGroups);
}

function groupUpgradeTreeEntriesByPath(entries) {
  const groups = new Map();
  [...entries].sort(compareUpgradeTreeEntries).forEach((entry) => {
    const [upgradeId, upgrade] = entry;
    const node = getUpgradeTreeNode(upgradeId, upgrade);
    const path = getUpgradeTreePathName(node);
    if (!groups.has(path)) groups.set(path, []);
    groups.get(path).push(entry);
  });

  return [...groups.entries()].sort(([pathA], [pathB]) => getUpgradeTreePathOrder(pathA) - getUpgradeTreePathOrder(pathB));
}

function getUpgradeTreePathOffset(pathEntries) {
  const firstPositionX = pathEntries.reduce((minX, [upgradeId, upgrade]) => {
    return Math.min(minX, getUpgradeTreePosition(getUpgradeTreeNode(upgradeId, upgrade)).x);
  }, Infinity);
  if (!Number.isFinite(firstPositionX) || firstPositionX <= 0) return 0;
  return firstPositionX * UPGRADE_TREE_LAYOUT.nodeStepX;
}

function getUpgradeTreeBranchPathCount(entries) {
  const paths = new Set(entries.map(([upgradeId, upgrade]) => {
    return getUpgradeTreePathName(getUpgradeTreeNode(upgradeId, upgrade));
  }));
  return Math.max(1, paths.size);
}

function getUpgradeTreeLaneHeight(entries) {
  const pathCount = getUpgradeTreeBranchPathCount(entries);
  return Math.max(
    UPGRADE_TREE_LAYOUT.laneMinHeight,
    pathCount * UPGRADE_TREE_LAYOUT.lanePathHeight + UPGRADE_TREE_LAYOUT.lanePaddingHeight
  );
}

function getUpgradeTreePathName(node) {
  const y = getUpgradeTreePosition(node).y;
  if (y === 0) return "main";
  return y < 0 ? "side-upper" : "side-lower";
}

function getUpgradeTreePathOrder(path) {
  const orders = {
    "side-upper": 0,
    main: 1,
    "side-lower": 2,
  };
  return orders[path] ?? 9;
}

function setupSkillTreeViewport(viewport, tree, canvas, baseWidth, baseHeight, onViewportTransform = null) {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let startScrollLeft = 0;
  let startScrollTop = 0;

  viewport.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("button")) return;
    dragging = true;
    viewport.classList.add("dragging");
    viewport.setPointerCapture(event.pointerId);
    startX = event.clientX;
    startY = event.clientY;
    startScrollLeft = viewport.scrollLeft;
    startScrollTop = viewport.scrollTop;
  });

  viewport.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    viewport.scrollLeft = startScrollLeft - (event.clientX - startX);
    viewport.scrollTop = startScrollTop - (event.clientY - startY);
    state.skillTreeViewport = {
      scrollLeft: viewport.scrollLeft,
      scrollTop: viewport.scrollTop,
    };
  });

  const stopDragging = (event) => {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("dragging");
    if (viewport.hasPointerCapture(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId);
    }
  };

  viewport.addEventListener("pointerup", stopDragging);
  viewport.addEventListener("pointercancel", stopDragging);
  viewport.addEventListener("wheel", (event) => {
    event.preventDefault();
    const beforeZoom = state.skillTreeZoom;
    const nextZoom = clampNumber(beforeZoom + (event.deltaY < 0 ? 0.08 : -0.08), 0.7, 1.4);
    if (nextZoom === beforeZoom) return;

    const rect = viewport.getBoundingClientRect();
    const focusX = event.clientX - rect.left + viewport.scrollLeft;
    const focusY = event.clientY - rect.top + viewport.scrollTop;
    state.skillTreeZoom = nextZoom;
    tree.style.transform = `scale(${nextZoom})`;
    canvas.style.width = `${baseWidth * nextZoom}px`;
    canvas.style.height = `${baseHeight * nextZoom}px`;
    viewport.scrollLeft = (focusX / beforeZoom) * nextZoom - (event.clientX - rect.left);
    viewport.scrollTop = (focusY / beforeZoom) * nextZoom - (event.clientY - rect.top);
    state.skillTreeViewport = {
      scrollLeft: viewport.scrollLeft,
      scrollTop: viewport.scrollTop,
    };
    window.requestAnimationFrame(() => onViewportTransform?.());
  }, { passive: false });
}

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function compareSkillBranchGroups([branchA], [branchB]) {
  return getUpgradeTreeBranchOrder(branchA) - getUpgradeTreeBranchOrder(branchB);
}

function compareUpgradeTreeEntries(entryA, entryB) {
  const [upgradeIdA, upgradeA] = entryA;
  const [upgradeIdB, upgradeB] = entryB;
  const nodeA = getUpgradeTreeNode(upgradeIdA, upgradeA);
  const nodeB = getUpgradeTreeNode(upgradeIdB, upgradeB);
  const skillA = SKILL_DEFINITIONS[upgradeA.skillId];
  const skillB = SKILL_DEFINITIONS[upgradeB.skillId];
  const tierA = nodeA.tier ?? 99;
  const tierB = nodeB.tier ?? 99;
  if (tierA !== tierB) return tierA - tierB;

  const positionA = getUpgradeTreePosition(nodeA);
  const positionB = getUpgradeTreePosition(nodeB);
  if (positionA.y !== positionB.y) return positionA.y - positionB.y;
  if (positionA.x !== positionB.x) return positionA.x - positionB.x;

  const parentCountA = nodeA.parentUpgradeIds.length;
  const parentCountB = nodeB.parentUpgradeIds.length;
  if (parentCountA !== parentCountB) return parentCountA - parentCountB;

  return (skillA?.label ?? upgradeA.label).localeCompare(skillB?.label ?? upgradeB.label, "ja");
}

function getUpgradeTreeBranchOrder(branch) {
  return getUpgradeTreeBranchDisplay(branch).order;
}

function getUpgradeTreeBranchDisplay(branch) {
  return UPGRADE_TREE_BRANCHES[branch] ?? UPGRADE_TREE_BRANCHES[UPGRADE_TREE_BRANCH_IDS.OTHER];
}

function getUpgradeTreeNode(upgradeId, upgrade = UPGRADE_DEFINITIONS[upgradeId]) {
  const node = UPGRADE_TREE_NODES[upgradeId];
  const skillTree = upgrade?.kind === "skillUnlock" ? SKILL_DEFINITIONS[upgrade.skillId]?.tree : null;
  const fallbackParentUpgradeIds = skillTree?.parentSkillIds
    ?.map(getSkillUnlockUpgradeId)
    .filter(Boolean) ?? [];
  const type = node?.type ?? getUpgradeNodeType(upgrade);
  const branch = node?.branch ?? skillTree?.branch ?? UPGRADE_TREE_BRANCH_IDS.OTHER;
  const position = node?.position ?? skillTree?.position ?? { x: skillTree?.tier ?? 99, y: 0 };
  const tier = node?.tier ?? skillTree?.tier ?? 99;
  const branchDisplay = getUpgradeTreeBranchDisplay(branch);

  return {
    id: upgradeId,
    label: upgrade?.label ?? upgradeId,
    category: upgrade?.category ?? "unknown",
    type,
    branch,
    iconKey: node?.iconKey ?? getDefaultUpgradeNodeIconKey(upgrade, type, branch),
    visualTheme: node?.visualTheme ?? branch,
    tier,
    position,
    layoutGroup: node?.layoutGroup ?? branch,
    layoutRing: node?.layoutRing ?? Math.max(1, tier),
    layoutAngle: node?.layoutAngle ?? branchDisplay.radialAngle ?? 0,
    layoutOrder: node?.layoutOrder ?? position.x ?? tier,
    parentUpgradeIds: [...(node?.parentUpgradeIds ?? fallbackParentUpgradeIds)],
    allowCrossBranchParentIds: [...(node?.allowCrossBranchParentIds ?? [])],
  };
}

function getDefaultUpgradeNodeIconKey(upgrade, type, branch) {
  if (upgrade?.stat) return `stat:${upgrade.stat}`;
  if (type === UPGRADE_NODE_TYPES.SKILL) {
    if (branch === UPGRADE_TREE_BRANCH_IDS.PHYSICAL) return "skill:physical";
    if (branch === UPGRADE_TREE_BRANCH_IDS.TECHNIQUE) return "skill:technique";
    if (branch === UPGRADE_TREE_BRANCH_IDS.MAGIC) return "skill:magic";
    if (branch === UPGRADE_TREE_BRANCH_IDS.SURVIVAL) return "skill:survival";
    return "skill";
  }
  if (type === UPGRADE_NODE_TYPES.TALENT) return "talent";
  return type ?? "stat";
}

function getUpgradeNodeType(upgrade) {
  if (upgrade?.kind === "skillUnlock") return UPGRADE_NODE_TYPES.SKILL;
  if (upgrade?.kind === "talentUnlock") return UPGRADE_NODE_TYPES.TALENT;
  if (upgrade?.category === "stat") return UPGRADE_NODE_TYPES.STAT;
  return upgrade?.category ?? "unknown";
}

function getSkillUnlockUpgradeId(skillId) {
  return Object.entries(UPGRADE_DEFINITIONS)
    .find(([, upgrade]) => upgrade.kind === "skillUnlock" && upgrade.skillId === skillId)?.[0] ?? null;
}

function getUpgradeTreePosition(node) {
  return {
    x: node?.position?.x ?? node?.tier ?? 99,
    y: node?.position?.y ?? 0,
  };
}

function getSkillTreePosition(skill) {
  return {
    x: skill?.tree?.position?.x ?? skill?.tree?.tier ?? 99,
    y: skill?.tree?.position?.y ?? 0,
  };
}

function setUpgradeDetail(detailPanel, text) {
  if (!detailPanel) return;
  renderUpgradeDetailContent(detailPanel, parseUpgradeDetailText(text));
}

function renderUpgradeDetail(detailPanel, upgradeId) {
  if (!detailPanel) return;

  const upgrade = UPGRADE_DEFINITIONS[upgradeId];
  if (!upgrade) {
    setUpgradeDetail(detailPanel, "強化データが見つかりません。");
    return;
  }

  const level = getUpgradeLevel(upgradeId);
  const isMaxed = upgrade.maxLevel ? level >= upgrade.maxLevel : false;
  const detail = getUpgradeDetailData(upgrade, level, isMaxed);
  const purchaseState = getUpgradePurchaseState(upgradeId);

  renderUpgradeDetailContent(detailPanel, detail);

  const actions = document.createElement("div");
  actions.className = "upgrade-detail-actions";

  const purchaseButton = createButton(purchaseState.label, "upgrade-purchase-button", () => purchaseUpgrade(upgradeId));
  purchaseButton.disabled = !purchaseState.canPurchase;
  actions.append(purchaseButton);
  detailPanel.append(actions);
}

function selectUpgrade(upgradeId, detailPanel) {
  state.selectedUpgradeId = upgradeId;
  renderUpgradeDetail(detailPanel, upgradeId);
  updateUpgradeSelectionClasses();
}

function isSecretUpgrade(upgrade) {
  if (!upgrade.requiredAchievementId || !upgrade.hideUntilAvailable) return false;
  return !getAchievementRecord(upgrade.requiredAchievementId).completed;
}

function formatSecretUpgradeHelp(upgrade) {
  const detail = getSecretUpgradeDetailData(upgrade);
  return formatUpgradeDetailDataAsText(detail);
}

function formatUpgradeHelp(upgrade, level, isMaxed) {
  return formatUpgradeDetailDataAsText(getUpgradeDetailData(upgrade, level, isMaxed));
}

function getUpgradeDetailData(upgrade, level, isMaxed, upgradeId = getUpgradeId(upgrade)) {
  if (isSecretUpgrade(upgrade)) return getSecretUpgradeDetailData(upgrade);

  const availability = getUpgradeAvailability(upgrade, upgradeId);
  const meta = [`必要刻銘: ${upgrade.cost}`];

  if (!availability.available) {
    meta.push(`条件: ${availability.reason}`);
  }

  if (upgrade.stat) {
    meta.push(`現在値: +${level * upgrade.amount}`);
  }

  if (upgrade.stat) {
    meta.push(`このマス: ${isMaxed ? "強化済み" : "未解放"}`);
  } else if (upgrade.maxLevel) {
    meta.push(`上限: ${level}/${upgrade.maxLevel}`);
  }

  if (upgrade.kind === "skillUnlock") {
    meta.push(...formatSkillUnlockUpgradeDetails(upgrade.skillId));
  }

  return {
    title: formatUpgradeDetailTitle(upgrade),
    description: formatUpgradeDetailDescription(upgrade),
    flavor: getUpgradeFlavorText(upgrade),
    meta,
  };
}

function getSecretUpgradeDetailData(upgrade) {
  const achievement = ACHIEVEMENTS[upgrade.requiredAchievementId];
  const meta = [
    achievement ? `必要実績: ${achievement.name}` : `必要実績: ${upgrade.requiredAchievementId}`,
  ];

  return {
    title: "？？？",
    description: "この技はまだ未発見です。",
    flavor: achievement?.description ?? "",
    meta,
  };
}

function formatUpgradeDetailDataAsText(detail) {
  return [
    detail.title,
    detail.description,
    detail.flavor,
    ...(detail.meta ?? []),
  ].filter(Boolean).join("\n");
}

function renderUpgradeDetailContent(detailPanel, detail) {
  if (!detailPanel) return;
  detailPanel.innerHTML = "";

  const content = document.createElement("div");
  content.className = "upgrade-detail-text";

  const title = document.createElement("h3");
  title.className = "upgrade-detail-title";
  title.textContent = detail.title;
  content.append(title);

  if (detail.description) {
    const description = document.createElement("p");
    description.className = "upgrade-detail-description";
    description.textContent = detail.description;
    content.append(description);
  }

  if (detail.flavor) {
    const flavor = document.createElement("p");
    flavor.className = "upgrade-detail-flavor";
    flavor.textContent = detail.flavor;
    content.append(flavor);
  }

  if (detail.meta?.length) {
    const meta = document.createElement("dl");
    meta.className = "upgrade-detail-meta";
    detail.meta.forEach((line) => {
      const [label, value] = splitDetailMetaLine(line);
      const term = document.createElement("dt");
      term.textContent = label;
      const data = document.createElement("dd");
      data.textContent = value;
      meta.append(term, data);
    });
    content.append(meta);
  }

  detailPanel.append(content);
}

function parseUpgradeDetailText(text) {
  const lines = String(text ?? "").split("\n").filter(Boolean);
  return {
    title: lines[0] ?? "",
    description: lines.slice(1).join("\n"),
    flavor: "",
    meta: [],
  };
}

function splitDetailMetaLine(line) {
  const index = line.indexOf(":");
  if (index >= 0) {
    return [line.slice(0, index), line.slice(index + 1).trim()];
  }

  const japaneseIndex = line.indexOf("：");
  if (japaneseIndex >= 0) {
    return [line.slice(0, japaneseIndex), line.slice(japaneseIndex + 1).trim()];
  }

  return ["補足", line];
}

function getUpgradeFlavorText(upgrade) {
  if (upgrade.flavorText) return upgrade.flavorText;

  if (upgrade.kind === "skillUnlock") {
    return SKILL_DEFINITIONS[upgrade.skillId]?.flavorText ?? "";
  }

  if (upgrade.kind === "talentUnlock") {
    return TALENT_DEFINITIONS[upgrade.talentId]?.flavorText ?? "";
  }

  return "";
}

function formatUpgradeDetailTitle(upgrade) {
  if (upgrade.kind === "skillUnlock") {
    return SKILL_DEFINITIONS[upgrade.skillId]?.label ?? upgrade.label.replace(/解放$/, "");
  }

  if (upgrade.kind === "talentUnlock") {
    return TALENT_DEFINITIONS[upgrade.talentId]?.label ?? upgrade.label.replace(/解放$/, "");
  }

  return upgrade.label;
}

function formatUpgradeDetailDescription(upgrade) {
  if (upgrade.kind === "skillUnlock") {
    const skill = SKILL_DEFINITIONS[upgrade.skillId];
    return skill?.flavor ?? skill?.description ?? upgrade.description;
  }

  return upgrade.description;
}

function formatSkillUnlockUpgradeDetails(skillId) {
  const skill = SKILL_DEFINITIONS[skillId];
  const action = ACTIONS[skill?.actionId];
  if (!skill || !action) return ["技データが未設定です。"];

  return [
    `分類: ${formatSkillDetailClassification(action)}`,
    `使い道: ${skill.usage ?? "探索中の選択肢を増やす技。"}`,
    `戦闘コスト: ${action.cost}`,
  ];
}

function formatSkillDetailClassification(action) {
  const typeLabel = getActionDetailTypeLabel(action);
  const categoryLabel = getCommandCategoryLabel(action.category);
  return typeLabel === categoryLabel ? typeLabel : `${typeLabel} / ${categoryLabel}`;
}

function getActionDetailTypeLabel(action) {
  if (action.tags?.includes(ACTION_TAGS.SLASHING)) return ACTION_TAG_LABELS[ACTION_TAGS.SLASHING];
  if (action.tags?.includes(ACTION_TAGS.FIRE)) return ACTION_TAG_LABELS[ACTION_TAGS.FIRE];
  if (action.tags?.includes(ACTION_TAGS.MAGIC)) return ACTION_TAG_LABELS[ACTION_TAGS.MAGIC];
  if (action.effect === ACTION_EFFECTS.BLOCK) return ACTION_EFFECT_LABELS[ACTION_EFFECTS.BLOCK];
  if (action.effect === ACTION_EFFECTS.HEAL) return ACTION_EFFECT_LABELS[ACTION_EFFECTS.HEAL];
  if (action.effect === ACTION_EFFECTS.STATUS) return ACTION_EFFECT_LABELS[ACTION_EFFECTS.STATUS];
  if (action.effect === ACTION_EFFECTS.BUFF) return ACTION_EFFECT_LABELS[ACTION_EFFECTS.BUFF];
  if (action.tags?.includes(ACTION_TAGS.PHYSICAL)) return ACTION_TAG_LABELS[ACTION_TAGS.PHYSICAL];
  return ACTION_EFFECT_LABELS[action.effect] ?? action.effect ?? "未分類";
}

function getCommandCategoryLabel(categoryId) {
  return COMMAND_CATEGORIES.find((category) => category.id === categoryId)?.label ?? categoryId;
}

function formatActionEffectDetail(action) {
  if (action.effect === ACTION_EFFECTS.DAMAGE) {
    const statText = action.statDivisor && action.statDivisor !== 1
      ? `${action.stat?.toUpperCase() ?? "補正なし"} ÷ ${action.statDivisor}`
      : action.stat?.toUpperCase() ?? "補正なし";
    const hitText = action.hitCount ? ` / ${formatActionHitCountRule(action)}` : "";
    return `${ACTION_EFFECT_LABELS[action.effect]}（基礎${action.basePower} + ${statText}${hitText}）`;
  }

  if (action.effect === ACTION_EFFECTS.BLOCK || action.effect === ACTION_EFFECTS.HEAL) {
    return `${ACTION_EFFECT_LABELS[action.effect]}（基礎${action.basePower} + ${action.stat?.toUpperCase() ?? "補正なし"} ÷ ${action.statDivisor ?? 1}）`;
  }

  if (action.effect === ACTION_EFFECTS.STATUS) {
    const status = action.statusApplication;
    return `${getStatusLabel(status.type)}付与（確率 ${formatPercent(status.chance)} / ${status.turns}ターン）`;
  }

  if (action.effect === ACTION_EFFECTS.BUFF) {
    return `${ACTION_EFFECT_LABELS[action.effect]}（次の攻撃か魔法 +${action.powerBonus ?? 0}）`;
  }

  return ACTION_EFFECT_LABELS[action.effect] ?? action.effect ?? "未設定";
}

function formatActionHitCountRule(action) {
  const hitCount = action.hitCount;
  if (!hitCount) return "";
  const maxText = hitCount.max ? `、最大${hitCount.max}回` : "";
  return `${hitCount.stat?.toUpperCase() ?? "能力値"} ${hitCount.step ?? 5}ごとに命中回数+1${maxText}`;
}

function formatPercent(value) {
  return `${Math.round((value ?? 0) * 100)}%`;
}

function renderUpgradeButton(upgradeId, container = els.choiceArea, detailPanel = null, options = {}) {
  const upgrade = UPGRADE_DEFINITIONS[upgradeId];
  const level = getUpgradeLevel(upgradeId);
  const isMaxed = upgrade.maxLevel ? level >= upgrade.maxLevel : false;
  const availability = getUpgradeAvailability(upgrade, upgradeId);
  const suffix = upgrade.stat ? ` +${upgrade.amount}` : "";
  const stateLabel = getUpgradeButtonStateLabel(upgrade, availability, isMaxed);
  const access = getUpgradeAccessDisplay(upgradeId, upgrade, level, isMaxed);
  const secret = isSecretUpgrade(upgrade);
  const label = secret ? "？？？" : upgrade.label;
  const button = createButton("", options.treeNode ? "skill-tree-node" : "choice-button", () => {
    if (detailPanel) {
      selectUpgrade(upgradeId, detailPanel);
    } else {
      purchaseUpgrade(upgradeId);
    }
  });
  if (options.treeNode) {
    renderUpgradeTreeNodeContent(button, upgradeId, `${label}${secret ? "" : suffix}`);
  } else {
    button.textContent = `${label}${secret ? "" : suffix}`;
  }
  button.dataset.upgradeId = upgradeId;
  button.dataset.stateLabel = stateLabel;
  button.classList.toggle("maxed", isMaxed);
  button.classList.toggle("available", availability.available && !isMaxed && state.meta.echoes >= upgrade.cost);
  button.classList.toggle("locked", !availability.available);
  button.classList.add(access.className);
  button.classList.toggle("secret", secret);
  button.classList.toggle("selected", state.selectedUpgradeId === upgradeId);
  const helpText = formatUpgradeHelp(upgrade, level, isMaxed);
  button.title = helpText;
  button.addEventListener("mouseenter", () => previewUpgradeDetail(detailPanel, upgradeId));
  button.addEventListener("focus", () => previewUpgradeDetail(detailPanel, upgradeId));
  container.append(button);
}

function renderUpgradeTreeNodeContent(button, upgradeId, label) {
  const node = getUpgradeTreeNode(upgradeId);
  const typeDisplay = getUpgradeNodeTypeDisplay(node.type);
  const visualDisplay = getUpgradeNodeVisualDisplay(node);
  button.dataset.nodeType = typeDisplay.className;
  button.dataset.iconKey = node.iconKey;
  button.dataset.visualTheme = visualDisplay.themeClass;
  button.setAttribute("aria-label", `${typeDisplay.label} / ${visualDisplay.label}: ${label}`);
  button.dataset.nodeLabel = label;

  const badge = document.createElement("span");
  badge.className = `skill-tree-node-type node-type-${typeDisplay.className} node-icon-${visualDisplay.className} node-theme-${visualDisplay.themeClass}`;
  badge.textContent = visualDisplay.icon;
  badge.title = `${typeDisplay.label} / ${visualDisplay.label}: ${label}`;

  button.append(badge);
}

function getUpgradeNodeVisualDisplay(node) {
  const iconDisplay =
    UPGRADE_NODE_ICON_DEFINITIONS[node.iconKey] ??
    UPGRADE_NODE_ICON_DEFINITIONS[node.type] ??
    UPGRADE_NODE_ICON_DEFINITIONS.stat;
  const theme = getUpgradeTreeBranchDisplay(node.visualTheme);
  return {
    ...iconDisplay,
    themeClass: node.visualTheme ?? UPGRADE_TREE_BRANCH_IDS.OTHER,
    themeLabel: theme.label,
  };
}

function getUpgradeNodeTypeDisplay(type) {
  const displays = {
    [UPGRADE_NODE_TYPES.STAT]: { className: "stat", icon: "能", label: "ステータス強化" },
    [UPGRADE_NODE_TYPES.SKILL]: { className: "skill", icon: "技", label: "技解放" },
    [UPGRADE_NODE_TYPES.TALENT]: { className: "talent", icon: "天", label: "天賦解放" },
  };
  return displays[type] ?? { className: "other", icon: "?", label: "強化" };
}

function previewUpgradeDetail(detailPanel, upgradeId) {
  if (state.selectedUpgradeId && state.selectedUpgradeId !== upgradeId) return;

  if (state.selectedUpgradeId === upgradeId) {
    renderUpgradeDetail(detailPanel, upgradeId);
    return;
  }

  const upgrade = UPGRADE_DEFINITIONS[upgradeId];
  if (!upgrade) return;

  const level = getUpgradeLevel(upgradeId);
  const isMaxed = upgrade.maxLevel ? level >= upgrade.maxLevel : false;
  const detail = getUpgradeDetailData(upgrade, level, isMaxed);
  renderUpgradeDetailContent(detailPanel, detail);
}

function updateUpgradeSelectionClasses() {
  document.querySelectorAll("[data-upgrade-id]").forEach((element) => {
    element.classList.toggle("selected", element.dataset.upgradeId === state.selectedUpgradeId);
  });
}

function getUpgradeButtonStateLabel(upgrade, availability, isMaxed) {
  if (isMaxed) return "取得済み";
  if (!availability.available) return "未許可";
  const upgradeId = getUpgradeId(upgrade);
  const level = upgradeId ? getUpgradeLevel(upgradeId) : 0;
  if (level > 0) return "追加可";
  if (state.meta.echoes < upgrade.cost) return "刻銘不足";
  return "購入可";
}

function getUpgradeAccessDisplay(upgradeId, upgrade = UPGRADE_DEFINITIONS[upgradeId], level = getUpgradeLevel(upgradeId), isMaxed = null) {
  if (!upgrade) {
    return {
      className: "access-no-access",
      label: "購入不可",
      summary: "購入不可",
      detail: "強化データが見つかりません。",
    };
  }

  const maxed = isMaxed ?? (upgrade.maxLevel ? level >= upgrade.maxLevel : false);
  const availability = getUpgradeAvailability(upgrade, upgradeId);

  if (maxed) {
    return {
      className: "access-purchased",
      label: "取得済み",
      summary: "取得済み",
      detail: "取得済み。効果は有効です。",
    };
  }

  if (!availability.available) {
    const reason = availability.reason || "条件未達成";
    return {
      className: "access-no-access",
      label: "未許可",
      summary: reason,
      detail: `条件未達成: ${reason}`,
    };
  }

  if (state.meta.echoes < upgrade.cost) {
    return {
      className: "access-no-echoes",
      label: "刻銘不足",
      summary: `刻銘 ${upgrade.cost}`,
      detail: `購入権あり・未購入。必要刻銘: ${upgrade.cost}`,
    };
  }

  const alreadyStarted = level > 0;
  return {
    className: "access-ready",
    label: alreadyStarted ? "追加可" : "購入可",
    summary: `刻銘 ${upgrade.cost}`,
    detail: alreadyStarted
      ? `購入権あり。必要刻銘: ${upgrade.cost}。追加強化できます。`
      : `購入権あり・未購入。必要刻銘: ${upgrade.cost}`,
  };
}

function getUpgradeId(targetUpgrade) {
  return Object.entries(UPGRADE_DEFINITIONS).find(([, upgrade]) => upgrade === targetUpgrade)?.[0] ?? null;
}

function getUpgradePurchaseState(upgradeId) {
  const upgrade = UPGRADE_DEFINITIONS[upgradeId];
  if (!upgrade) return { canPurchase: false, label: "購入不可" };

  const availability = getUpgradeAvailability(upgrade, upgradeId);
  const isMaxed = upgrade.maxLevel ? getUpgradeLevel(upgradeId) >= upgrade.maxLevel : false;

  if (isMaxed) return { canPurchase: false, label: "取得済み" };
  if (!availability.available) return { canPurchase: false, label: "購入権なし" };
  if (state.meta.echoes < upgrade.cost) return { canPurchase: false, label: `刻銘不足（必要 ${upgrade.cost}）` };

  return { canPurchase: true, label: `購入する（刻銘 ${upgrade.cost}）` };
}

function renderAchievementsMenu() {
  state.mode = "achievements";
  state.enemy = null;
  setBackdrop("chapel");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = "ACHIEVEMENTS";
  els.speakerName.textContent = "実績";
  els.storyText.textContent = [
    `刻銘: ${state.meta.echoes}`,
    "達成した実績は報酬を自動で受け取ります。",
    "下の一覧で達成済み/未達成を確認できます。",
  ].join("\n");
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  Object.values(ACHIEVEMENTS).forEach(renderAchievementEntry);
  els.choiceArea.append(
    createMenuActionRow([
      { label: "メインメニューへ戻る", onClick: renderMainMenu },
    ])
  );
  renderShared();
}

function renderAchievementEntry(achievement) {
  const button = createButton(formatAchievementButtonLabel(achievement), "choice-button", () => {
    els.storyText.textContent = formatAchievementLine(achievement);
  });
  button.title = formatAchievementLine(achievement);
  els.choiceArea.append(button);
}

function formatAchievementButtonLabel(achievement) {
  const record = getAchievementRecord(achievement.id);
  const stateLabel = record.completed ? "達成済み" : "未達成";
  return `${achievement.name}（${stateLabel}）`;
}

function formatAchievementLine(achievement) {
  const record = getAchievementRecord(achievement.id);
  const stateLabel = record.completed ? "達成済み" : "未達成";
  return [
    `${achievement.name}（${stateLabel}）`,
    `条件: ${achievement.description}`,
    ...formatAchievementRewardSections(achievement),
  ].join("\n");
}

function openConfigMenu() {
  state.configReturnHandler = createConfigReturnHandler();
  state.resetConfirmArmed = false;
  renderConfigMenu();
}

function createConfigReturnHandler() {
  const mode = state.mode;
  const sceneId = state.sceneId;
  const activeUpgradeCategory = state.activeUpgradeCategory;
  const selectedTalents = [...state.selectedTalents];
  const activeTalentChoiceCategory = state.activeTalentChoiceCategory;
  const talentChoicePage = state.talentChoicePage;

  return () => {
    state.resetConfirmArmed = false;
    state.activeUpgradeCategory = activeUpgradeCategory;
    state.selectedTalents = selectedTalents;
    state.activeTalentChoiceCategory = activeTalentChoiceCategory;
    state.talentChoicePage = talentChoicePage;

    if (mode === "menu") return renderMainMenu();
    if (mode === "characterSetup") return renderCharacterSetup({ resetSelection: false });
    if (mode === "talentChoice") return renderTalentChoiceScreen();
    if (mode === "upgrade") return renderUpgradeMenu();
    if (mode === "achievements") return renderAchievementsMenu();
    if (mode === "scene" && sceneId) return renderScene(sceneId);
    if (mode === "battle") return restoreBattleScreen();
    return renderMainMenu();
  };
}

function restoreBattleScreen() {
  if (!state.enemy) {
    renderMainMenu();
    return;
  }

  state.mode = "battle";
  setBackdrop(state.enemy.backdrop);
  els.enemyArt.src = getEnemyArtFile(state.enemy);
  els.enemyArt.alt = state.enemy.name;
  els.floatingNotice.textContent = state.enemy.battleIntro ?? "敵が立ちはだかる。戦闘です。";
  els.speakerName.textContent = "戦闘";
  els.choiceArea.innerHTML = "";

  if (state.pendingCombatText) {
    renderCombatTextStep();
    return;
  }

  renderCommands();
  renderBattleCommandText();
  renderShared();
}

function returnFromConfig() {
  const handler = state.configReturnHandler;
  state.configReturnHandler = null;
  if (handler) {
    handler();
    return;
  }

  renderMainMenu();
}

function renderConfigMenu(message = "") {
  state.mode = "config";
  state.openItemMenuIndex = null;

  setBackdrop("chapel");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = "CONFIG";
  els.speakerName.textContent = "設定";
  els.storyText.textContent =
    [
      "設定項目を選んでください。",
      "音量、テキスト送り、表示設定などは後でここに追加する予定です。",
      message,
    ]
      .filter(Boolean)
      .join("\n");
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  els.choiceArea.append(
    createMenuActionRow([
      { label: "基本設定", onClick: renderBasicSettingsPlaceholder },
      { label: formatTalentUiTestToggleLabel(), onClick: toggleTalentChoiceUiTestData },
      { label: formatDebugWeakEnemiesToggleLabel(), onClick: toggleDebugWeakEnemies },
      { label: "デバッグ: 刻銘 +1", onClick: grantDebugEcho },
      { label: "デバッグ: 1-15確認", onClick: renderCaveRouteDebugMenu },
      { label: "初期化", onClick: armMetaReset },
    ], "menu-screen-actions config-actions")
  );

  if (state.resetConfirmArmed) {
    els.choiceArea.append(
      createMenuActionRow([
        { label: "本当に初期化する", onClick: confirmMetaReset, className: "choice-button danger" },
        { label: "初期化をやめる", onClick: cancelMetaReset },
      ], "menu-screen-actions config-danger-actions")
    );
  }

  els.choiceArea.append(
    createMenuActionRow([
      { label: "戻る", onClick: returnFromConfig },
      { label: "終了してスタートに戻る", onClick: renderMainMenu },
    ])
  );

  renderShared();
}

function renderCaveRouteDebugMenu(message = "") {
  state.mode = "config";
  state.resetConfirmArmed = false;
  state.openItemMenuIndex = null;

  setBackdrop("chapel");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = "DEBUG";
  els.speakerName.textContent = "1-15進行確認";
  els.storyText.textContent = [
    "確認したい地点を選ぶと、新しいランを作成してその地点から開始します。",
    "通し確認用の開発メニューです。通常のゲーム開始やセーブデータには影響しません。",
    message,
  ]
    .filter(Boolean)
    .join("\n");
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";

  for (let index = 0; index < DEBUG_CAVE_ROUTE_ENTRIES.length; index += 5) {
    const actions = DEBUG_CAVE_ROUTE_ENTRIES.slice(index, index + 5).map((entry) => ({
      label: `${entry.area}. ${entry.label}`,
      onClick: () => beginDebugCaveRoute(entry),
    }));
    els.choiceArea.append(createMenuActionRow(actions, "menu-screen-actions config-actions"));
  }

  els.choiceArea.append(
    createMenuActionRow([
      { label: "CONFIGへ戻る", onClick: () => renderConfigMenu() },
      { label: "メインメニューへ戻る", onClick: renderMainMenu },
    ])
  );

  renderShared();
}

function beginDebugCaveRoute(entry) {
  beginRun({
    startDestination: entry.destination,
    debugStartArea: entry.area,
    debugStartLabel: `${entry.area}. ${entry.label}`,
  });
}

function renderBasicSettingsPlaceholder() {
  renderConfigMenu("基本設定は今後、音量、テキスト送り、表示設定を追加する場所です。");
}

function formatTalentUiTestToggleLabel() {
  return state.talentChoiceUiTestDataEnabled ? "表示確認用ダミー天賦: ON" : "表示確認用ダミー天賦: OFF";
}

function toggleTalentChoiceUiTestData() {
  state.talentChoiceUiTestDataEnabled = !state.talentChoiceUiTestDataEnabled;
  state.selectedTalents = state.selectedTalents.filter(isTalentChoiceSelectable);
  const status = state.talentChoiceUiTestDataEnabled ? "ON" : "OFF";
  renderConfigMenu(`表示確認用ダミー天賦を${status}にしました。これはUI確認用の一時設定で、セーブデータには保存されません。`);
}

function formatDebugWeakEnemiesToggleLabel() {
  return state.debugWeakEnemies ? "\u5f31\u3044\u6575\u30c6\u30b9\u30c8: ON" : "\u5f31\u3044\u6575\u30c6\u30b9\u30c8: OFF";
}

function toggleDebugWeakEnemies() {
  state.debugWeakEnemies = !state.debugWeakEnemies;
  const status = state.debugWeakEnemies ? "ON" : "OFF";
  renderConfigMenu(`\u5f31\u3044\u6575\u30c6\u30b9\u30c8\u3092${status}\u306b\u3057\u307e\u3057\u305f\u3002\u6b21\u306e\u6226\u95d8\u304b\u3089\u6575HP\u304c\u4f4e\u304f\u306a\u308a\u307e\u3059\u3002\u3053\u308c\u306f\u30c7\u30d0\u30c3\u30b0\u7528\u306e\u4e00\u6642\u8a2d\u5b9a\u3067\u3059\u3002`);
}

function grantDebugEcho() {
  state.meta.echoes += 1;
  saveMetaProgress();
  renderConfigMenu(`デバッグ用に刻銘を1獲得しました。現在の刻銘: ${state.meta.echoes}`);
}

function armMetaReset() {
  state.resetConfirmArmed = true;
  renderConfigMenu("データ初期化を選ぶと、刻銘・強化・解放済み技・天賦・実績が消えます。続ける場合は「本当に初期化する」を押してください。");
}

function cancelMetaReset() {
  state.resetConfirmArmed = false;
  renderConfigMenu("データ初期化を取り消しました。");
}

function confirmMetaReset() {
  try {
    localStorage.removeItem(META_SAVE_KEY);
  } catch {
    pushLog("メタ進行の初期化に失敗した。");
  }

  state.meta = loadMetaProgress();
  state.resetConfirmArmed = false;
  state.log = ["メタ進行を初期化した。"];
  renderConfigMenu("メタ進行を初期化しました。");
}

function renderScene(sceneId, notice = "") {
  const scene = SCENES.find((item) => item.id === sceneId);
  state.mode = "scene";
  state.sceneId = sceneId;
  state.enemy = null;
  state.queue = [];
  state.activeCommandCategory = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  state.enemySlots = [];
  state.pendingExploration = null;
  state.pendingCombatText = null;
  state.openItemMenuIndex = null;

  setBackdrop(scene.backdrop);
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = notice;
  els.speakerName.textContent = scene.speaker;
  els.storyText.textContent = scene.text;
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";

  scene.choices.forEach((choice) => {
    const button = createButton(choice.label, "choice-button", () => {
      beginExplorationChoice(scene, choice);
    });
    els.choiceArea.append(button);
  });

  renderShared();
}

function getItemCount(itemId) {
  return state.player.items[itemId] ?? 0;
}

function getTotalItemCount() {
  return Object.values(state.player.items).reduce((total, count) => total + count, 0);
}

function getFreeItemSlots() {
  return Math.max(0, getItemSlotLimit() - getTotalItemCount());
}

function getInventorySlots() {
  const slots = [];

  ITEM_DISPLAY_ORDER.forEach((itemId) => {
    const count = getItemCount(itemId);
    for (let index = 0; index < count; index += 1) {
      slots.push(itemId);
    }
  });

  while (slots.length < getItemSlotLimit()) {
    slots.push(null);
  }

  return slots.slice(0, getItemSlotLimit());
}

function addItem(itemId, amount) {
  const item = ITEMS[itemId];
  const accepted = Math.min(amount, getFreeItemSlots());
  const before = getItemCount(itemId);
  state.player.items[itemId] = before + accepted;

  if (accepted > 0) {
    pushLog(`${item.name} +${accepted}。`);
  }

  if (accepted < amount) {
    pushLog(`アイテム欄は最大${getItemSlotLimit()}枠まで。${accepted > 0 ? `${accepted}個だけ` : "これ以上"}持てない。`);
    return;
  }
}

function spendItem(itemId) {
  if (getItemCount(itemId) <= 0) return false;
  state.player.items[itemId] -= 1;
  return true;
}

function discardItem(itemId) {
  if (state.pendingCombatText) return;
  const item = ITEMS[itemId];
  if (!spendItem(itemId)) return;

  state.openItemMenuIndex = null;
  pushLog(`${item.name}を破棄した。所持 ${getTotalItemCount()}/${getItemSlotLimit()}枠。`);
  renderShared();
}

function openItemMenu(index) {
  if (state.pendingCombatText) return;
  state.openItemMenuIndex = state.openItemMenuIndex === index ? null : index;
  renderShared();
}

function closeItemMenu() {
  if (state.openItemMenuIndex === null) return;
  state.openItemMenuIndex = null;
  renderShared();
}

function beginExplorationChoice(scene, choice) {
  if (choice.requiredItemId && getItemCount(choice.requiredItemId) < (choice.requiredItemAmount ?? 1)) {
    renderNoCheckExplorationOutcome(scene, {
      ...choice,
      result: choice.missingResult ?? `${ITEMS[choice.requiredItemId]?.name ?? choice.requiredItemId}が足りない。`,
      rewards: choice.missingRewards ?? [],
      rewardNote: choice.missingRewardNote ?? "",
      next: choice.nextOnMissingItem ?? choice.next,
    });
    return;
  }

  const check = getExplorationCheck(scene.id, choice.label);

  if (!check) {
    renderNoCheckExplorationOutcome(scene, choice);
    return;
  }

  state.pendingExploration = {
    sceneId: scene.id,
    choice,
    check,
    phase: "roll",
  };
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  els.storyText.textContent = `${choice.label}\nROLLで探索判定を行います。`;
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  pushLog(`探索選択: ${choice.label}。ROLL待ち。`);
  renderShared();
}

function renderNoCheckExplorationOutcome(scene, choice) {
  state.pendingExploration = {
    sceneId: scene.id,
    choice,
    check: null,
    phase: "confirmNoCheck",
  };
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  els.storyText.textContent = [
    choice.result,
    "",
    `獲得予定: ${getChoiceRewardSummary(choice)}`,
    `現在の空きアイテム枠: ${getFreeItemSlots()}/${getItemSlotLimit()}`,
  ].join("\n");
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  els.choiceArea.append(createButton("先へ進む...", "choice-button", confirmNoCheckExplorationOutcome));
  pushLog(`探索選択: ${choice.label}。`);
  renderShared();
}

function rollExplorationDice() {
  if (!state.pendingExploration || state.rolled) return;

  const roll = randomInt(1, 100);
  state.rolled = true;
  state.die = roll;
  state.diceRemaining = 0;

  const outcome = getExplorationCheckOutcome(state.pendingExploration.check, roll);
  state.pendingExploration.outcome = outcome;
  state.pendingExploration.phase = "check";
  pushLog(outcome.checkLine);
  pushLog(outcome.resultText);
  renderExplorationCheckLine();
}

function resolveExplorationChoice(choice, checkSuccess, pendingEquipmentRewardSetIds = []) {
  const equipmentRewardSetIds = [
    ...pendingEquipmentRewardSetIds,
    ...applyChoiceRewards(choice),
  ];
  state.stats.choices += 1;
  addRunProgress(1);
  pushLog(choice.result);
  const next = getChoiceDestination(choice, checkSuccess);
  if (equipmentRewardSetIds.length > 0) {
    renderEquipmentRewardSequence(equipmentRewardSetIds, () => goToDestination(next));
    return;
  }

  if (choice.skillLearn) {
    renderExplorationSkillLearn(next);
    return;
  }

  goToDestination(next);
}

function applyChoiceRewards(choice) {
  return applyRewards(choice.rewards);
}

function applyRewards(rewards = []) {
  const equipmentRewardSetIds = [];

  rewards.forEach((reward) => {
    if (reward.type === "equipmentSet") {
      equipmentRewardSetIds.push(reward.setId);
      return;
    }

    applyReward(reward);
  });

  return equipmentRewardSetIds;
}

function applyReward(reward) {
  if (reward.type === "itemSpend") {
    const amount = reward.amount ?? 1;
    let spent = 0;
    for (let index = 0; index < amount; index += 1) {
      if (spendItem(reward.itemId)) spent += 1;
    }
    const item = ITEMS[reward.itemId];
    pushLog(`${item?.name ?? reward.itemId} -${spent}。`);
    return;
  }

  if (reward.type === "item") {
    addItem(reward.itemId, reward.amount);
    return;
  }

  if (reward.type === "stat") {
    state.player[reward.stat] += reward.amount;
    pushLog(`${reward.stat.toUpperCase()} +${reward.amount}。`);
    return;
  }

  if (reward.type === "hpDamage") {
    damagePlayer(reward.amount);
    pushLog(`HP -${reward.amount}。`);
    return;
  }

  if (reward.type === "hpHeal") {
    healPlayer(reward.amount);
    pushLog(`HP +${reward.amount}。`);
    return;
  }

  if (reward.type === "curse") {
    if (reward.amount >= 0) {
      addCurse(reward.amount);
    } else {
      reduceCurse(Math.abs(reward.amount));
    }
    return;
  }

  if (reward.type === "battleEffect") {
    addPendingBattleEffect({ ...reward.effect });
  }
}

function getChoiceRewardSummary(choice) {
  const summaries = choice.rewards?.map(getRewardSummary).filter(Boolean) ?? [];
  if (choice.rewardNote) summaries.push(choice.rewardNote);
  return summaries.length > 0 ? summaries.join(" / ") : "報酬なし";
}

function getRewardSummary(reward) {
  if (reward.type === "itemSpend") return `消費: ${ITEMS[reward.itemId]?.name ?? reward.itemId} -${reward.amount ?? 1}`;
  if (reward.type === "item") return `入手: ${ITEMS[reward.itemId].name} +${reward.amount}`;
  if (reward.type === "stat") return `成長: ${reward.stat.toUpperCase()} +${reward.amount}`;
  if (reward.type === "hpDamage") return `代償: HP -${reward.amount}`;
  if (reward.type === "hpHeal") return `回復: HP +${reward.amount}`;
  if (reward.type === "curse") return `呪い ${reward.amount >= 0 ? "+" : ""}${reward.amount}`;
  if (reward.type === "equipmentSet") return `装備候補: ${EQUIPMENT_REWARD_SETS[reward.setId]?.title ?? reward.setId}`;
  if (reward.type === "battleEffect") return reward.effect?.text ?? "戦闘影響あり";
  return "";
}

function getExplorationCheckOutcome(check, roll) {
  const statValue = getPlayerStat(check.stat);
  const equipmentBonus = getEquipmentExplorationCheckBonus(check.stat);
  const talentBonus = getTalentExplorationCheckBonus(check.stat);
  const effectiveValue = statValue + equipmentBonus + talentBonus;
  const successRate = getExplorationSuccessRate(effectiveValue, check.target);
  const autoSuccess = successRate >= 100;
  const success = autoSuccess || roll <= successRate;
  const bonusText = [
    equipmentBonus ? `装備 +${equipmentBonus}` : "",
    talentBonus ? `天賦 +${talentBonus}` : "",
  ].filter(Boolean).join(" / ");
  const checkLine = `探索判定 ${check.stat.toUpperCase()}: 値 ${effectiveValue} / 目標 ${check.target} / 成功率 ${successRate}%${autoSuccess ? "（自動成功）" : ` / 出目 ${roll}`}`;

  pushDetailLog("exploration", checkLine, {
    stat: check.stat,
    roll,
    statValue,
    equipmentBonus,
    talentBonus,
    effectiveValue,
    target: check.target,
    successRate,
    autoSuccess,
    success,
  });

  return {
    success,
    check,
    checkLine: bonusText ? `${checkLine}（${bonusText}）` : checkLine,
    resultText: success ? check.successText : check.failText,
  };
}

function getExplorationSuccessRate(effectiveValue, target) {
  if (target <= 0) return 100;
  return Math.max(0, Math.min(100, Math.floor((effectiveValue / (target * 2)) * 100)));
}

function renderExplorationOutcome() {
  const { choice, outcome } = state.pendingExploration;
  state.pendingExploration.phase = "confirm";
  renderExplorationOutcomeText([
    ...formatExplorationOutcomeLines(outcome).map((text) => ({ text })),
    { text: choice.result },
    { spacer: true },
    ...getExplorationChangeSegments(choice, outcome),
    { spacer: true },
    { text: `プロト版ログ: ${getChoiceRewardSummary(choice)}`, className: "story-line-prototype" },
    { text: `現在の空きアイテム枠: ${getFreeItemSlots()}/${getItemSlotLimit()}`, className: "story-line-prototype" },
  ]);
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  els.choiceArea.append(createButton("先へ進む...", "choice-button", confirmExplorationOutcome));
  renderShared();
}

function renderExplorationOutcomeText(segments) {
  els.storyText.textContent = "";
  segments.forEach((segment) => {
    if (segment.spacer) {
      els.storyText.append(document.createElement("br"));
      return;
    }

    const line = document.createElement("span");
    line.className = `story-line ${segment.className ?? ""}`.trim();
    line.textContent = segment.text;
    els.storyText.append(line);
  });
}

function formatExplorationOutcomeLines(outcome) {
  const firstSentenceEnd = outcome.resultText.indexOf("。");
  if (firstSentenceEnd < 0) {
    return [outcome.checkLine, outcome.resultText];
  }

  const resultHeading = outcome.resultText.slice(0, firstSentenceEnd + 1);
  const resultBody = outcome.resultText.slice(firstSentenceEnd + 1).trim();
  return [
    outcome.checkLine,
    resultHeading,
    ...(resultBody ? [resultBody] : []),
  ];
}

function getExplorationChangeSegments(choice, outcome) {
  const groups = getExplorationActualRewardGroups(choice, outcome);
  const segments = [];
  if (groups.gain.length) {
    segments.push({ text: `獲得: ${groups.gain.join(" / ")}`, className: "story-line-change story-line-change-gain" });
  }
  if (groups.cost.length) {
    segments.push({ text: `代償: ${groups.cost.join(" / ")}`, className: "story-line-change story-line-change-cost" });
  }
  if (groups.effect.length) {
    segments.push({ text: `影響: ${groups.effect.join(" / ")}`, className: "story-line-change story-line-change-effect" });
  }
  return segments.length ? segments : [{ text: "変化: なし", className: "story-line-change" }];
}

function getExplorationActualRewardGroups(choice, outcome) {
  const outcomeEffects = outcome.success ? outcome.check.successEffects : outcome.check.failEffects;
  const rewards = [...(outcomeEffects ?? []), ...(choice.rewards ?? [])];
  const preview = createInventoryRewardPreview();
  return rewards.reduce(
    (groups, reward) => {
      const item = getRewardChangeItem(reward, preview);
      if (item) groups[item.group].push(item.text);
      return groups;
    },
    { gain: [], cost: [], effect: [] }
  );
}

function createInventoryRewardPreview() {
  return {
    counts: { ...state.player.items },
    freeSlots: getFreeItemSlots(),
  };
}

function previewSpendItem(preview, itemId, amount) {
  const current = preview.counts[itemId] ?? 0;
  const spent = Math.min(current, amount);
  preview.counts[itemId] = current - spent;
  preview.freeSlots += spent;
  return spent;
}

function previewAddItem(preview, itemId, amount) {
  const accepted = Math.min(amount, preview.freeSlots);
  preview.counts[itemId] = (preview.counts[itemId] ?? 0) + accepted;
  preview.freeSlots -= accepted;
  return accepted;
}

function getRewardChangeItem(reward, preview = null) {
  if (reward.type === "itemSpend") {
    const amount = reward.amount ?? 1;
    const spent = preview ? previewSpendItem(preview, reward.itemId, amount) : amount;
    return { group: "cost", text: `${ITEMS[reward.itemId]?.name ?? reward.itemId} -${spent}` };
  }

  if (reward.type === "item") {
    const amount = reward.amount ?? 1;
    const itemName = ITEMS[reward.itemId].name;
    if (!preview) return { group: "gain", text: `${itemName} +${amount}` };

    const accepted = previewAddItem(preview, reward.itemId, amount);
    if (accepted === amount) return { group: "gain", text: `${itemName} +${amount}` };
    if (accepted > 0) return { group: "gain", text: `${itemName} +${accepted}（${amount - accepted}個は枠不足）` };
    return { group: "effect", text: `${itemName} 入手不可（枠不足）` };
  }

  if (reward.type === "stat") return { group: "gain", text: `${reward.stat.toUpperCase()} +${reward.amount}` };
  if (reward.type === "hpHeal") return { group: "gain", text: `HP +${reward.amount}` };
  if (reward.type === "equipmentSet") {
    return { group: "gain", text: `装備候補: ${EQUIPMENT_REWARD_SETS[reward.setId]?.title ?? reward.setId}` };
  }
  if (reward.type === "hpDamage") return { group: "cost", text: `HP -${reward.amount}` };
  if (reward.type === "curse") {
    const group = reward.amount >= 0 ? "cost" : "gain";
    return { group, text: `呪い ${reward.amount >= 0 ? "+" : ""}${reward.amount}` };
  }
  if (reward.type === "battleEffect") return { group: "effect", text: reward.effect?.text ?? "戦闘影響あり" };
  return null;
}

function renderExplorationCheckLine() {
  const { outcome } = state.pendingExploration;
  els.storyText.textContent = outcome.checkLine;
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  renderShared();
}

function advanceExplorationText() {
  if (state.pendingExploration?.phase !== "check") return;
  renderExplorationOutcome();
}

function confirmExplorationOutcome() {
  if (!state.pendingExploration?.outcome) return;

  const { choice, outcome } = state.pendingExploration;
  const equipmentRewardSetIds = applyExplorationCheckEffects(outcome);

  state.pendingExploration = null;
  resolveExplorationChoice(choice, outcome.success, equipmentRewardSetIds);
}

function confirmNoCheckExplorationOutcome() {
  if (state.pendingExploration?.phase !== "confirmNoCheck") return;

  const { choice } = state.pendingExploration;
  state.pendingExploration = null;
  resolveExplorationChoice(choice, null);
}

function applyExplorationCheckEffects(outcome) {
  const effects = outcome.success ? outcome.check.successEffects : outcome.check.failEffects;
  return applyRewards(effects);
}

function getChoiceDestination(choice, checkSuccess) {
  if (checkSuccess === true && choice.nextOnCheckSuccess) {
    return choice.nextOnCheckSuccess;
  }

  if (checkSuccess === false && choice.nextOnCheckFail) {
    return choice.nextOnCheckFail;
  }

  return choice.next;
}

function goToDestination(next) {
  if (next === "battleHungryPilgrim") startBattle("hungryPilgrim", "caveNameScrapedStone");
  if (next === "battleBlackDog") startBattle("blackDog", "caveBeastWater");
  if (next === "battleForgottenWords") startBattle("forgottenWords", "caveHungryAltar");
  if (next === "battleSkinEcho") startBattle("skinEcho", "caveStitchedDie");
  if (next === "battleNameCollector") startBattle("nameCollector", "caveVolgGate");
  if (next === "battleWombBeast") startBattle("wombBeast", "ending");
  if (next === "battleKnight") startBattle("knight", "chapel");
  if (next === "battleCommander") startBattle("commander", "ending");
  if (next === "chapel") renderScene("chapel", "BATTLE AVOIDED");
  if (SCENES.some((scene) => scene.id === next) && next !== "chapel") renderScene(next);
}

function getExplorationCheck(sceneId, choiceLabel) {
  const checks = {
    caveMouth: [
      {
        match: "壁の文字",
        stat: "pow",
        target: 4,
        successText: "判定成功。文字の意味ではなく、刻んだ者の震えを受け止めた。",
        failText: "判定失敗。文字は読めない。だが、読めなかった形だけが頭の奥に残る。",
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveSootPilgrimRoad: [
      {
        match: "足跡",
        stat: "dex",
        target: 4,
        successText: "判定成功。途切れた足跡の向きから、襲撃の間合いを先に測った。",
        failText: "判定失敗。灰に隠れた骨片が足を裂いた。",
        successEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "hungryPilgrim",
              hpDamage: 2,
              text: "足跡から巡礼者の動きを読み、先手を取った。飢えた巡礼者 HP -2。",
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "灰",
        stat: "pow",
        target: 5,
        successText: "判定成功。灰に残った祈りを払い、心を保ったまま立ち上がった。",
        failText: "判定失敗。灰の下から、名前のない祈りがまとわりつく。",
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "布切れ",
        stat: "dex",
        target: 4,
        successText: "判定成功。骨片を避け、供物と一緒に割れていない薬瓶も拾い上げた。",
        failText: "判定失敗。骨片の鋭い欠けで手を切る。それでも供物は拾えた。",
        successEffects: [
          { type: "item", itemId: "oldOffering", amount: 1 },
          { type: "item", itemId: "potion", amount: 1 },
        ],
        failEffects: [
          { type: "item", itemId: "oldOffering", amount: 1 },
          { type: "hpDamage", amount: 1 },
        ],
      },
    ],
    caveNameScrapedStone: [
      {
        match: "黒い血",
        stat: "pow",
        target: 5,
        successText: "判定成功。黒い血に残った名残を振り払い、呼吸を整えた。",
        failText: "判定失敗。血の冷たさが腕から胸へ這い上がる。",
        successEffects: [{ type: "stat", stat: "con", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "削られた名",
        stat: "pow",
        target: 5,
        successText: "判定成功。削られた名の空白を見ても、自分の名までは手放さなかった。",
        failText: "判定失敗。読めない名を読もうとして、思考が灰色に濁る。",
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "石碑",
        stat: "str",
        target: 7,
        successText: "判定成功。石碑のひとつを砕き、名を縛る力にひびを入れた。",
        failText: "判定失敗。石碑は割れず、腕に深い痛みだけが残った。",
        successEffects: [
          { type: "stat", stat: "str", amount: 1 },
          { type: "curse", amount: -1 },
        ],
        failEffects: [{ type: "hpDamage", amount: 3 }],
      },
    ],
    caveBoneDie: [
      {
        match: "骰子を振る",
        stat: "luck",
        target: 5,
        successText: "判定成功。骨の骰子は自然に転がり、あなたの名をまだ縛らなかった。",
        failText: "判定失敗。六の目が上を向いたまま止まる。",
        successEffects: [{ type: "stat", stat: "luck", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "六の目",
        stat: "pow",
        target: 6,
        successText: "判定成功。六の目を見ても、禁じられた結果へ手を伸ばさずに済んだ。",
        failText: "判定失敗。えぐられた目を見つめすぎ、吐き気がこみ上げる。",
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveSleepingBlackDog: [
      {
        match: "脇",
        stat: "dex",
        target: 7,
        successText: "判定成功。黒犬は眠ったまま、こちらの気配を見逃した。",
        failText: "判定失敗。爪先が骨片を踏み、乾いた音が鳴った。",
        successEffects: [{ type: "stat", stat: "dex", amount: 1 }],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "武器",
        stat: "str",
        target: 6,
        successText: "判定成功。先に踏み込み、黒犬の間合いを崩した。",
        failText: "判定失敗。黒犬の唸りに足が一瞬止まった。",
        successEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "blackDog",
              hpDamage: 2,
              text: "先制の一撃で眠る黒犬の体勢を崩した。眠る黒犬 HP -2。",
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
    ],
    caveBeastWater: [
      {
        match: "黒い水",
        stat: "con",
        target: 6,
        successText: "判定成功。獣の熱を飲み込み、身体が少しだけ強張った。",
        failText: "判定失敗。水の冷たさが腹の底で呪いに変わる。",
        successEffects: [{ type: "stat", stat: "con", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "水面",
        stat: "pow",
        target: 7,
        successText: "判定成功。水面の獣から目を逸らさず、奥の気配を読んだ。",
        failText: "判定失敗。映った獣の顔が、しばらく頭から離れない。",
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "水の中",
        stat: "luck",
        target: 8,
        successText: "判定成功。水底から、まだ使えそうな装具を引き上げた。",
        failText: "判定失敗。水底の石で指を切った。",
        successEffects: [{ type: "equipmentSet", setId: "chapelRelics" }],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
    ],
    caveHungryAltar: [
      {
        match: "灰を食べる",
        stat: "con",
        target: 8,
        successText: "判定成功。灰の飢えを飲み下し、身体の芯が熱を持った。",
        failText: "判定失敗。胃の底で、別の腹が鳴った。",
        successEffects: [{ type: "stat", stat: "str", amount: 1 }],
        failEffects: [{ type: "hpDamage", amount: 2 }],
      },
      {
        match: "祭壇の奥",
        stat: "int",
        target: 7,
        successText: "判定成功。歯形の並びから、ここで何が捧げられたのかを察した。",
        failText: "判定失敗。空腹の気配だけが、頭の奥に残る。",
        successEffects: [{ type: "stat", stat: "int", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveAshRest: [
      {
        match: "瞑想",
        stat: "pow",
        target: 6,
        successText: "判定成功。灰の静けさの中で、心の揺れが少し収まった。",
        failText: "判定失敗。何も掴めないが、灰はあなたを責めない。",
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [],
      },
    ],
    caveSkinningRoom: [
      {
        match: "吊られた装具",
        stat: "dex",
        target: 9,
        successText: "判定成功。罠の糸を避け、装備だけを外した。",
        failText: "判定失敗。吊られた革が腕に絡みついた。",
        successEffects: [{ type: "equipmentSet", setId: "chapelRelics" }],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "床の跡",
        stat: "pow",
        target: 7,
        successText: "判定成功。床の跡から、触れてはならない革を見分けた。",
        failText: "判定失敗。残影が、脱ぎ捨てた皮の奥からこちらを見る。",
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveStitchedDie: [
      {
        match: "折れた武器",
        stat: "dex",
        target: 8,
        successText: "判定成功。折れた刃を傷口に変えず、使える重さだけを身体に覚えさせた。",
        failText: "判定失敗。白い指の骨で手を切った。",
        successEffects: [{ type: "stat", stat: "dex", amount: 1 }],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "黒い骰子",
        stat: "str",
        target: 9,
        successText: "判定成功。縫い糸を断ち、固定された出目にひびを入れた。",
        failText: "判定失敗。黒い骰子は砕けず、縫い目だけが脈打った。",
        successEffects: [{ type: "stat", stat: "str", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "六の目",
        stat: "pow",
        target: 8,
        successText: "判定成功。固定された六を見ても、自分の出目を手放さなかった。",
        failText: "判定失敗。六の目が、しばらく視界の端に残る。",
        successEffects: [{ type: "stat", stat: "luck", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveVolgGate: [
      {
        match: "門を押し開ける",
        stat: "con",
        target: 9,
        successText: "判定成功。牙の門を押し開け、奥の番獣の呼吸をわずかに乱した。",
        failText: "判定失敗。牙の縁で肩を裂いた。",
        successEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "wombBeast",
              hpDamage: 2,
              text: "牙の門を押し開け、番獣の構えを崩した。胎内の番獣 HP -2。",
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 2 }],
      },
      {
        match: "血の跡",
        stat: "int",
        target: 10,
        successText: "判定成功。血の乾き方から、番獣の守りの一部を読んだ。",
        failText: "判定失敗。血の匂いが手に移り、奥の呼吸が荒くなる。",
        successEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "wombBeast",
              hpDamage: 4,
              text: "血の跡を読み、番獣の守りを崩した。胎内の番獣 HP -4。",
            },
          },
        ],
        failEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "wombBeast",
              forceFirstEnemyDie: 6,
              text: "血の匂いが番獣を昂らせた。初回の敵出目が6に寄る。",
            },
          },
        ],
      },
    ],
    gate: [
      {
        match: "死体",
        stat: "luck",
        target: 7,
        successText: "判定成功。危険な罠を避けて薬瓶を回収した。",
        failText: "判定失敗。錆びた針で手を切った。",
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "門",
        stat: "con",
        target: 8,
        successText: "判定成功。体勢を崩さず門を押し開いた。",
        failText: "判定失敗。門の重みに腕を痛めた。",
        successEffects: [
          { type: "hpHeal", amount: 2 },
          {
            type: "battleEffect",
            effect: {
              enemyId: "knight",
              hpDamage: 3,
              text: "崩れた門の破片が騎士を削った。騎士 HP -3。",
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "裏道",
        stat: "dex",
        target: 8,
        successText: "判定成功。崩れた足場を素早く渡り、騎士の巡回を避けた。",
        failText: "判定失敗。瓦礫に足を取られ、騎士に見つかった。",
        failEffects: [{ type: "hpDamage", amount: 2 }],
      },
    ],
    chapel: [
      {
        match: "石板",
        stat: "int",
        target: 8,
        successText: "判定成功。碑文の意味を読み取り、騎士団長の誓約を理解した。",
        failText: "判定失敗。呪文の断片が頭痛を呼ぶ。",
        successEffects: [
          { type: "stat", stat: "pow", amount: 1 },
          {
            type: "battleEffect",
            effect: {
              enemyId: "commander",
              hpDamage: 4,
              text: "石板の記述が騎士団長の守りを崩した。騎士団長 HP -4。",
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 2 }],
      },
      {
        match: "祈り",
        stat: "pow",
        target: 8,
        successText: "判定成功。黒い祈りを制御した。",
        failText: "判定失敗。祈りが逆流し、意識が揺らいだ。",
        successEffects: [{ type: "stat", stat: "luck", amount: 1 }],
        failEffects: [
          { type: "hpDamage", amount: 2 },
          {
            type: "battleEffect",
            effect: {
              enemyId: "commander",
              forceFirstEnemyDie: 6,
              text: "祈りの刻銘が騎士団長を呼び覚ました。初回の敵出目が6になる。",
            },
          },
        ],
      },
    ],
  };

  return checks[sceneId]?.find((check) => choiceLabel.includes(check.match));
}

function startBattle(enemyId, afterBattle) {
  state.mode = "battle";
  state.enemy = structuredClone(ENEMY_TEMPLATES[enemyId]);
  applyPendingBattleEffects(enemyId);
  applyDebugWeakEnemyTuning(enemyId);
  state.pendingAfterBattle = afterBattle;
  resetBattlePreparationState();
  resetBattleTransientState();

  setupBattleSceneView();
  renderCommands();
  pushLog(`${state.enemy.name}が現れた。`);
  renderShared();
}

function resetBattlePreparationState() {
  state.queue = [];
  state.activeCommandCategory = null;
  state.selectedBattleSlotIndex = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
}

function resetBattleTransientState() {
  state.pendingExploration = null;
  state.pendingCombatText = null;
  state.openItemMenuIndex = null;
  state.effects = createEmptyEffects();
  state.enemyIntent = null;
  state.enemySlots = [];
  state.combatTurns = 0;
}

function setupBattleSceneView() {
  setBackdrop(state.enemy.backdrop);
  els.enemyArt.src = getEnemyArtFile(state.enemy);
  els.enemyArt.alt = state.enemy.name;
  els.floatingNotice.textContent = state.enemy.battleIntro ?? "敵が立ちはだかる。戦闘です。";
  els.speakerName.textContent = "戦闘";
  renderBattleCommandText();
  els.choiceArea.innerHTML = "";
}

function addPendingBattleEffect(effect) {
  state.pendingBattleEffects.push(effect);
}

function applyPendingBattleEffects(enemyId) {
  const remainingEffects = [];

  state.pendingBattleEffects.forEach((effect) => {
    if (effect.enemyId !== enemyId) {
      remainingEffects.push(effect);
      return;
    }

    if (effect.hpDamage) {
      state.enemy.hp = Math.max(1, state.enemy.hp - effect.hpDamage);
    }

    if (effect.forceFirstEnemyDie) {
      state.enemy.forcedFirstDie = effect.forceFirstEnemyDie;
    }

    if (effect.text) {
      pushLog(effect.text);
    }
  });

  state.pendingBattleEffects = remainingEffects;
}

function applyDebugWeakEnemyTuning(enemyId) {
  if (!state.debugWeakEnemies || !state.enemy) return;

  const before = {
    maxHp: state.enemy.maxHp,
    hp: state.enemy.hp,
    str: state.enemy.str,
    con: state.enemy.con,
    dex: state.enemy.dex,
    int: state.enemy.int,
    pow: state.enemy.pow,
  };

  state.enemy.maxHp = Math.min(state.enemy.maxHp, DEBUG_WEAK_ENEMY_OVERRIDES.maxHp);
  state.enemy.hp = Math.min(state.enemy.hp, state.enemy.maxHp, DEBUG_WEAK_ENEMY_OVERRIDES.hp);
  state.enemy.str = Math.min(state.enemy.str ?? DEBUG_WEAK_ENEMY_OVERRIDES.str, DEBUG_WEAK_ENEMY_OVERRIDES.str);
  state.enemy.con = Math.min(state.enemy.con ?? DEBUG_WEAK_ENEMY_OVERRIDES.con, DEBUG_WEAK_ENEMY_OVERRIDES.con);
  state.enemy.dex = Math.min(state.enemy.dex ?? DEBUG_WEAK_ENEMY_OVERRIDES.dex, DEBUG_WEAK_ENEMY_OVERRIDES.dex);
  state.enemy.int = Math.min(state.enemy.int ?? DEBUG_WEAK_ENEMY_OVERRIDES.int, DEBUG_WEAK_ENEMY_OVERRIDES.int);
  state.enemy.pow = Math.min(state.enemy.pow ?? DEBUG_WEAK_ENEMY_OVERRIDES.pow, DEBUG_WEAK_ENEMY_OVERRIDES.pow);
  state.enemy.debugWeak = true;

  pushDetailLog("enemy-ai", `\u5f31\u3044\u6575\u30c6\u30b9\u30c8: ${state.enemy.name} HP ${before.hp}/${before.maxHp} -> ${state.enemy.hp}/${state.enemy.maxHp}`, {
    enemyId,
    before,
    after: {
      maxHp: state.enemy.maxHp,
      hp: state.enemy.hp,
      str: state.enemy.str,
      con: state.enemy.con,
      dex: state.enemy.dex,
      int: state.enemy.int,
      pow: state.enemy.pow,
    },
  });
}

function renderCommands() {
  els.commandArea.innerHTML = "";

  if (!state.activeCommandCategory) {
    COMMAND_CATEGORIES.forEach((category) => {
      const button = createButton(category.label, `command-button ${category.id}`, () => {
        state.activeCommandCategory = category.id;
        renderCommands();
      });
      setHoverHelp(button, formatCommandCategoryHelp(category), renderBattleCommandText, canShowBattleCommandHelp);
      els.commandArea.append(button);
    });
    return;
  }

  const category = COMMAND_CATEGORIES.find((item) => item.id === state.activeCommandCategory);
  const backButton = createButton("戻る", "command-button", () => {
    state.activeCommandCategory = null;
    renderCommands();
  });
  setHoverHelp(backButton, "カテゴリ一覧に戻ります。", renderBattleCommandText, canShowBattleCommandHelp);
  els.commandArea.append(backButton);

  const availableActions = category.actions.filter(isActionAvailable);
  if (availableActions.length === 0) {
    const message = document.createElement("div");
    message.className = "command-unavailable";
    message.textContent = "このカテゴリは同時処理の最小実装では未対応です。";
    els.commandArea.append(message);
    return;
  }

  availableActions.forEach((key) => {
    const action = ACTIONS[key];
    const button = createButton(`${action.label} (${action.cost})`, `command-button ${action.category}`, () => {
      queueAction(key);
    });
    button.title = action.description;
    setHoverHelp(button, formatActionHelp(action), renderBattleCommandText, canShowBattleCommandHelp);
    els.commandArea.append(button);
  });
}

function openBattleActionOverlay(slotIndex) {
  if (state.mode !== "battle" || state.pendingCombatText || !state.rolled) return;
  const slotLimit = getCombatSlotLimit();
  const isFilledSlot = slotIndex >= 0 && slotIndex < state.queue.length;
  const isNextEmptySlot = slotIndex === state.queue.length && state.queue.length < slotLimit;
  if (!isFilledSlot && !isNextEmptySlot) return;
  state.selectedBattleSlotIndex = slotIndex;
  state.activeCommandCategory = null;
  renderBattleActionOverlay();
  renderShared();
}

function closeBattleActionOverlay() {
  state.selectedBattleSlotIndex = null;
  state.activeCommandCategory = null;
  renderBattleActionOverlay();
  renderBattleCommandText();
  renderShared();
}

function renderBattleActionOverlay() {
  if (!els.battleActionOverlay) return;
  const model = getBattleActionOverlayViewModel();

  els.battleActionOverlay.innerHTML = "";
  els.battleActionOverlay.hidden = !model;
  if (!model) return;

  renderBattleActionOverlayView(model);
}

function getBattleActionOverlayViewModel() {
  const canShow =
    state.mode === "battle" &&
    !state.pendingCombatText &&
    state.rolled &&
    Number.isInteger(state.selectedBattleSlotIndex);

  if (!canShow) return null;

  const slotNumber = state.selectedBattleSlotIndex + 1;
  const currentKey = state.queue[state.selectedBattleSlotIndex];
  const currentLabel = currentKey ? ACTIONS[currentKey]?.label : null;
  const availableDice = getSelectedBattleActionBudget();
  const activeCategory = COMMAND_CATEGORIES.find((item) => item.id === state.activeCommandCategory) ?? null;

  return {
    slotNumber,
    currentLabel,
    availableDice,
    activeCategoryId: activeCategory?.id ?? null,
    activeCategory,
    categories: buildBattleActionCategoryModels(availableDice),
    actions: activeCategory ? buildBattleActionChoiceModels(activeCategory, availableDice) : [],
  };
}

function buildBattleActionCategoryModels(availableDice) {
  return COMMAND_CATEGORIES.map((category) => {
    const availableKeys = category.actions.filter(isActionAvailable);
    return {
      category,
      availableCount: availableKeys.length,
      affordableCount: availableKeys.filter((key) => availableDice >= (ACTIONS[key]?.cost ?? 0)).length,
    };
  });
}

function buildBattleActionChoiceModels(category, availableDice) {
  return category.actions
    .filter(isActionAvailable)
    .map((key) => {
      const action = ACTIONS[key];
      return {
        key,
        action,
        remainingAfterUse: availableDice - action.cost,
        disabled: availableDice < action.cost,
      };
    });
}

function renderBattleActionOverlayView(model) {
  const header = document.createElement("div");
  header.className = "battle-action-overlay-header";
  header.innerHTML = `
    <span class="battle-action-title">
      <span class="battle-action-kicker">行動枠 ${model.slotNumber}</span>
      <strong>${model.currentLabel ? `${model.currentLabel}を変更` : "行動を選択"}</strong>
    </span>
    <span class="battle-action-budget">使用可能 ${model.availableDice}</span>
    <button type="button" class="battle-action-close">閉じる</button>
  `;
  header.querySelector("button").addEventListener("click", closeBattleActionOverlay);
  els.battleActionOverlay.append(header);

  if (!model.activeCategoryId) {
    const grid = document.createElement("div");
    grid.className = "battle-action-grid category";
    model.categories.forEach(({ category, availableCount, affordableCount }) => {
      const button = createButton(category.label, `battle-action-choice ${category.id}`, () => {
        state.activeCommandCategory = category.id;
        renderBattleActionOverlay();
      });
      button.innerHTML = formatBattleActionCategoryHtml(category, availableCount, affordableCount);
      button.disabled = availableCount === 0;
      grid.append(button);
    });
    els.battleActionOverlay.append(grid);
    return;
  }

  const category = model.activeCategory;
  const grid = document.createElement("div");
  grid.className = "battle-action-grid action";

  const section = document.createElement("div");
  section.className = "battle-action-section";
  section.innerHTML = `
    <span>${category.label}</span>
    <small>残り出目 ${model.availableDice}</small>
  `;
  grid.append(section);

  const backButton = createButton("戻る", "battle-action-choice back", () => {
    state.activeCommandCategory = null;
    renderBattleActionOverlay();
  });
  grid.append(backButton);

  if (model.actions.length === 0) {
    const message = document.createElement("div");
    message.className = "battle-action-message";
    message.textContent = "このカテゴリは現在選択できません。";
    grid.append(message);
  } else {
    model.actions.forEach(({ key, action, remainingAfterUse, disabled }) => {
      const button = createButton(`${action.label} / ${action.cost}`, `battle-action-choice ${action.category}`, () => {
        queueAction(key);
      });
      button.innerHTML = formatBattleActionChoiceHtml(action, remainingAfterUse);
      button.disabled = disabled;
      button.title = action.description;
      grid.append(button);
    });
  }

  els.battleActionOverlay.append(grid);
}

function formatBattleActionCategoryHtml(category, availableCount, affordableCount) {
  return `
    <span class="battle-action-choice-icon">${getCommandCategoryIcon(category.id)}</span>
    <span class="battle-action-choice-body">
      <span class="battle-action-choice-label">${category.label}</span>
      <span class="battle-action-choice-meta">${availableCount > 0 ? `${affordableCount}/${availableCount} 選択可` : "未対応"}</span>
    </span>
  `;
}

function formatBattleActionChoiceHtml(action, remainingAfterUse) {
  const icon = getQueueSlotIcon({
    category: action.category,
    type: action.combat?.type,
  });
  const meta = remainingAfterUse >= 0
    ? `消費 ${action.cost} / 残り ${remainingAfterUse}`
    : `消費 ${action.cost} / 出目不足`;
  return `
    <span class="battle-action-choice-icon">${icon}</span>
    <span class="battle-action-choice-body">
      <span class="battle-action-choice-label">${action.label}</span>
      <span class="battle-action-choice-meta">${meta}</span>
    </span>
  `;
}

function getCommandCategoryIcon(categoryId) {
  if (categoryId === "attack") return "攻";
  if (categoryId === "defense") return "守";
  if (categoryId === "magic") return "魔";
  if (categoryId === "skill") return "技";
  if (categoryId === "wait") return "待";
  return "?";
}

function getSelectedBattleActionBudget() {
  if (!Number.isInteger(state.selectedBattleSlotIndex)) return state.diceRemaining;
  const currentKey = state.queue[state.selectedBattleSlotIndex];
  const currentCost = currentKey ? ACTIONS[currentKey]?.cost ?? 0 : 0;
  return state.diceRemaining + currentCost;
}

function renderBattleCommandText() {
  if (state.mode !== "battle" || state.pendingCombatText) return;

  if (!state.rolled) {
    els.floatingNotice.classList.remove("combat-result-notice");
    if (els.floatingNotice) els.floatingNotice.textContent = "賽を振り、出目を決めてください。";
    els.storyText.textContent = "ROLLで出目を決め、出目を消費して行動を並べ、COMBATで実行します。";
    return;
  }

  els.storyText.textContent =
    `出目 ${state.die} / 残り ${state.diceRemaining}。` +
    `スロット ${state.queue.length}/${getCombatSlotLimit()}。行動を選び、COMBATで実行します。`;
  if (els.floatingNotice) {
    els.floatingNotice.classList.remove("combat-result-notice");
    els.floatingNotice.innerHTML = formatBattleStateNotice();
  }
}

function formatBattleStateNotice() {
  return `
    <span class="battle-state-chip dice" title="出目">
      <span class="battle-state-icon" aria-hidden="true"></span>
      <strong>${state.die}</strong>
    </span>
    <span class="battle-state-chip remain" title="残り出目">
      <span class="battle-state-icon" aria-hidden="true"></span>
      <strong>${state.diceRemaining}</strong>
    </span>
    <span class="battle-state-chip queue" title="味方行動">
      <span class="battle-state-icon" aria-hidden="true"></span>
      <strong>${state.queue.length}/${getCombatSlotLimit()}</strong>
    </span>
  `;
}

function canShowBattleCommandHelp() {
  return state.mode === "battle" && !state.pendingCombatText;
}

function formatCommandCategoryHelp(category) {
  const availableActions = category.actions
    .filter(isActionAvailable)
    .map((key) => ACTIONS[key])
    .filter(Boolean);
  const actionLines =
    availableActions.length > 0
      ? availableActions.map((action) => `${action.label}: ${action.description}`).join("\n")
      : "使用可能な行動はまだありません。";
  return `${category.label}\n${actionLines}`;
}

function formatActionHelp(action) {
  const tagLine = action.tags?.length
    ? `\nタグ: ${action.tags.map((tag) => ACTION_TAG_LABELS[tag] ?? tag).join(" / ")}`
    : "";
  return `${action.label}（コスト ${action.cost}）\n${action.description}${tagLine}`;
}

function isActionAvailable(key) {
  const action = ACTIONS[key];
  if (!action) return false;
  if (state.mode === "battle" && !action.combat) return false;
  if (action.requiresSkill && !hasSkillLearned(action.requiresSkill)) return false;
  return true;
}

function backToCommandCategories() {
  if (state.mode !== "battle" || !state.activeCommandCategory) return;
  state.activeCommandCategory = null;
  renderCommands();
}

function rollDice() {
  if (state.pendingCombatText) return;

  if (state.mode === "scene" && state.pendingExploration) {
    rollExplorationDice();
    return;
  }

  if (state.mode !== "battle" || state.rolled) return;
  const { count, sides, min } = getPlayerEquipment().weapon;
  let total = 0;
  const rolls = [];

  for (let index = 0; index < count; index += 1) {
    const value = Math.max(min, randomInt(1, sides));
    rolls.push(value);
    total += value;
  }

  const luckBonus = getPlayerStat("luck") >= 7 ? 1 : 0;
  const equipmentDiceBonus = getEquipmentDiceBonus();
  total += luckBonus + equipmentDiceBonus;
  state.rolled = true;
  state.die = total;
  state.diceRemaining = total;
  state.queue = [];
  state.enemySlots = createEnemyCombatSlotPlan(state.enemy);
  state.activeCommandCategory = null;
  state.selectedBattleSlotIndex = null;
  pushLog(`ROLL: ${rolls.join(" + ")}${luckBonus ? " + LUCK 1" : ""}${equipmentDiceBonus ? ` + 装備 ${equipmentDiceBonus}` : ""} = ${total}`);
  renderCommands();
  renderBattleActionOverlay();
  renderBattleCommandText();
  renderShared();
}

function queueAction(key) {
  if (state.pendingCombatText || state.mode !== "battle" || !state.rolled) return;
  if (!isActionAvailable(key)) return;
  const action = ACTIONS[key];
  const slotLimit = getCombatSlotLimit();
  const selectedIndex = Number.isInteger(state.selectedBattleSlotIndex)
    ? state.selectedBattleSlotIndex
    : state.queue.length;
  const isReplacing = selectedIndex >= 0 && selectedIndex < state.queue.length;
  const canAppend = selectedIndex === state.queue.length && state.queue.length < slotLimit;

  if (!isReplacing && !canAppend) {
    renderBattleCommandText();
    renderShared();
    return;
  }

  const currentKey = isReplacing ? state.queue[selectedIndex] : null;
  const currentCost = currentKey ? ACTIONS[currentKey]?.cost ?? 0 : 0;
  const availableDice = state.diceRemaining + currentCost;

  if (availableDice < action.cost) {
    renderBattleCommandText();
    renderShared();
    return;
  }

  if (isReplacing) {
    state.queue[selectedIndex] = key;
  } else {
    state.queue.push(key);
  }
  state.diceRemaining = availableDice - action.cost;
  state.activeCommandCategory = null;
  state.selectedBattleSlotIndex = null;
  renderCommands();
  renderBattleActionOverlay();
  renderBattleCommandText();
  renderShared();
}

function getMaxActionsPerTurn() {
  if (!state.player) return DEFAULT_MAX_ACTIONS_PER_TURN;
  return clampNumber(state.player.baseMaxActionsPerTurn + getModifierTotal("maxActionsPerTurn"), 1, SLOT_COMBAT_SLOT_COUNT);
}

function getCombatSlotLimit() {
  return getMaxActionsPerTurn();
}

function getBattleSlotDisplayLimit() {
  const playerLimit = getCombatSlotLimit();
  const enemyLimit = state.rolled
    ? state.enemySlots.length
    : getEnemyCombatSlotDisplayLimit(state.enemy);
  return clampNumber(Math.max(playerLimit, enemyLimit), 1, SLOT_COMBAT_SLOT_COUNT);
}

function getModifierTotal(key) {
  return (getEquipmentModifiers()[key] ?? 0) + (getTalentModifiers()[key] ?? 0);
}

function getEquipmentModifiers() {
  return sumModifiers([
    ...getEquippedItems().map((item) => item.modifiers),
    getEquipmentEffectModifierBonuses(),
  ]);
}

function getTalentModifiers() {
  return sumModifiers(getActiveTalents().map((talent) => talent.modifiers));
}

function getActiveTalents() {
  return (state.player?.talents ?? [])
    .map((talentId) => TALENT_DEFINITIONS[talentId])
    .filter(Boolean);
}

function sumModifiers(modifierList) {
  return modifierList.reduce(
    (totals, modifiers = {}) => {
      Object.entries(modifiers).forEach(([key, value]) => {
        totals[key] = (totals[key] ?? 0) + value;
      });
      return totals;
    },
    { maxActionsPerTurn: 0 }
  );
}

function clearQueue() {
  if (state.pendingCombatText || state.mode !== "battle" || !state.rolled) return;
  state.diceRemaining = state.die;
  state.queue = [];
  state.activeCommandCategory = null;
  state.selectedBattleSlotIndex = null;
  pushLog("スロットを選び直します。");
  renderCommands();
  renderBattleActionOverlay();
  renderBattleCommandText();
  renderShared();
}

function executeCombat() {
  if (state.pendingCombatText || state.mode !== "battle" || !state.rolled) return;
  const steps = beginSlotCombatResolution();
  beginCombatTextPlayback(steps, finishSlotCombatPlayback);
}

function beginSlotCombatResolution() {
  state.activeCommandCategory = null;
  state.selectedBattleSlotIndex = null;
  renderBattleActionOverlay();
  state.stats.turns += 1;
  state.combatTurns += 1;
  state.effects.player.block = 0;
  const unusedDice = state.diceRemaining;
  const steps = createSlotCombatPlaybackSteps();
  pushDetailLog("combat", `未使用出目 ${unusedDice} は消滅`, {
    unusedDice,
  });

  return steps;
}

function beginCombatTextPlayback(lines, onComplete) {
  state.pendingCombatText = {
    lines: (lines.length > 0 ? lines : ["戦闘が進行した。"]).map(normalizeCombatTextStep),
    index: 0,
    onComplete,
  };
  els.commandArea.innerHTML = "";
  renderCombatTextStep();
}

function renderCombatTextStep() {
  const pending = state.pendingCombatText;
  if (!pending) return;

  const step = pending.lines[pending.index];
  if (!step.applied) {
    step.apply?.();
    step.applied = true;
  }

  els.storyText.textContent = step.text;
  if (state.mode === "battle") {
    els.floatingNotice.classList.add("combat-result-notice");
    els.floatingNotice.textContent = step.text;
    if (!step.visualized) {
      showBattleDamageImpacts(step.impacts);
      step.visualized = true;
    }
  }
  els.choiceArea.innerHTML = "";
  renderShared();
}

function advanceCombatText() {
  const pending = state.pendingCombatText;
  if (!pending) return;

  if (pending.index < pending.lines.length - 1) {
    pending.index += 1;
    renderCombatTextStep();
    return;
  }

  const onComplete = pending.onComplete;
  state.pendingCombatText = null;
  els.floatingNotice.classList.remove("combat-result-notice");
  els.choiceArea.innerHTML = "";
  onComplete?.();
}

function normalizeCombatTextStep(step) {
  if (typeof step === "string") {
    return {
      text: step,
      apply: null,
      applied: false,
      impacts: [],
      visualized: false,
    };
  }

  return {
    text: step.text ?? "戦闘が進行した。",
    apply: step.apply ?? null,
    applied: false,
    impacts: step.impacts ?? [],
    visualized: false,
  };
}

function showBattleDamageImpacts(impacts = []) {
  if (!els.battleDamageLayer || state.mode !== "battle") return;
  if (impacts.length === 0) return;

  impacts.forEach((impact, index) => {
    const marker = document.createElement("div");
    marker.className = `battle-damage-float ${impact.target} ${impact.kind ?? "damage"}`;
    marker.style.setProperty("--float-offset", `${index * 18}px`);
    marker.textContent = impact.label ?? `-${impact.amount}`;
    els.battleDamageLayer.append(marker);

    window.setTimeout(() => {
      marker.remove();
    }, 920);
  });
}

function finishSlotCombatPlayback() {
  if (state.player.hp <= 0) {
    beginDefeatTransitionPlayback();
    return;
  }

  if (state.enemy.hp <= 0) {
    finishBattle();
    return;
  }

  const statusNarration = [];
  resolveEndOfTurnStatuses(statusNarration);

  const continueAfterStatuses = () => {
    if (state.player.hp <= 0) {
      beginDefeatTransitionPlayback();
      return;
    }

    if (state.enemy.hp <= 0) {
      finishBattle();
      return;
    }

    prepareNextSlotCombatTurn();
  };

  if (statusNarration.length > 0) {
    beginCombatTextPlayback(statusNarration, continueAfterStatuses);
    return;
  }

  continueAfterStatuses();
}

function beginDefeatTransitionPlayback() {
  const text = state.enemy?.hp <= 0
    ? "\u76f8\u6253\u3061\u3002\u63a2\u7d22\u8005\u306f\u5012\u308c\u305f\u3002"
    : "\u63a2\u7d22\u8005\u306f\u5012\u308c\u305f\u3002";
  pushDetailLog("combat", text, {
    result: "defeat",
    playerHpAfter: state.player?.hp ?? 0,
    enemyHpAfter: state.enemy?.hp ?? 0,
  });
  beginCombatTextPlayback([text], renderDefeat);
}

function prepareNextSlotCombatTurn() {
  const turnStartLines = [];
  if (shouldApplyCombatDurationCurse()) {
    addCurse(1);
    turnStartLines.push("長引く戦いが洞窟の呪いを濃くした。呪い +1。");
    pushDetailLog("combat", `戦闘長期化: ${state.combatTurns}ターン経過 / 呪い +1`, {
      combatTurns: state.combatTurns,
      curseAfter: state.player?.curse ?? 0,
      recoverableMaxHp: getRecoverableMaxHp(),
    });
  }
  turnStartLines.push("次のターンです。ROLLで出目を決めてください。");

  state.queue = [];
  state.activeCommandCategory = null;
  state.selectedBattleSlotIndex = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  state.enemyIntent = null;
  state.enemySlots = [];
  beginCombatTextPlayback(turnStartLines, () => {
    renderCommands();
    renderShared();
  });
}

function shouldApplyCombatDurationCurse() {
  return state.combatTurns > 0 && state.combatTurns % COMBAT_CURSE_TURN_INTERVAL === 0;
}

function resolvePlayerAction(key, narration, index, total) {
  const enemy = state.enemy;
  const action = ACTIONS[key];
  if (!action) return;

  const prefix = total > 1 ? `味方行動 ${index}/${total}: ` : "味方行動: ";

  if (action.effect === ACTION_EFFECTS.DAMAGE) {
    const baseAmount = getPlayerActionAmount(action);
    const hitCount = getPlayerActionHitCount(action);

    if (action.hitCount) {
      const damage = calculatePlayerMultiHitActionDamage(key, baseAmount, hitCount);
      enemy.hp -= damage.amount;
      const line = `${prefix}${action.label}。${hitCount}回命中し、${enemy.name}に合計${damage.amount}ダメージ。`;
      pushLog(line);
      pushDetailLog("combat", `${action.label}: 基礎${baseAmount} * ${hitCount}回 + 補正${damage.bonusTotal} = ${damage.amount}`, {
        actor: "player",
        actionKey: key,
        baseAmount,
        hitCount,
        bonuses: damage.bonuses,
        bonusTotal: damage.bonusTotal,
        total: damage.amount,
        enemyHpAfter: enemy.hp,
      });
      narration.push(line);

      applyPlayerActionStatusApplications(action, enemy, narration);
      return;
    }

    const damage = calculatePlayerActionDamage(key, baseAmount);
    enemy.hp -= damage.amount;
    const line = `${prefix}${action.label}。${enemy.name}に${damage.amount}ダメージ。`;
    pushLog(line);
    pushDetailLog("combat", `${action.label}: 基礎${baseAmount} + 補正${damage.bonusTotal} = ${damage.amount}`, {
      actor: "player",
      actionKey: key,
      baseAmount,
      bonuses: damage.bonuses,
      total: damage.amount,
      enemyHpAfter: enemy.hp,
    });
    narration.push(line);

    applyPlayerActionStatusApplications(action, enemy, narration);
    return;
  }

  if (action.effect === ACTION_EFFECTS.BLOCK) {
    const amount = getPlayerActionAmount(action);
    state.effects.player.block += amount;
    const line = `${prefix}${action.label}。${amount}点の防御を構えた。`;
    pushLog(line);
    pushDetailLog("combat", `${action.label}: 防御値 ${amount}`, {
      actor: "player",
      actionKey: key,
      amount,
      blockTotal: state.effects.player.block,
    });
    narration.push(line);
    return;
  }

  if (action.effect === ACTION_EFFECTS.HEAL) {
    const amount = getPlayerActionAmount(action);
    healPlayer(amount);
    const line = `${prefix}${action.label}。HPを${amount}回復。`;
    pushLog(line);
    pushDetailLog("combat", `${action.label}: HP回復 ${amount}`, {
      actor: "player",
      actionKey: key,
      amount,
      hpAfter: state.player.hp,
      recoverableMaxHp: getRecoverableMaxHp(),
    });
    narration.push(line);
    return;
  }

  if (action.effect === ACTION_EFFECTS.STATUS) {
    const status = action.statusApplication;
    const damage = getPlayerStatusDamage(status);
    const effectiveChance = getEnemyStatusApplyChance(enemy, status.type, status.chance);
    const applied = rollChance(effectiveChance);
    if (applied) applyEnemyStatus(status.type, status.turns, damage);
    const statusName = getStatusLabel(status.type);
    pushDetailLog("status", `${action.label}: ${enemy.name}への${statusName}付与率 ${formatPercent(effectiveChance)} / ${applied ? "成功" : "失敗"}`, {
      actor: "player",
      target: "enemy",
      statusType: status.type,
      baseChance: status.chance,
      effectiveChance,
      applied,
      turns: status.turns,
      damage,
    });
    const line = applied
      ? `${prefix}${action.label}。${enemy.name}に${statusName}を与えた。`
      : `${prefix}${action.label}。${enemy.name}は${statusName}に抗った。`;
    pushLog(line);
    narration.push(line);
    return;
  }

  if (action.effect === ACTION_EFFECTS.BUFF) {
    state.effects.player.powerBonus += action.powerBonus ?? 0;
    const line = `${prefix}${action.label}。力を集中した。`;
    pushLog(line);
    pushDetailLog("combat", `${action.label}: 次の攻撃か魔法の威力 +${action.powerBonus ?? 0}`, {
      actor: "player",
      actionKey: key,
      powerBonus: action.powerBonus ?? 0,
      currentPowerBonus: state.effects.player.powerBonus,
    });
    narration.push(line);
  }
}

function getPlayerActionAmount(action) {
  const statValue = action.stat ? getPlayerStat(action.stat) : 0;
  return (action.basePower ?? 0) + Math.floor(statValue / (action.statDivisor ?? 1));
}

function getPlayerActionHitCount(action) {
  const hitCount = action.hitCount;
  if (!hitCount) return 1;

  const statValue = hitCount.stat ? getPlayerStat(hitCount.stat) : 0;
  const step = Math.max(1, hitCount.step ?? 5);
  const base = hitCount.base ?? 1;
  const count = base + Math.floor(statValue / step);
  return clampNumber(count, 1, hitCount.max ?? count);
}

function getPlayerStatusDamage(status) {
  const statValue = status.damageStat ? getPlayerStat(status.damageStat) : 0;
  return (status.damageBase ?? status.damage ?? 0) + Math.floor(statValue / (status.damageStatDivisor ?? 1));
}

function applyPlayerActionStatusApplications(action, enemy, narration) {
  (action.statusApplications ?? []).forEach((status) => {
    if (status.onlyIfTargetAlive && enemy.hp <= 0) return;

    const damage = getPlayerStatusDamage(status);
    const effectiveChance = getEnemyStatusApplyChance(enemy, status.type, status.chance);
    const applied = rollChance(effectiveChance);
    const statusName = getStatusLabel(status.type);

    if (applied) {
      applyEnemyStatus(status.type, status.turns, damage);
      const line = `${enemy.name}に${statusName}を与えた。`;
      pushLog(line);
      pushDetailLog("status", `${action.label}: 追加${statusName} 付与率${formatPercent(effectiveChance)} / 成功`, {
        actor: "player",
        target: "enemy",
        statusType: status.type,
        baseChance: status.chance,
        effectiveChance,
        applied,
        turns: status.turns,
        damage,
      });
      narration.push(line);
      return;
    }

    const line = `${enemy.name}は${statusName}に抗った。`;
    pushLog(line);
    pushDetailLog("status", `${action.label}: 追加${statusName} 付与率${formatPercent(effectiveChance)} / 失敗`, {
      actor: "player",
      target: "enemy",
      statusType: status.type,
      baseChance: status.chance,
      effectiveChance,
      applied,
      turns: status.turns,
      damage,
    });
    narration.push(line);
  });
}

function getStatusLabel(type) {
  return STATUS_DEFINITIONS[type]?.label ?? type;
}

function calculatePlayerActionDamage(actionKey, baseAmount) {
  const bonuses = collectPlayerDamageBonuses(actionKey);
  const bonusTotal = bonuses.reduce((total, bonus) => total + bonus.amount, 0);
  return {
    amount: baseAmount + bonusTotal,
    baseAmount,
    bonusTotal,
    bonuses,
  };
}

function calculatePlayerMultiHitActionDamage(actionKey, baseAmount, hitCount) {
  const bonuses = collectPlayerDamageBonuses(actionKey);
  const bonusTotal = bonuses.reduce((total, bonus) => total + bonus.amount, 0);
  return {
    amount: baseAmount * hitCount + bonusTotal,
    baseAmount,
    hitCount,
    bonusTotal,
    bonuses,
  };
}

function collectPlayerDamageBonuses(actionKey, { consumeTemporary = true } = {}) {
  const action = ACTIONS[actionKey];
  const tags = action?.tags ?? [];
  const bonuses = [];
  const equipmentBonus = getTaggedDamageBonus(getEquipmentDamageBonuses(), tags);
  const talentBonus = getTaggedDamageBonus(getTalentDamageBonuses(), tags);
  const temporaryBonus = consumeTemporary ? consumeTemporaryDamageBonus() : state.effects.player.powerBonus;

  if (equipmentBonus > 0) {
    bonuses.push({ source: "equipment", label: "装備補正", amount: equipmentBonus });
  }

  if (talentBonus > 0) {
    bonuses.push({ source: "talent", label: "天賦補正", amount: talentBonus });
  }

  if (temporaryBonus > 0) {
    bonuses.push({ source: "temporary", label: "一時強化", amount: temporaryBonus });
  }

  return bonuses;
}

function normalizeEquipmentSlot(slot) {
  if (slot === "armor" || slot === "accessory") return "gear";
  return slot;
}

function normalizeEquipmentItem(item) {
  if (!item) return item;
  return { ...item, slot: normalizeEquipmentSlot(item.slot) };
}

function normalizeEquipmentLoadout(equipment = {}) {
  const weapon = normalizeEquipmentItem(equipment.weapon ?? EQUIPMENT.copperSword);
  const gear = normalizeEquipmentItem(equipment.gear ?? equipment.armor ?? equipment.accessory ?? EQUIPMENT.clothArmor);
  return { weapon, gear };
}

function getPlayerEquipment() {
  if (!state.player) return null;
  state.player.equipment = normalizeEquipmentLoadout(state.player.equipment);
  return state.player.equipment;
}

function getEquipmentDamageBonuses() {
  return sumTaggedBonuses([
    ...getEquippedItems().map((item) => item.damageBonuses),
    getEquipmentEffectTaggedDamageBonuses(),
  ]);
}

function getEquippedItems() {
  return Object.values(getPlayerEquipment() ?? {});
}

function getEquipmentEffects() {
  return getEquippedItems().map((item) => item.effects ?? {});
}

function getEquipmentEffectModifierBonuses() {
  return sumModifiers(getEquipmentEffects().map((effect) => effect.modifierBonuses));
}

function getEquipmentEffectTaggedDamageBonuses() {
  return sumTaggedBonuses(getEquipmentEffects().map((effect) => effect.taggedDamageBonuses));
}

function getEquipmentEffectItemBonuses() {
  return sumModifiers(getEquipmentEffects().map((effect) => effect.itemEffectBonuses));
}

function getEquipmentEffectStatBonuses() {
  return sumModifiers(getEquipmentEffects().map((effect) => effect.statBonuses));
}

function getPlayerStat(stat) {
  if (!state.player) return 0;
  return state.player[stat] + (getEquipmentEffectStatBonuses()[stat] ?? 0);
}

function getEquipmentMaxHpBonus() {
  return getEquipmentEffects().reduce((total, effect) => total + (effect.maxHpBonus ?? 0), 0);
}

function getEquipmentDiceBonus() {
  return getEquipmentEffects().reduce((total, effect) => total + (effect.diceBonuses?.total ?? 0), 0);
}

function getEquipmentExplorationCheckBonus(stat) {
  return getEquipmentEffects().reduce((total, effect) => {
    const bonuses = effect.explorationCheckBonuses ?? {};
    return total + (bonuses.all ?? 0) + (bonuses[stat] ?? 0);
  }, 0);
}

function getTalentExplorationCheckBonus(stat) {
  return getActiveTalents().reduce((total, talent) => {
    const bonuses = talent.explorationCheckBonuses ?? {};
    return total + (bonuses.all ?? 0) + (bonuses[stat] ?? 0);
  }, 0);
}

function getItemSlotLimit() {
  return Math.max(1, ITEM_SLOT_LIMIT + getEquipmentEffects().reduce((total, effect) => total + (effect.itemSlotBonus ?? 0), 0));
}

function getItemEffectBonus(key) {
  return getEquipmentEffectItemBonuses()[key] ?? 0;
}

function getPotionHealAmount() {
  return getItemHealAmount("potion");
}

function getItemEffects(itemId) {
  return ITEMS[itemId]?.effects ?? {};
}

function getItemHealAmount(itemId) {
  const effects = getItemEffects(itemId);
  const equipmentBonus = itemId === "potion" ? getItemEffectBonus("potionHeal") : 0;
  return (effects.healHp ?? ITEMS[itemId]?.heal ?? 0) + equipmentBonus;
}

function getItemPowerBonus(itemId) {
  const effects = getItemEffects(itemId);
  return effects.powerBonus ?? ITEMS[itemId]?.powerBonus ?? 0;
}

function getItemClearedStatuses(itemId) {
  return getItemEffects(itemId).clearStatuses ?? [];
}

function getItemCurseReduction(itemId) {
  return getItemEffects(itemId).reduceCurse ?? 0;
}

function formatItemDetail(itemId) {
  const item = ITEMS[itemId];
  if (!item) return "不明なアイテム";

  const lines = [
    item.description ?? item.detail ?? "",
    ...formatItemEffectLines(itemId),
    formatItemUseTiming(itemId),
    "ターンは消費しない。",
  ].filter(Boolean);

  return lines.join("\n");
}

function formatItemEffectLines(itemId) {
  const effects = getItemEffects(itemId);
  const lines = [];

  if (effects.healHp) {
    lines.push(`効果: HPを${getItemHealAmount(itemId)}回復。`);
  }

  if (effects.powerBonus) {
    lines.push(`効果: 次の攻撃か魔法の威力 +${effects.powerBonus}。`);
  }

  if (effects.clearStatuses?.length) {
    lines.push(`効果: ${effects.clearStatuses.map(getStatusLabel).join(" / ")}を解除。`);
  }

  if (effects.reduceCurse) {
    lines.push(`効果: 呪い -${effects.reduceCurse}。`);
  }

  return lines;
}

function formatItemUseTiming(itemId) {
  const effects = getItemEffects(itemId);
  return effects.battleOnly ? "使用: 戦闘中のみ。" : "使用: 探索中 / 戦闘準備中。";
}

function getEquipmentStatusResistance(statusType) {
  return getEquipmentEffects().reduce(
    (totals, effect) => {
      const resistance = effect.statusResistances?.[statusType];
      if (!resistance) return totals;

      return {
        chanceMultiplier: totals.chanceMultiplier * (resistance.chanceMultiplier ?? 1),
        turnsMultiplier: totals.turnsMultiplier * (resistance.turnsMultiplier ?? 1),
        damageMultiplier: totals.damageMultiplier * (resistance.damageMultiplier ?? 1),
      };
    },
    { ...DEFAULT_STATUS_RESISTANCE }
  );
}

function getTaggedDamageBonus(bonuses = {}, tags = []) {
  return tags.reduce((total, tag) => total + (bonuses[tag] ?? 0), 0);
}

function getTalentDamageBonuses() {
  return sumTaggedBonuses(
    getActiveTalents()
      .filter(isTalentDamageBonusActive)
      .map((talent) => talent.damageBonuses)
  );
}

function isTalentDamageBonusActive(talent) {
  if (!talent.requiredWeaponTypes) return true;
  return talent.requiredWeaponTypes.includes(getPlayerEquipment()?.weapon.weaponType);
}

function sumTaggedBonuses(bonusList) {
  return bonusList.reduce((totals, bonuses = {}) => {
    Object.entries(bonuses).forEach(([tag, value]) => {
      totals[tag] = (totals[tag] ?? 0) + value;
    });
    return totals;
  }, {});
}

function consumeTemporaryDamageBonus() {
  const bonus = state.effects.player.powerBonus;
  state.effects.player.powerBonus = 0;
  return bonus;
}

function createEnemyIntent(enemy) {
  const roll = enemy.forcedFirstDie ?? randomInt(1, 6);
  delete enemy.forcedFirstDie;
  const forcedPattern = getForcedEnemyPattern(enemy);

  if (forcedPattern) {
    return {
      die: roll,
      actions: forcedPattern.actions,
      source: "forced",
      ruleId: forcedPattern.ruleId,
      behaviorId: forcedPattern.behaviorId,
      patternIndex: forcedPattern.patternIndex,
      patternCount: forcedPattern.patternCount,
    };
  }

  const behavior = getEnemyBehavior(enemy);
  const phase = getEnemyBehaviorPhase(enemy, behavior);
  const table = phase.actionTable;
  const candidates = table[roll] ?? table[1];
  const chosen = chooseEnemyPattern(enemy, candidates);

  return {
    die: roll,
    actions: chosen.actions,
    source: "table",
    behaviorId: behavior.id,
    phaseId: phase.id,
    phaseLabel: phase.label,
    tableKey: roll,
    patternIndex: chosen.patternIndex,
    patternCount: chosen.patternCount,
  };
}

function getForcedEnemyPattern(enemy) {
  const behavior = getEnemyBehavior(enemy);
  const rules = behavior.forcedRules ?? [];
  const rule = rules.find((item) => item.when(enemy));
  if (!rule) return null;

  return {
    ruleId: rule.id,
    behaviorId: behavior.id,
    ...chooseEnemyPattern(enemy, rule.patterns, rule.id),
  };
}

function getEnemyBehavior(enemy) {
  const behaviorId = enemy?.behaviorId ?? enemy?.id ?? DEFAULT_ENEMY_BEHAVIOR_ID;
  return ENEMY_BEHAVIORS[behaviorId] ?? ENEMY_BEHAVIORS[DEFAULT_ENEMY_BEHAVIOR_ID];
}

function getEnemyBehaviorPhase(enemy, behavior) {
  const phase = behavior.phases?.find((item) => item.when(enemy));
  return phase ?? {
    id: "default",
    label: "通常",
    actionTable: behavior.actionTable,
  };
}

function isEnemyHpAtOrBelow(enemy, ratio) {
  return enemy.hp <= enemy.maxHp * ratio;
}

function hasEnemyStatus(enemy, type) {
  if (!enemy || state.enemy !== enemy) return false;
  return Boolean(state.effects.enemy.statuses[type]);
}

function chooseEnemyPattern(enemy, candidates, scope = "default") {
  const cursorKey = `${scope}IntentCursor`;
  const cursor = enemy[cursorKey] ?? 0;
  const patternIndex = cursor % candidates.length;
  const pattern = candidates[patternIndex];
  enemy[cursorKey] = cursor + 1;
  return {
    actions: normalizeEnemyActionPattern(pattern),
    patternIndex,
    patternCount: candidates.length,
  };
}

function normalizeEnemyActionPattern(pattern) {
  return pattern.map(resolveEnemyActionReference).filter(Boolean);
}

function resolveEnemyActionReference(action) {
  if (typeof action === "string") {
    const defined = ENEMY_ACTIONS[action];
    if (!defined) {
      pushDetailLog("enemy-ai", `未定義の敵行動ID: ${action}`, { actionId: action });
      return null;
    }

    return { id: action, ...defined };
  }

  if (!action || typeof action !== "object") return null;
  return { ...action };
}

function logEnemyIntentDebug(intent) {
  if (!intent) return;
  const source = intent.source === "forced"
    ? `条件:${getEnemyRuleLabel(intent.ruleId)}`
    : `通常表:${intent.tableKey}`;
  const pattern = `${intent.patternIndex + 1}/${intent.patternCount}`;
  const actions = intent.actions.map(formatEnemyActionDebug).join(" -> ");
  pushDetailLog("enemy-ai", `[AI] ${source} / 候補${pattern} / ${actions}`, {
    source: intent.source,
    behaviorId: intent.behaviorId ?? null,
    phaseId: intent.phaseId ?? null,
    phaseLabel: intent.phaseLabel ?? null,
    tableKey: intent.tableKey,
    ruleId: intent.ruleId,
    patternIndex: intent.patternIndex,
    patternCount: intent.patternCount,
    actions: intent.actions.map(describeEnemyActionForLog),
  });
}

function describeEnemyActionForLog(action) {
  return {
    id: action.id ?? null,
    label: getEnemyActionLabel(action),
    description: getEnemyActionDescription(action),
    type: action.type,
    power: action.power ?? null,
    statusType: action.statusType ?? null,
    turns: action.turns ?? null,
    damage: action.damage ?? null,
    focusGain: action.focusGain ?? null,
  };
}

function getEnemyRuleLabel(ruleId) {
  const labels = {
    poisonedGuard: "毒状態",
    chargedFinisher: "溜め最大",
    cursePressure: "呪い圧力",
    lowHpPressure: "HP50%以下",
  };
  return labels[ruleId] ?? ruleId ?? "不明";
}

function formatEnemyActionDebug(action) {
  const label = getEnemyActionLabel(action);
  if (action.type === "attack") return `${label}:${action.power ?? "normal"}`;
  if (action.type === "heavy") return `${label}:${action.power ?? "heavy"}`;
  if (action.type === "guard") return `${label}:${action.power ?? "none"}`;
  if (action.type === "charge") return `${label}+${action.focusGain}`;
  if (isEnemyStatusAction(action)) {
    const statusAction = normalizeEnemyStatusAction(action);
    return `${label}:${getStatusLabel(statusAction.statusType)} ${statusAction.turns}T/${statusAction.damage}`;
  }
  return label;
}

function getEnemyActionLabel(action) {
  return action.label ?? getEnemyActionDefinition(action.id)?.label ?? action.type ?? "不明行動";
}

function getEnemyActionDescription(action) {
  return action.description ?? getEnemyActionDefinition(action.id)?.description ?? "";
}

function getEnemyActionDefinition(actionId) {
  return actionId ? ENEMY_ACTIONS[actionId] : null;
}

function resolveEnemyTurn(narration) {
  const enemy = state.enemy;
  const intent = state.enemyIntent || createEnemyIntent(enemy);

  intent.actions.forEach((action, index) => resolveEnemyAction(enemy, action, narration, index + 1, intent.actions.length));
}

function resolveEnemyAction(enemy, action, narration, index, total) {
  let incoming = 0;
  const prefix = total > 1 ? `敵行動 ${index}/${total}: ` : "敵行動: ";
  let actionLine = "";

  if (action.type === "heavy") {
    incoming = getEnemyActionPower(enemy, action) + state.effects.enemy.charge;
    state.effects.enemy.charge = 0;
    actionLine = `${prefix}${enemy.name}は大振りの一撃を放つ。`;
  } else if (action.type === "charge") {
    state.effects.enemy.charge += action.focusGain;
    actionLine = `${prefix}${enemy.name}は剣を胸元に引き、力を溜めた。`;
  } else if (isEnemyStatusAction(action)) {
    actionLine = resolveEnemyStatusAction(enemy, action, prefix);
  } else if (action.type === "guard") {
    actionLine = `${prefix}${enemy.name}は盾を構え、次の隙をうかがう。`;
    incoming = getEnemyActionPower(enemy, action);
    state.effects.player.block = Math.max(0, state.effects.player.block - (2 + enemy.con));
  } else {
    incoming = getEnemyActionPower(enemy, action);
    actionLine = `${prefix}${enemy.name}の斬撃。`;
  }

  pushLog(actionLine);
  narration.push(actionLine);

  if (incoming <= 0) return;

  const blocked = Math.min(state.effects.player.block, incoming);
  const armorReduction = getIncomingDamageReduction();
  const reducedByEquipment = Math.min(armorReduction, Math.max(0, incoming - blocked));
  const damage = Math.max(0, incoming - blocked - armorReduction);
  state.effects.player.block -= blocked;
  damagePlayer(damage);
  const resultLine = blocked > 0 || reducedByEquipment > 0
    ? `防御と装備で受け止めた。被ダメージ${damage}。`
    : `被ダメージ${damage}。`;
  pushLog(resultLine);
  pushDetailLog("combat", `${enemy.name}: 入力${incoming} - 防御${blocked} - 装備軽減${armorReduction} = 被ダメージ${damage}`, {
    actor: "enemy",
    incoming,
    blocked,
    armorReduction,
    reducedByEquipment,
    damage,
    playerHpAfter: state.player.hp,
  });
  narration.push(resultLine);
}

function isEnemyStatusAction(action) {
  return action.type === "status" || action.type === "poison";
}

function normalizeEnemyStatusAction(action) {
  if (action.type === "poison") {
    return {
      ...action,
      type: "status",
      statusType: "poison",
    };
  }

  return {
    chance: 1,
    damage: 1,
    turns: 1,
    ...action,
  };
}

function resolveEnemyStatusAction(enemy, action, prefix) {
  const statusAction = normalizeEnemyStatusAction(action);
  const statusType = statusAction.statusType;
  const statusName = getStatusLabel(statusType);
  const effectiveChance = getPlayerStatusApplyChance(statusType, statusAction.chance ?? 1);
  const adjusted = adjustPlayerStatusByEquipment(statusType, statusAction.turns, statusAction.damage);
  const chancePassed = rollChance(effectiveChance);
  const applied = chancePassed && applyPlayerStatus(statusType, statusAction.turns, statusAction.damage);

  pushDetailLog("status", `${enemy.name}: ${statusName}付与率${formatPercent(effectiveChance)} / ${chancePassed ? "判定成功" : "判定失敗"} / ${statusAction.turns}T ${statusAction.damage} -> ${adjusted.turns}T ${adjusted.damage}`, {
    actor: "enemy",
    target: "player",
    statusType,
    baseChance: statusAction.chance ?? 1,
    effectiveChance,
    chancePassed,
    applied,
    baseTurns: statusAction.turns,
    baseDamage: statusAction.damage,
    adjusted,
  });

  if (applied) {
    return `${prefix}${enemy.name}の${getEnemyStatusActionName(statusAction)}。${statusName}を受けた。`;
  }

  return `${prefix}${enemy.name}の${getEnemyStatusActionName(statusAction)}。${statusName}は広がらなかった。`;
}

function getEnemyStatusActionName(action) {
  const names = {
    poison: "毒刃",
    burn: "火の粉",
  };
  return action.name ?? action.label ?? names[action.statusType] ?? `${getStatusLabel(action.statusType)}攻撃`;
}

function getIncomingDamageReduction() {
  const equipmentReduction = getEquippedItems().reduce(
    (total, item) => total + (item.damageReduction ?? 0),
    0
  );
  const effectReduction = getEquipmentEffects().reduce(
    (total, effect) => total + (effect.incomingDamageReduction ?? 0),
    0
  );
  return Math.max(0, Math.max(equipmentReduction, effectReduction) + getModifierTotal("incomingDamageReduction"));
}

function applyPlayerStatus(type, turns, damage) {
  const adjusted = adjustPlayerStatusByEquipment(type, turns, damage);
  if (adjusted.turns <= 0 || adjusted.damage <= 0) {
    pushLog(`${getStatusLabel(type)}を装備効果で防いだ。`);
    return false;
  }

  applyStatus(state.effects.player.statuses, type, adjusted);
  return true;
}

function canApplyStatusToPlayer(type, baseChance = 1) {
  return rollChance(getPlayerStatusApplyChance(type, baseChance));
}

function getPlayerStatusApplyChance(type, baseChance = 1) {
  return baseChance * getEquipmentStatusResistance(type).chanceMultiplier;
}

function adjustPlayerStatusByEquipment(type, turns, damage) {
  const resistance = getEquipmentStatusResistance(type);
  const adjustedTurns = Math.round(turns * resistance.turnsMultiplier);
  const adjustedDamage = Math.round(damage * resistance.damageMultiplier);
  return {
    turns: adjustedTurns <= 0 ? 0 : Math.max(1, adjustedTurns),
    damage: adjustedDamage <= 0 ? 0 : Math.max(1, adjustedDamage),
  };
}

function applyEnemyStatus(type, turns, damage) {
  const adjusted = adjustStatusForResistance(state.enemy, type, { turns, damage });
  if (!adjusted) return false;
  applyStatus(state.effects.enemy.statuses, type, adjusted);
  return true;
}

function canApplyStatusToEnemy(enemy, type, baseChance) {
  return rollChance(getEnemyStatusApplyChance(enemy, type, baseChance));
}

function getEnemyStatusApplyChance(enemy, type, baseChance = 1) {
  return baseChance * getStatusResistance(enemy, type).chanceMultiplier;
}

function adjustStatusForResistance(enemy, type, values) {
  const resistance = getStatusResistance(enemy, type);
  const turns = Math.max(0, Math.round((values.turns ?? 0) * resistance.turnsMultiplier));
  const damage = Math.max(0, Math.round((values.damage ?? 0) * resistance.damageMultiplier));

  if (turns <= 0 || damage <= 0) return null;

  return { turns, damage };
}

function getStatusResistance(enemy, type) {
  return {
    ...DEFAULT_STATUS_RESISTANCE,
    ...(enemy?.statusResistances?.[type] ?? {}),
  };
}

function applyStatus(statuses, type, values) {
  const definition = STATUS_DEFINITIONS[type];
  if (!definition) return;

  const current = statuses[type];
  statuses[type] = {
    type,
    turns: definition.merge === "max" ? Math.max(current?.turns ?? 0, values.turns ?? 0) : values.turns ?? current?.turns ?? 0,
    damage: definition.merge === "max" ? Math.max(current?.damage ?? 0, values.damage ?? 0) : values.damage ?? current?.damage ?? 0,
  };
}

function resolveEndOfTurnStatuses(narration) {
  resolveStatuses("enemy", state.enemy, state.effects.enemy.statuses, narration, "endOfTurn");
  resolveStatuses("player", state.player, state.effects.player.statuses, narration, "endOfTurn");
}

function resolveStatuses(targetType, target, statuses, narration, timing) {
  Object.entries(statuses).forEach(([type, status]) => {
    const definition = STATUS_DEFINITIONS[type];
    if (!definition || definition.tickTiming !== timing || !status || target.hp <= 0) return;

    const effectText = definition.tick({ targetType, target, status });
    status.turns -= 1;
    const line = `${definition.label}。${effectText}残り${status.turns}ターン。`;
    pushLog(line);
    narration.push(line);

    if (status.turns <= 0) {
      delete statuses[type];
      const clearLine = definition.endText({ targetType, target, status });
      pushLog(clearLine);
      narration.push(clearLine);
    }
  });
}

function getStatusTargetName(targetType, target) {
  return targetType === "player" ? "あなた" : target.name;
}

function clearStatus(statuses, type) {
  if (!statuses[type]) return false;
  delete statuses[type];
  return true;
}

function formatStatusList(statuses) {
  return getStatusDisplayItems(statuses).map(formatEffectDisplayItem);
}

function getStatusDisplayItems(statuses) {
  return Object.entries(statuses)
    .map(([type, status]) => createStatusDisplayItem(type, status))
    .filter(Boolean);
}

function createStatusDisplayItem(type, status) {
  const definition = STATUS_DEFINITIONS[type];
  if (!definition) return null;

  return {
    id: type,
    label: definition.label,
    value: `${status.turns}T / ${status.damage}ダメージ`,
    description: definition.description,
  };
}

function createEffectDisplayItem(id, rawValue) {
  const definition = EFFECT_DISPLAY_DEFINITIONS[id];
  if (!definition || !rawValue) return null;
  const value = id === "curse"
    ? `${rawValue}（最大HP -${getCurseHpPenalty()}）`
    : definition.format(rawValue);

  return {
    id,
    label: definition.label,
    value,
    description: definition.description,
  };
}

function getPlayerEffectDisplayItems() {
  const items = [
    ...getStatusDisplayItems(state.effects.player.statuses),
    createEffectDisplayItem("block", state.effects.player.block),
    createEffectDisplayItem("powerBonus", state.effects.player.powerBonus),
    createEffectDisplayItem("curse", state.player.curse),
  ];

  return items.filter(Boolean);
}

function getEnemyEffectDisplayItems() {
  const items = [
    ...getStatusDisplayItems(state.effects.enemy.statuses),
    createEffectDisplayItem("charge", state.effects.enemy.charge),
  ];

  return items.filter(Boolean);
}

function formatEffectDisplayList(items) {
  return items.map(formatEffectDisplayItem);
}

function formatEffectDisplayItem(item) {
  return `${item.label} ${item.value}`;
}

function getEnemyActionPower(enemy, action) {
  if (action.power === "none") return 0;
  if (action.power === "weak") return Math.max(1, enemy.str - 1);
  if (action.power === "heavy") return 5 + enemy.str;
  return 2 + enemy.str;
}

function finishBattle() {
  state.stats.enemiesDefeated += 1;
  if (state.effects.player.statuses.poison) {
    state.stats.victoriesWhilePoisoned += 1;
  }
  addRunProgress(1);

  if (!state.enemy.boss) {
    prepareLevelUp();
    renderLevelUpChoice();
    return;
  }

  renderEnding();
}

function equipItem(slot, item) {
  const normalizedSlot = normalizeEquipmentSlot(slot ?? item.slot);
  const normalizedItem = normalizeEquipmentItem(item);
  const equipment = getPlayerEquipment();
  const previous = equipment[normalizedSlot];
  equipment[normalizedSlot] = normalizedItem;
  recordEquipmentChange(normalizedSlot, normalizedItem);
  item = normalizedItem;
  clampPlayerHpToRecoverableMax();
  pushLog(`装備更新: ${previous.name}を失い、${item.name}を装備した。`);
  pushLog(`${item.name}: ${formatEquipmentEffects(item)}。`);
}

function formatWeaponType(item) {
  if (item.slot !== "weapon") return "武器種なし";
  return `武器種 ${getWeaponTypeLabel(item.weaponType)}`;
}

function getWeaponTypeLabel(weaponType) {
  return WEAPON_TYPE_LABELS[weaponType] ?? "未分類";
}

function formatWeaponDamageBonuses(weapon) {
  const bonuses = Object.entries(getEquipmentTaggedDamageBonusesForItem(weapon))
    .filter(([, value]) => value !== 0)
    .map(([tag, value]) => `${getActionTagLabel(tag)} +${value}`);
  return bonuses.length ? `攻撃補正: ${bonuses.join(" / ")}。` : "攻撃補正: なし。";
}

function formatEquipmentEffects(item) {
  const lines = [];
  if (item.slot === "weapon" && item.dice) lines.push(`出目: ${item.dice}`);
  if (item.slot === "weapon") lines.push(formatWeaponType(item));
  if (item.slot === "gear" && item.gearType) lines.push(`装具種: ${item.gearType}`);
  const effectLineStart = lines.length;
  const damageReduction = item.effects?.incomingDamageReduction ?? item.damageReduction ?? 0;
  if (damageReduction) lines.push(`物理軽減: ${damageReduction}`);
  if (item.effects?.maxHpBonus) lines.push(`最大HP: ${formatSignedValue(item.effects.maxHpBonus)}`);
  if (item.effects?.itemSlotBonus) lines.push(`アイテム枠: ${formatSignedValue(item.effects.itemSlotBonus)}`);
  if (item.effects?.diceBonuses?.total) lines.push(`出目補正: ${formatSignedValue(item.effects.diceBonuses.total)}`);

  const damageBonuses = Object.entries(getEquipmentTaggedDamageBonusesForItem(item))
    .filter(([, value]) => value !== 0)
    .map(([tag, value]) => `${getActionTagLabel(tag)} +${value}`);
  if (damageBonuses.length) lines.push(`攻撃補正: ${damageBonuses.join(" / ")}`);

  const statBonusLines = Object.entries(item.effects?.statBonuses ?? {})
    .filter(([, value]) => value !== 0)
    .map(([stat, value]) => `${stat.toUpperCase()} ${formatSignedValue(value)}`);
  if (statBonusLines.length) lines.push(`能力補正: ${statBonusLines.join(" / ")}`);

  const modifierLines = Object.entries(getEquipmentModifiersForItem(item))
    .filter(([, value]) => value !== 0)
    .map(([key, value]) => `${getModifierLabel(key)} ${value > 0 ? "+" : ""}${value}`);
  if (modifierLines.length) lines.push(`常時効果: ${modifierLines.join(" / ")}`);

  const explorationLines = Object.entries(item.effects?.explorationCheckBonuses ?? {})
    .filter(([, value]) => value !== 0)
    .map(([stat, value]) => `${stat === "all" ? "全判定" : stat.toUpperCase()} ${formatSignedValue(value)}`);
  if (explorationLines.length) lines.push(`探索補助: ${explorationLines.join(" / ")}`);

  const itemBonusLines = formatEquipmentItemEffectBonuses(item);
  if (itemBonusLines.length) lines.push(`アイテム強化: ${itemBonusLines.join(" / ")}`);

  const resistanceLines = formatEquipmentStatusResistances(item);
  if (resistanceLines.length) lines.push(`耐性: ${resistanceLines.join(" / ")}`);

  if (item.slot === "gear" && lines.length === effectLineStart) lines.push("特殊効果なし");

  return lines.length ? lines.join(" / ") : "特殊効果なし";
}

function getEquipmentTaggedDamageBonusesForItem(item) {
  return sumTaggedBonuses([item.damageBonuses, item.effects?.taggedDamageBonuses]);
}

function getEquipmentModifiersForItem(item) {
  return sumModifiers([item.modifiers, item.effects?.modifierBonuses]);
}

function formatEquipmentItemEffectBonuses(item) {
  return Object.entries(item.effects?.itemEffectBonuses ?? {})
    .filter(([, value]) => value !== 0)
    .map(([key, value]) => `${getItemEffectLabel(key)} ${value > 0 ? "+" : ""}${value}`);
}

function formatEquipmentStatusResistances(item) {
  return Object.entries(item.effects?.statusResistances ?? {})
    .map(([type, resistance]) => formatStatusResistance(type, resistance));
}

function formatStatusResistance(type, resistance) {
  const details = [];
  if (resistance.chanceMultiplier !== undefined) details.push(`付与率${formatPercent(resistance.chanceMultiplier)}`);
  if (resistance.turnsMultiplier !== undefined) details.push(`持続${formatPercent(resistance.turnsMultiplier)}`);
  if (resistance.damageMultiplier !== undefined) details.push(`威力${formatPercent(resistance.damageMultiplier)}`);
  return `${getStatusLabel(type)} ${details.join("/")}`;
}

function formatSignedValue(value) {
  return `${value > 0 ? "+" : ""}${value}`;
}

function getEquipmentSlotLabel(slot) {
  const normalizedSlot = normalizeEquipmentSlot(slot);
  const labels = {
    gear: "装具",
    weapon: "武器",
    armor: "防具",
    accessory: "装飾",
  };
  return labels[normalizedSlot] ?? normalizedSlot;
}

function formatEquipmentSummary() {
  const equipment = getPlayerEquipment();
  if (!equipment) return "未装備";
  return "確認";
}

function formatEquipmentDetailLines() {
  const equipment = getPlayerEquipment();
  if (!equipment) return ["装備なし"];

  return [
    `武器: ${equipment.weapon.name}\n武器種: ${getWeaponTypeLabel(equipment.weapon.weaponType)} / 出目: ${equipment.weapon.dice ?? "不明"}`,
    `装具: ${equipment.gear.name}\n装具種: ${equipment.gear.gearType ?? "不明"} / 効果: ${formatGearEffectSummary(equipment.gear)}`,
  ];
}

function formatGearEffectSummary(gear) {
  const effectLines = formatEquipmentEffects(gear)
    .split(" / ")
    .filter((line) => !line.startsWith("装具種:"));
  return effectLines.length ? effectLines.join(" / ") : "特殊効果なし";
}

function toggleRunInfoPanel() {
  if (!state.player) return;
  state.runInfoPanelOpen = !state.runInfoPanelOpen;
  renderRunInfoPanel();
  renderShared();
}

function closeRunInfoPanel() {
  if (!state.runInfoPanelOpen) return;
  state.runInfoPanelOpen = false;
  renderShared();
}

function renderRunInfoPanel() {
  if (!els.runInfoPanel || !els.runInfoContent) return;

  const showPanel = Boolean(state.player && state.runInfoPanelOpen && !isExpandedMenuMode());
  els.runInfoPanel.hidden = !showPanel;
  if (!showPanel) return;

  const sections = [
    createRunInfoSection("ステータス", getRunInfoStatLines()),
    createRunInfoSection("装備", formatEquipmentDetailLines()),
    createRunInfoSection("習得済み技", getRunInfoSkillLines()),
  ];

  els.runInfoContent.innerHTML = "";
  sections.forEach((section) => els.runInfoContent.append(section));
}

function createRunInfoSection(title, lines) {
  const section = document.createElement("section");
  section.className = "run-info-section";

  const heading = document.createElement("h3");
  heading.textContent = title;
  section.append(heading);

  const list = document.createElement("div");
  list.className = "run-info-lines";
  lines.forEach((line) => {
    const item = document.createElement("p");
    item.textContent = line;
    list.append(item);
  });
  section.append(list);

  return section;
}

function getRunInfoStatLines() {
  const player = state.player;
  if (!player) return ["ステータスなし"];

  const statLine = PRIMARY_STATS.map((stat) => `${stat.toUpperCase()} ${getPlayerStat(stat)}`).join(" / ");
  const cursePenalty = getCurseHpPenalty();
  return [
    `HP ${player.hp}/${getRecoverableMaxHp()}${cursePenalty ? `（最大 ${getEffectiveMaxHp()}）` : ""} / 呪い ${player.curse}${cursePenalty ? `（最大HP -${cursePenalty}）` : ""}`,
    statLine,
    `出目 ${formatEquippedDice()} / 行動上限 ${getMaxActionsPerTurn()}`,
  ];
}

function formatEquippedDice() {
  return getPlayerEquipment()?.weapon?.dice ?? "不明";
}

function getRunInfoSkillLines() {
  const learnedSkills = getLearnedSkillDefinitions();
  if (learnedSkills.length === 0) return ["追加技なし"];
  return learnedSkills.map(formatLearnedSkillLine);
}

function getModifierLabel(key) {
  const labels = {
    maxActionsPerTurn: "行動上限",
    curseHpPenaltyPerCurse: "呪いHP減少",
    incomingDamageReduction: "被ダメージ軽減",
  };
  return labels[key] ?? key;
}

function getItemEffectLabel(key) {
  const labels = {
    potionHeal: "薬瓶回復",
  };
  return labels[key] ?? key;
}

function getActionTagLabel(tag) {
  return ACTION_TAG_LABELS[tag] ?? tag;
}

function renderEquipmentChoice() {
  renderEquipmentRewardChoice(EQUIPMENT_REWARD_SETS.knightSpoils);
}

function renderEquipmentRewardSequence(setIds, onComplete) {
  const [setId, ...remainingSetIds] = setIds;
  const rewardSet = EQUIPMENT_REWARD_SETS[setId];

  if (!rewardSet) {
    pushLog(`不明な装備報酬: ${setId}`);
    if (remainingSetIds.length > 0) {
      renderEquipmentRewardSequence(remainingSetIds, onComplete);
      return;
    }

    onComplete();
    return;
  }

  renderEquipmentRewardChoice({
    ...rewardSet,
    onComplete: () => {
      if (remainingSetIds.length > 0) {
        renderEquipmentRewardSequence(remainingSetIds, onComplete);
        return;
      }

      onComplete();
    },
  });
}

function renderEquipmentRewardChoice(rewardSet) {
  state.mode = "equipmentChoice";
  state.enemy = null;
  state.queue = [];
  state.activeCommandCategory = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  state.enemyIntent = null;
  state.enemySlots = [];

  setBackdrop("ruins");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = rewardSet.notice;
  els.speakerName.textContent = rewardSet.title;
  els.storyText.textContent = rewardSet.text;
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";

  rewardSet.options.forEach((rewardItem) => {
    const item = normalizeEquipmentItem(rewardItem);
    const button = createButton(`${item.name}を装備する`, "choice-button", () => {
      equipItem(item.slot, item);
      rewardSet.onComplete();
    });
    setHoverHelp(button, formatEquipmentRewardHelp(item), () => {
      els.storyText.textContent = rewardSet.text;
    });
    els.choiceArea.append(button);
  });

  els.choiceArea.append(
    createButton(rewardSet.skipLabel, "choice-button", () => {
      pushLog(rewardSet.skipLog);
      rewardSet.onComplete();
    })
  );

  renderShared();
}

function formatEquipmentRewardHelp(item) {
  const normalizedItem = normalizeEquipmentItem(item);
  const slot = normalizeEquipmentSlot(normalizedItem.slot);
  const current = getPlayerEquipment()?.[slot];
  const comparisonLines = current ? formatEquipmentComparisonLines(current, normalizedItem) : [];
  return [
    `${getEquipmentSlotLabel(slot)}: ${normalizedItem.name}`,
    formatEquipmentEffects(normalizedItem),
    current ? `現在: ${current.name}` : "",
    current ? `現在効果: ${formatEquipmentEffects(current)}` : "",
    comparisonLines.length ? `比較:\n${comparisonLines.join("\n")}` : current ? "比較: 変化なし" : "",
    "装備すると同じ枠の現在装備は失われます。",
  ]
    .filter(Boolean)
    .join("\n");
}

function formatEquipmentComparisonLines(current, candidate) {
  const currentStats = collectEquipmentComparisonStats(current);
  const candidateStats = collectEquipmentComparisonStats(candidate);
  const keys = [
    ...candidateStats.order,
    ...currentStats.order.filter((key) => !candidateStats.values.has(key)),
  ];

  return keys
    .map((key) => formatEquipmentComparisonLine(key, currentStats.values.get(key), candidateStats.values.get(key)))
    .filter(Boolean);
}

function collectEquipmentComparisonStats(item) {
  const values = new Map();
  const order = [];
  const add = (key, label, value, type = "number") => {
    if (value === undefined || value === null || value === 0 || value === "") return;
    values.set(key, { label, value, type });
    order.push(key);
  };

  if (item.slot === "weapon") {
    add("dice", "出目", item.dice, "text");
    add("weaponType", "武器種", getWeaponTypeLabel(item.weaponType), "text");
  }

  add("incomingDamageReduction", "被ダメージ軽減", item.effects?.incomingDamageReduction ?? item.damageReduction ?? 0);
  add("maxHpBonus", "最大HP", item.effects?.maxHpBonus ?? 0);
  add("itemSlotBonus", "アイテム枠", item.effects?.itemSlotBonus ?? 0);
  add("diceTotalBonus", "出目補正", item.effects?.diceBonuses?.total ?? 0);

  Object.entries(getEquipmentTaggedDamageBonusesForItem(item)).forEach(([tag, value]) => {
    add(`damage:${tag}`, `攻撃補正 ${getActionTagLabel(tag)}`, value);
  });

  Object.entries(item.effects?.statBonuses ?? {}).forEach(([stat, value]) => {
    add(`stat:${stat}`, `${stat.toUpperCase()}補正`, value);
  });

  Object.entries(getEquipmentModifiersForItem(item)).forEach(([key, value]) => {
    add(`modifier:${key}`, getModifierLabel(key), value);
  });

  Object.entries(item.effects?.explorationCheckBonuses ?? {}).forEach(([stat, value]) => {
    add(`exploration:${stat}`, `探索 ${stat === "all" ? "全判定" : stat.toUpperCase()}`, value);
  });

  Object.entries(item.effects?.itemEffectBonuses ?? {}).forEach(([key, value]) => {
    add(`itemEffect:${key}`, getItemEffectLabel(key), value);
  });

  Object.entries(item.effects?.statusResistances ?? {}).forEach(([type, resistance]) => {
    if (resistance.chanceMultiplier !== undefined) add(`status:${type}:chance`, `${getStatusLabel(type)}付与率`, resistance.chanceMultiplier, "percent");
    if (resistance.turnsMultiplier !== undefined) add(`status:${type}:turns`, `${getStatusLabel(type)}持続`, resistance.turnsMultiplier, "percent");
    if (resistance.damageMultiplier !== undefined) add(`status:${type}:damage`, `${getStatusLabel(type)}威力`, resistance.damageMultiplier, "percent");
  });

  return { values, order };
}

function formatEquipmentComparisonLine(key, current, candidate) {
  if (!current && !candidate) return "";
  const source = candidate ?? current;

  if (source.type === "text") {
    const currentValue = current?.value ?? "";
    const candidateValue = candidate?.value ?? "";
    if (currentValue === candidateValue) return "";
    return `${source.label}: ${currentValue || "なし"} → ${candidateValue || "なし"}`;
  }

  const emptyValue = source.type === "percent" ? 1 : 0;
  const currentValue = current?.value ?? emptyValue;
  const candidateValue = candidate?.value ?? emptyValue;

  if (currentValue === candidateValue) return "";

  const delta = candidateValue - currentValue;
  const formatter = source.type === "percent" ? formatPercent : formatSignedValue;
  const deltaText = source.type === "percent" ? `${delta > 0 ? "+" : ""}${Math.round(delta * 100)}%` : formatSignedValue(delta);
  return `${source.label}: ${formatter(currentValue)} → ${formatter(candidateValue)} (${deltaText})`;
}

function prepareLevelUp() {
  const player = state.player;
  const statGains = Object.fromEntries(PRIMARY_STATS.map((stat) => [stat, 1]));

  Object.entries(statGains).forEach(([stat, gain]) => {
    player[stat] += gain;
  });

  pushLog("勝利。レベルアップ: STR/CON/DEX/INT/POW/LUCK がすべて +1。");

  state.pendingLevelUp = {
    statGains,
  };
}

function renderLevelUpChoice() {
  state.mode = "levelUp";
  state.enemy = null;
  state.queue = [];
  state.activeCommandCategory = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  state.enemyIntent = null;
  state.enemySlots = [];

  setBackdrop("ruins");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = "LEVEL UP";
  els.speakerName.textContent = "成長";
  els.storyText.textContent =
    "戦いを越えた経験が身体に沈む。追加で成長させるステータスを1つ選んでください。選んだステータスはさらに+1されます。";
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";

  PRIMARY_STATS.forEach((stat) => {
    const button = createButton(`${stat.toUpperCase()}を伸ばす`, "choice-button", () => {
      applyChosenStatGrowth(stat);
    });
    els.choiceArea.append(button);
  });

  renderShared();
}

function applyChosenStatGrowth(stat) {
  const bonusGain = 1;
  const before = state.player[stat];
  const maxHpBefore = state.player.maxHp;
  state.player[stat] += bonusGain;
  const after = state.player[stat];
  const conGainThisLevel = state.pendingLevelUp.statGains.con + (stat === "con" ? bonusGain : 0);
  const maxHpAfter = calculatePlayerMaxHpFromCon(state.player.con);
  const hpGain = maxHpAfter - maxHpBefore;
  state.player.maxHp = maxHpAfter;
  if (hpGain > 0) healPlayer(hpGain);

  pushLog(`${stat.toUpperCase()}が${bonusGain}成長した。${hpGain > 0 ? "最大HPも上昇した。" : ""}`);
  pushDetailLog("level-up", `追加成長 ${stat.toUpperCase()}: 固定+${bonusGain}。${before} -> ${after}。`, {
    stat,
    amount: bonusGain,
    before,
    after,
  });
  pushDetailLog("level-up", `最大HP再計算: CON ${state.player.con} * ${PLAYER_HP_PER_CON} = ${maxHpAfter}（変化 ${formatSignedValue(hpGain)}）。`, {
    conGainThisLevel,
    hpGain,
    maxHpBefore,
    maxHpAfter,
  });
  state.pendingLevelUp = null;
  if (getLearnableSkills().length > 0) {
    renderSkillLearnChoice();
    return;
  }

  continueAfterLevelUp();
}

function getLearnableSkills() {
  return Object.values(SKILL_DEFINITIONS).filter((skill) => hasLearnableSkill(skill.id));
}

function renderExplorationSkillLearn(nextDestination) {
  const learnableSkills = getLearnableSkills();
  if (learnableSkills.length === 0) {
    renderExplorationSkillLearnEmpty(nextDestination);
    return;
  }

  state.pendingSkillLearnReturn = {
    destination: nextDestination,
    message: "灰の休所で沈めた呼吸が、身体の奥に新しい動きとして残った。",
  };
  state.pendingSkillLearnContext = {
    speaker: "灰の休所",
    notice: "SKILL",
    text: "呼吸を沈めたことで、身体の奥に眠っていた動きがひとつ形を取る。習得する技を選んでください。",
  };
  state.pendingSkillLearnChoices = sampleUniqueItems(learnableSkills, 3);
  renderSkillLearnChoice();
}

function renderExplorationSkillLearnEmpty(nextDestination) {
  state.mode = "scene";
  state.pendingExploration = null;
  state.pendingSkillLearnChoices = [];
  state.pendingSkillLearnReturn = null;
  state.pendingSkillLearnContext = null;

  setBackdrop("ruins");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = "REST";
  els.speakerName.textContent = "灰の休所";
  els.storyText.textContent = [
    "灰の上で呼吸を沈める。",
    "しかし、今の身体に新しく掴める技はなかった。",
    "息だけが静かに整い、洞窟の奥へ進む準備ができる。",
  ].join("\n");
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  els.choiceArea.append(createButton("先へ進む...", "choice-button", () => goToDestination(nextDestination)));
  renderShared();
}

function hasLearnableSkill(skillId) {
  return getSkillState(skillId) === "unlocked";
}

function renderSkillLearnChoice() {
  const candidates = state.pendingSkillLearnChoices.length > 0
    ? state.pendingSkillLearnChoices
    : getSkillLearnChoices();
  if (candidates.length === 0) {
    continueAfterLevelUp();
    return;
  }
  state.pendingSkillLearnChoices = candidates;

  state.mode = "skillLearn";
  state.enemy = null;
  state.queue = [];
  state.activeCommandCategory = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  state.enemyIntent = null;
  state.enemySlots = [];

  setBackdrop("ruins");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = state.pendingSkillLearnContext?.notice ?? "SKILL";
  els.speakerName.textContent = state.pendingSkillLearnContext?.speaker ?? "技の習得";
  renderSkillLearnText();
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  candidates.forEach((skill) => {
    const button = createButton(formatSkillLearnButtonLabel(skill), "choice-button", () => learnSkill(skill.id));
    setHoverHelp(button, formatSkillLearnHelp(skill), renderSkillLearnText);
    els.choiceArea.append(button);
  });
  els.commandArea.append(createButton("習得済み技を確認", "command-button", renderLearnedSkillList));
  renderShared();
}

function getSkillLearnChoices() {
  return sampleUniqueItems(getLearnableSkills(), 3);
}

function sampleUniqueItems(items, count) {
  const pool = [...items];
  const picked = [];
  while (pool.length > 0 && picked.length < count) {
    const index = randomInt(0, pool.length - 1);
    picked.push(pool.splice(index, 1)[0]);
  }
  return picked;
}

function renderSkillLearnText() {
  els.storyText.textContent = state.pendingSkillLearnContext?.text
    ?? "レベルアップにより、新しい技を1つ習得できます。三つの候補から選んでください。";
}

function renderLearnedSkillList() {
  const learnedSkills = getLearnedSkillDefinitions();
  const lines = learnedSkills.length
    ? learnedSkills.map(formatLearnedSkillLine)
    : ["現在習得している追加技はありません。"];
  els.storyText.textContent = ["現在の習得技", ...lines].join("\n");
}

function getLearnedSkillDefinitions() {
  return (state.player?.learnedSkills ?? [])
    .map((skillId) => SKILL_DEFINITIONS[skillId])
    .filter(Boolean);
}

function formatLearnedSkillLine(skill) {
  const action = ACTIONS[skill.actionId];
  if (!action) return `・${skill.label}`;
  return `・${skill.label} / ${formatSkillShortSummary(skill)}`;
}

function formatSkillLearnButtonLabel(skill) {
  return `${skill.label}を習得する / ${formatSkillShortSummary(skill)}`;
}

function formatSkillShortSummary(skill) {
  const action = ACTIONS[skill.actionId];
  if (!action) return getSkillBranchLabel(skill.tree?.branch);
  return [
    getSkillBranchLabel(skill.tree?.branch),
    `コスト${action.cost}`,
    formatActionEffectDetail(action),
  ].filter(Boolean).join(" / ");
}

function formatSkillLearnHelp(skill) {
  const action = ACTIONS[skill.actionId];
  const actionLine = action
    ? [
      `コスト: ${action.cost}`,
      `効果: ${formatActionEffectDetail(action)}`,
      action.tags?.length ? `タグ: ${action.tags.map((tag) => ACTION_TAG_LABELS[tag] ?? tag).join(" / ")}` : "",
      action.description,
    ].filter(Boolean).join("\n")
    : "";
  const treeLine = formatSkillTreeLine(skill);
  return `${skill.label}\n状態: ${getSkillStateLabel(skill.id)}\n${skill.description}${treeLine ? `\n${treeLine}` : ""}${actionLine ? `\n${actionLine}` : ""}`;
}

function learnSkill(skillId) {
  if (!hasLearnableSkill(skillId)) {
    continueAfterLevelUp();
    return;
  }

  const skill = SKILL_DEFINITIONS[skillId];
  state.player.learnedSkills.push(skillId);
  state.pendingSkillLearnChoices = [];
  recordSkillLearned(skillId);
  pushLog(`${skill.label}を習得した。`);
  renderSkillLearnConfirmation(skillId);
}

function renderSkillLearnConfirmation(skillId) {
  const skill = SKILL_DEFINITIONS[skillId];
  state.mode = "skillLearnConfirm";
  state.enemy = null;
  state.queue = [];
  state.activeCommandCategory = null;
  state.rolled = false;
  state.die = null;
  state.diceRemaining = 0;
  state.enemyIntent = null;
  state.enemySlots = [];

  setBackdrop("ruins");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = "SKILL";
  els.speakerName.textContent = "技の習得";
  els.storyText.textContent = formatSkillLearnConfirmationText(skill);
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  els.choiceArea.append(createButton("先へ進む", "choice-button", continueAfterLevelUp));
  renderShared();
}

function formatSkillLearnConfirmationText(skill) {
  const action = ACTIONS[skill.actionId];
  const lines = [
    `${skill.label}を習得した。`,
    skill.description,
  ];

  if (action) {
    lines.push(`${getCommandCategoryLabel(action.category)} / コスト${action.cost}`);
  }

  lines.push("クリックで先へ進みます。");
  return lines.join("\n");
}

function continueAfterLevelUp() {
  if (state.pendingSkillLearnReturn) {
    const { destination, message } = state.pendingSkillLearnReturn;
    state.pendingSkillLearnReturn = null;
    state.pendingSkillLearnContext = null;
    state.pendingSkillLearnChoices = [];
    if (SCENES.some((scene) => scene.id === destination)) {
      renderScene(destination, message);
      return;
    }
    goToDestination(destination);
    return;
  }

  const next = state.pendingAfterBattle ?? "chapel";
  state.pendingAfterBattle = null;
  state.pendingSkillLearnContext = null;
  state.pendingSkillLearnChoices = [];

  if (SCENES.some((scene) => scene.id === next)) {
    renderScene(next, "戦いの記憶が灰のように沈み、道が開いた。");
    return;
  }

  goToDestination(next);
}

function canUsePotionNow() {
  return canUseItemNow("potion");
}

function canUseItemNow(itemId) {
  if (state.pendingCombatText) return false;
  const effects = getItemEffects(itemId);
  if (effects.battleOnly) return state.mode === "battle";
  return state.mode === "scene" || state.mode === "battle";
}

function useItem(itemId) {
  if (itemId === "potion") {
    usePotion();
    return;
  }

  if (itemId === "fireOil") {
    useFireOil();
    return;
  }

  if (itemId === "antidote") {
    useAntidote();
    return;
  }

  if (itemId === "holyWater") {
    useHolyWater();
    return;
  }

  const item = ITEMS[itemId];
  if (item) {
    pushLog(`${item.name}は今は使えない。`);
    renderShared();
  }
}

function usePotion() {
  if (!canUsePotionNow()) {
    pushLog("今は薬瓶を使えない。");
    renderShared();
    return;
  }

  if (getItemCount("potion") <= 0) {
    pushLog("薬瓶を持っていない。");
    renderShared();
    return;
  }

  if (state.player.hp >= getRecoverableMaxHp()) {
    pushLog("HPはすでに満タン。薬瓶は使わなかった。");
    renderShared();
    return;
  }

  const before = state.player.hp;
  spendItem("potion");
  recordItemUse("potion");
  const healAmount = getItemHealAmount("potion");
  healPlayer(healAmount);
  const healed = state.player.hp - before;
  pushDetailLog("item", `薬瓶: 回復量${healAmount} / 実回復${healed}`, {
    itemId: "potion",
    healAmount,
    healed,
    hpAfter: state.player.hp,
  });
  pushLog(`薬瓶を使った。HP +${healed}。薬瓶 ${getItemCount("potion")}個 / 所持 ${getTotalItemCount()}/${getItemSlotLimit()}枠。`);
  renderShared();
}

function useFireOil() {
  if (!canUseItemNow("fireOil")) {
    pushLog("火付け油は戦闘中だけ使える。");
    renderShared();
    return;
  }

  if (getItemCount("fireOil") <= 0) {
    pushLog("火付け油を持っていない。");
    renderShared();
    return;
  }

  spendItem("fireOil");
  recordItemUse("fireOil");
  const powerBonus = getItemPowerBonus("fireOil");
  state.effects.player.powerBonus += powerBonus;
  pushDetailLog("item", `火付け油: 一時威力 +${powerBonus}`, {
    itemId: "fireOil",
    powerBonus,
    currentPowerBonus: state.effects.player.powerBonus,
  });
  pushLog(`火付け油を使った。次の攻撃か魔法の威力 +${powerBonus}。火付け油 ${getItemCount("fireOil")}個 / 所持 ${getTotalItemCount()}/${getItemSlotLimit()}枠。`);
  renderShared();
}

function useAntidote() {
  if (!canUseItemNow("antidote")) {
    pushLog("今は解毒薬を使えない。");
    renderShared();
    return;
  }

  if (getItemCount("antidote") <= 0) {
    pushLog("解毒薬を持っていない。");
    renderShared();
    return;
  }

  const statuses = getItemClearedStatuses("antidote");
  const activeStatuses = statuses.filter((type) => state.effects.player.statuses[type]);
  if (activeStatuses.length === 0) {
    pushLog("毒を受けていない。解毒薬は使わなかった。");
    renderShared();
    return;
  }

  spendItem("antidote");
  recordItemUse("antidote");
  activeStatuses.forEach((type) => clearStatus(state.effects.player.statuses, type));
  pushDetailLog("item", `解毒薬: ${activeStatuses.map(getStatusLabel).join(" / ")}を解除`, {
    itemId: "antidote",
    clearedStatuses: activeStatuses,
  });
  pushLog(`解毒薬を使った。毒が消えた。解毒薬 ${getItemCount("antidote")}個 / 所持 ${getTotalItemCount()}/${getItemSlotLimit()}枠。`);
  renderShared();
}

function useHolyWater() {
  if (!canUseItemNow("holyWater")) {
    pushLog("今は聖水を使えない。");
    renderShared();
    return;
  }

  if (getItemCount("holyWater") <= 0) {
    pushLog("聖水を持っていない。");
    renderShared();
    return;
  }

  if (state.player.curse <= 0) {
    pushLog("呪いはない。聖水は使わなかった。");
    renderShared();
    return;
  }

  spendItem("holyWater");
  recordItemUse("holyWater");
  const reduction = getItemCurseReduction("holyWater");
  reduceCurse(reduction);
  pushDetailLog("item", `聖水: 呪い -${reduction}`, {
    itemId: "holyWater",
    reduction,
    curseAfter: state.player.curse,
  });
  pushLog(`聖水を使った。聖水 ${getItemCount("holyWater")}個 / 所持 ${getTotalItemCount()}/${getItemSlotLimit()}枠。`);
  renderShared();
}

function renderEnding() {
  const isCaveBossClear = state.enemy?.id === "wombBeast";
  renderRunResult({
    title: "踏破",
    notice: "ENDING",
    result: "clear",
    text: isCaveBossClear
      ? "胎内の番獣は門の前に沈んだ。奥の石には、獣であることを知った者だけが、名を刻む場所へ進め、と刻まれていた。"
      : "騎士団長は崩れ落ちた。王国を滅ぼしたのは外敵ではなく、死を拒んだ王の命令だった。あなたは灰の中から、真実だけを持ち帰る。",
  });
}

function renderDefeat() {
  renderRunResult({
    title: "敗北",
    notice: "DEFEAT",
    result: "defeat",
    text: "膝が石畳に落ちる。王国の闇は、また一人の探検家を飲み込んだ。",
  });
}

function renderRunResult({ title, notice, result, text }) {
  const echoGain = awardRunEchoes();
  const achievementRewards = awardAchievements({
    result,
    stats: { ...state.stats },
  });
  const upgradeWasRevealed = isMetaProgressionRevealed();
  if (!upgradeWasRevealed) {
    state.meta.upgradeRevealed = true;
    saveMetaProgress();
  }
  state.mode = "runResult";
  setBackdrop(state.enemy?.backdrop || "chapel");
  els.enemyArt.removeAttribute("src");
  els.enemyArt.alt = "";
  els.enemyInfo.innerHTML = "";
  els.floatingNotice.textContent = notice;
  els.speakerName.textContent = title;
  els.storyText.textContent = [
    text,
    "",
    `進行度: ${state.stats.progress}`,
    `刻銘獲得: ${echoGain}（進行度÷${PROGRESS_PER_ECHO}、端数切り上げ）`,
    !upgradeWasRevealed ? "名が刻まれ、閉ざされていた盤が開いた。" : "",
    !upgradeWasRevealed ? "強化画面が解放されました。" : "",
    ...formatRunAchievementRewardLines(achievementRewards),
    `刻銘合計: ${state.meta.echoes}`,
    `達成: 撃破 ${state.stats.enemiesDefeated}体 / 選択 ${state.stats.choices}回 / 戦闘 ${state.stats.turns}ターン`,
    formatRunStatsSummary(),
  ].filter((line) => line !== "").join("\n");
  els.choiceArea.innerHTML = "";
  els.commandArea.innerHTML = "";
  els.choiceArea.append(createButton("メインメニューへ戻る", "choice-button", renderMainMenu));
  pushLog(`${title}: 進行度 ${state.stats.progress} / 刻銘 +${echoGain}`);
  renderShared();
}

function formatRunStatsSummary() {
  const itemSummary = Object.entries(state.stats.itemUses)
    .map(([itemId, count]) => `${ITEMS[itemId]?.name ?? itemId} ${count}`)
    .join(" / ");
  const learnedSummary = state.stats.skillsLearned
    .map((skillId) => SKILL_DEFINITIONS[skillId]?.label ?? skillId)
    .join(" / ");

  return [
    `記録: アイテム使用 ${state.stats.itemsUsed}回${itemSummary ? `（${itemSummary}）` : ""}`,
    `最大呪い ${state.stats.maxCurse}`,
    `装備変更 ${state.stats.equipmentChanges}回`,
    learnedSummary ? `習得技 ${learnedSummary}` : "",
    state.stats.victoriesWhilePoisoned > 0 ? `毒状態勝利 ${state.stats.victoriesWhilePoisoned}回` : "",
  ].filter(Boolean).join(" / ");
}

function renderShared() {
  const player = state.player;
  const expandedMenuMode = isExpandedMenuMode();
  const menuConfigVisible = shouldShowMenuConfigButton();
  const inScene = state.mode === "scene";
  const inBattle = state.mode === "battle";
  if (!inBattle && els.battleDamageLayer) els.battleDamageLayer.innerHTML = "";
  els.gameShell.classList.toggle("menu-expanded", expandedMenuMode);
  els.gameShell.classList.toggle("upgrade-fullscreen", state.mode === "upgrade");
  els.gameShell.classList.toggle("run-prep-mode", state.mode === "characterSetup" || state.mode === "talentChoice");
  els.gameShell.classList.toggle("scene-layout", inScene);
  els.gameShell.classList.toggle("skill-learn-mode", state.mode === "skillLearn");
  els.gameShell.classList.toggle("battle-v2", inBattle);
  els.gameShell.classList.toggle("menu-config-visible", menuConfigVisible);
  els.menuConfigButton.hidden = !menuConfigVisible;
  els.mainStage.hidden = expandedMenuMode;
  els.mainStage.style.display = expandedMenuMode ? "none" : "";

  if (!player) {
    els.hpText.textContent = `刻銘 ${state.meta.echoes}`;
    els.hpFill.style.width = "0%";
    els.hpCurseFill.style.width = "0%";
    els.playerStatus.textContent = "";
    els.itemSlots.innerHTML = "";
    els.equipmentName.textContent = "未装備";
    els.dieFace.textContent = state.die ?? "?";
    els.diceRemain.textContent = state.diceRemaining;
    els.mainStage.classList.remove("battle-layout");
    els.bottomArea.classList.remove("battle-layout");
    els.combatPanel.style.display = "none";
    els.dicePanel.style.display = "none";
    els.rollButton.disabled = true;
    els.clearQueueButton.disabled = true;
    els.combatButton.disabled = true;
    els.battleRollButton.disabled = true;
    els.battleCombatButton.disabled = true;
    els.gameShell.classList.remove("battle-v2");
    els.textPanel.classList.remove("text-advance");
    renderQueue();
    renderBattleActionOverlay();
    renderBattleDiceStatus();
    renderBattleFieldActors();
    renderEnemyInfo();
    renderLog();
    renderDetailLogControls();
    renderRunInfoPanel();
    return;
  }

  const recoverableMaxHp = getRecoverableMaxHp();
  const cursePenalty = getCurseHpPenalty();
  const effectiveMaxHp = getEffectiveMaxHp();
  els.hpText.textContent = cursePenalty > 0 ? `${player.hp}/${recoverableMaxHp} (${effectiveMaxHp})` : `${player.hp}/${effectiveMaxHp}`;
  els.hpFill.style.width = `${Math.max(0, (player.hp / effectiveMaxHp) * 100)}%`;
  els.hpCurseFill.style.width = `${Math.max(0, (cursePenalty / effectiveMaxHp) * 100)}%`;
  renderPlayerStatus();
  renderItemSlots();
  els.equipmentName.textContent = formatEquipmentSummary();
  els.dieFace.textContent = state.die ?? "?";
  els.diceRemain.textContent = state.diceRemaining;

  const inExplorationRoll = state.mode === "scene" && state.pendingExploration?.phase === "roll";
  const isCombatTextPlaying = Boolean(state.pendingCombatText);
  const canAdvanceText =
    isCombatTextPlaying ||
    state.mode === "skillLearnConfirm" ||
    (state.mode === "scene" && state.pendingExploration?.phase === "check");
  els.mainStage.classList.toggle("battle-layout", inBattle);
  els.bottomArea.classList.toggle("battle-layout", inBattle || inExplorationRoll);
  els.combatPanel.style.display = inBattle ? "" : "none";
  els.dicePanel.style.display = inBattle || inExplorationRoll ? "" : "none";
  els.rollButton.disabled = isCombatTextPlaying || (inBattle ? state.rolled : !inExplorationRoll || state.rolled);
  els.clearQueueButton.disabled = isCombatTextPlaying || !inBattle || !state.rolled || state.queue.length === 0;
  els.combatButton.disabled = isCombatTextPlaying || !inBattle || !state.rolled;
  els.battleRollButton.disabled = els.rollButton.disabled;
  els.battleCombatButton.disabled = els.combatButton.disabled;
  els.textPanel.classList.toggle("text-advance", canAdvanceText);

  renderQueue();
  renderBattleActionOverlay();
  renderBattleDiceStatus();
  renderBattleFieldActors();
  renderEnemyInfo();
  renderLog();
  renderDetailLogControls();
  renderRunInfoPanel();
}

function isExpandedMenuMode() {
  return (
    state.mode === "menu" ||
    state.mode === "upgrade" ||
    state.mode === "achievements" ||
    state.mode === "characterSetup" ||
    state.mode === "talentChoice" ||
    state.mode === "config"
  );
}

function shouldShowMenuConfigButton() {
  return (
    state.mode === "menu" ||
    state.mode === "achievements" ||
    state.mode === "characterSetup" ||
    state.mode === "talentChoice"
  );
}

function renderPlayerStatus() {
  els.playerStatus.textContent = formatEffectDisplayList(getPlayerEffectDisplayItems()).join(" / ");
}

function renderItemSlots() {
  els.itemSlots.innerHTML = "";

  getInventorySlots().forEach((itemId, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = "item-slot-wrap";

    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "item-slot";

    if (!itemId) {
      slot.classList.add("empty");
      slot.disabled = true;
      slot.setAttribute("aria-label", `空きアイテム枠 ${index + 1}`);
      slot.dataset.tooltip = "空き枠";
      wrapper.append(slot);
      els.itemSlots.append(wrapper);
      return;
    }

    const item = ITEMS[itemId];
    if (state.openItemMenuIndex === index) {
      wrapper.classList.add("menu-open");
    }

    slot.classList.add(itemId);
    slot.setAttribute("aria-label", `${item.name}の操作を開く`);
    slot.dataset.tooltip = `${item.name}\n${formatItemDetail(itemId)}`;
    slot.innerHTML = `
      <span class="item-art ${itemId}" aria-hidden="true"></span>
      <span class="item-name">${item.name}</span>
    `;
    slot.addEventListener("click", (event) => {
      event.stopPropagation();
      openItemMenu(index);
    });
    wrapper.append(slot);

    if (state.openItemMenuIndex === index) {
      const menu = document.createElement("div");
      menu.className = "item-menu";
      menu.innerHTML = `
        <button type="button">使用</button>
        <button type="button">破棄</button>
      `;
      const [useButton, discardButton] = menu.querySelectorAll("button");
      useButton.addEventListener("click", (event) => {
        event.stopPropagation();
        state.openItemMenuIndex = null;
        useItem(itemId);
      });
      discardButton.addEventListener("click", (event) => {
        event.stopPropagation();
        discardItem(itemId);
      });
      wrapper.append(menu);
    }

    els.itemSlots.append(wrapper);
  });
}

function buildEnemySlotDisplayItems() {
  if (!state.rolled) return createHiddenEnemySlotDisplayItems();
  return createEnemySlotDisplayItems(state.enemySlots);
}

function renderQueue() {
  const model = getBattleQueueViewModel();
  renderBattleQueueView(model);
}

function getBattleQueueViewModel() {
  if (state.mode !== "battle") {
    return {
      mode: "inactive",
      displayLimit: 0,
      sections: [],
    };
  }

  const displayLimit = getBattleSlotDisplayLimit();
  return {
    mode: "battle",
    displayLimit,
    sections: [
      {
        label: "敵予告",
        owner: "enemy",
        subLabel: "",
        slots: buildEnemySlotDisplayItems(),
      },
      {
        label: "味方行動",
        owner: "player",
        subLabel: `${state.queue.length}/${getCombatSlotLimit()}`,
        slots: buildPlayerSlotDisplayItems(),
      },
    ],
  };
}

function renderBattleQueueView(model) {
  els.actionQueue.innerHTML = "";
  els.actionQueue.classList.remove("slot-count-1", "slot-count-2", "slot-count-3", "slot-count-4");
  els.actionQueue.style.removeProperty("--battle-slot-count");

  if (model.mode !== "battle") {
    const summary = document.createElement("li");
    summary.className = "queue-summary";
    summary.textContent = "行動";
    els.actionQueue.append(summary);
    const li = document.createElement("li");
    li.className = "queue-empty";
    li.textContent = "ROLL待ち";
    els.actionQueue.append(li);
    return;
  }

  els.actionQueue.classList.add(`slot-count-${model.displayLimit}`);
  els.actionQueue.style.setProperty("--battle-slot-count", String(model.displayLimit));
  model.sections.forEach(appendSlotSection);
}

function appendSlotSection(section) {
  const { label, slots, owner, subLabel = "" } = section;
  const gridRow = owner === "enemy" ? 1 : 2;
  const summary = document.createElement("li");
  summary.className = `queue-summary ${owner}`;
  summary.title = label;
  summary.setAttribute("aria-label", subLabel ? `${label} ${subLabel}` : label);
  summary.style.gridColumn = "1";
  summary.style.gridRow = String(gridRow);
  summary.innerHTML = `
    <span class="queue-owner-icon" aria-hidden="true">${getQueueOwnerIconLabel(owner)}</span>
    ${subLabel ? `<small>${subLabel}</small>` : ""}
  `;
  els.actionQueue.append(summary);

  slots.forEach((slot, index) => {
    const li = document.createElement("li");
    const selectable = isQueueSlotSelectable(owner, slot, index);
    const selected = selectable && state.selectedBattleSlotIndex === index;
    li.className = `slot-row ${owner}${slot.empty ? " empty" : ""}${slot.unavailable ? " unavailable" : ""}${selectable ? " selectable" : ""}${selected ? " selected" : ""}`;
    li.style.gridColumn = String(index + 2);
    li.style.gridRow = String(gridRow);

    if (selectable) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "queue-slot-button";
      button.title = formatQueueSlotTitle(slot);
      button.innerHTML = `
        <span class="queue-cost">${index + 1}</span>
        ${formatQueueSlotMainHtml(slot, owner)}
      `;
      button.addEventListener("click", () => openBattleActionOverlay(index));
      li.append(button);
    } else {
      li.title = formatQueueSlotTitle(slot);
      li.innerHTML = `
        <span class="queue-cost">${index + 1}</span>
        ${formatQueueSlotMainHtml(slot, owner)}
      `;
    }
    els.actionQueue.append(li);
  });
}

function getQueueOwnerIconLabel(owner) {
  if (owner === "enemy") return "敵";
  if (owner === "player") return "自";
  return "行";
}

function isQueueSlotSelectable(owner, slot, index) {
  if (slot.unavailable) return false;
  const isFilledPlayerSlot = owner === "player" && !slot.empty;
  const isNextEmptyPlayerSlot =
    owner === "player" &&
    slot.empty &&
    index === state.queue.length &&
    state.queue.length < getCombatSlotLimit();

  return (
    owner === "player" &&
    state.mode === "battle" &&
    state.rolled &&
    !state.pendingCombatText &&
    (isFilledPlayerSlot || isNextEmptyPlayerSlot)
  );
}

function formatQueueSlotMainHtml(slot, owner) {
  if (slot.unavailable) {
    return `<span class="queue-slot-main unavailable"><span class="queue-action-icon">-</span></span>`;
  }

  if (slot.empty) {
    const emptyLabel = owner === "player" ? "+" : "--";
    return `<span class="queue-slot-main empty"><span class="queue-action-icon">${emptyLabel}</span></span>`;
  }

  return `
    <span class="queue-slot-main">
      <span class="queue-action-icon">${getQueueSlotIcon(slot)}</span>
      ${slot.valueLabel ? `<span class="queue-action-value">${slot.valueLabel}</span>` : ""}
    </span>
  `;
}

function formatQueueSlotTitle(slot) {
  if (slot.unavailable) return "このターンは使用できない枠";
  if (slot.empty) return "行動を選択";
  return `${slot.label}${slot.valueLabel ? ` ${slot.valueLabel}` : ""}`;
}

function getQueueSlotIcon(slot) {
  if (slot.icon) return slot.icon;
  if (slot.category === "magic") return "魔";
  if (slot.category === "skill") return "技";
  if (slot.category === "defense" || slot.type === COMBAT_ACTION_TYPES.DEFEND) return "守";
  if (slot.category === "attack" || slot.type === COMBAT_ACTION_TYPES.ATTACK) return "攻";
  if (slot.type === COMBAT_ACTION_TYPES.WAIT) return "待";
  return "?";
}

function buildPlayerSlotDisplayItems() {
  const playerLimit = getCombatSlotLimit();
  return Array.from({ length: getBattleSlotDisplayLimit() }, (_, index) => {
    if (index >= playerLimit) return createUnavailableSlotDisplay();
    const key = state.queue[index];
    if (!key) {
      return {
        label: "+",
        valueLabel: "",
        empty: true,
      };
    }
    return createPlayerCombatSlotAction(key, { preview: true });
  });
}

function createEmptySlotDisplay() {
  return {
    label: "--",
    valueLabel: "",
    empty: true,
  };
}

function createUnavailableSlotDisplay() {
  return {
    label: "-",
    valueLabel: "",
    empty: true,
    unavailable: true,
  };
}

function createHiddenEnemySlotDisplayItems() {
  return Array.from({ length: getBattleSlotDisplayLimit() }, () => ({
    label: "ROLL後に表示",
    valueLabel: "",
    empty: true,
  }));
}

function createEnemySlotDisplayItems(actionIds) {
  return Array.from({ length: getBattleSlotDisplayLimit() }, (_, index) => {
    const actionId = actionIds[index];
    if (!actionId) return createEmptySlotDisplay();
    return createEnemyCombatSlotAction(actionId, { preview: true });
  });
}

function createEnemyCombatSlotPlan(enemy) {
  const patterns = getEnemyCombatSlotPatterns(enemy);
  const patternIndex = enemy?.combatSlotPatternIndex ?? 0;
  const pattern = patterns[patternIndex % patterns.length] ?? DEFAULT_ENEMY_COMBAT_SLOTS;
  if (enemy) {
    enemy.combatSlotPatternIndex = patternIndex + 1;
  }
  return pattern.slice(0, SLOT_COMBAT_SLOT_COUNT);
}

function getEnemyCombatSlotPatterns(enemy) {
  const source = enemy?.combatSlots ?? DEFAULT_ENEMY_COMBAT_SLOTS;
  if (!Array.isArray(source)) return [DEFAULT_ENEMY_COMBAT_SLOTS];
  if (Array.isArray(source[0])) {
    const patterns = source.filter((pattern) => Array.isArray(pattern) && pattern.length > 0);
    return patterns.length > 0 ? patterns : [DEFAULT_ENEMY_COMBAT_SLOTS];
  }
  return [source];
}

function getEnemyCombatSlotDisplayLimit(enemy) {
  const patterns = getEnemyCombatSlotPatterns(enemy);
  const maxPatternLength = patterns.reduce((max, pattern) => Math.max(max, pattern.length), 0);
  return clampNumber(maxPatternLength || DEFAULT_ENEMY_COMBAT_SLOTS.length, 1, SLOT_COMBAT_SLOT_COUNT);
}

function createPlayerCombatSlotAction(key, options = {}) {
  const action = ACTIONS[key];
  if (!action?.combat) return createWaitSlotAction("player", true);

  const valueData = getPlayerCombatActionValue(key, options);
  return {
    owner: "player",
    key,
    label: action.label,
    category: action.category,
    type: action.combat.type,
    value: valueData.amount,
    valueLabel: String(valueData.amount),
    priority: action.combat.priority ?? 0,
    dex: getPlayerStat("dex"),
    bonuses: valueData.bonuses ?? [],
    empty: false,
  };
}

function createEnemyCombatSlotAction(actionId, options = {}) {
  const action = SLOT_ENEMY_ACTIONS[actionId];
  if (!action) return createWaitSlotAction("enemy", true);

  const enemy = options.enemy ?? state.enemy;
  const amount = getEnemyCombatActionValue(enemy, action);
  return {
    owner: "enemy",
    key: actionId,
    label: action.label,
    category: action.category,
    type: action.type,
    value: amount,
    valueLabel: String(amount),
    priority: action.priority ?? 0,
    dex: enemy?.dex ?? 3,
    empty: false,
  };
}

function createWaitSlotAction(owner, empty = false) {
  return {
    owner,
    key: empty ? null : "wait",
    label: empty ? "--" : "待機",
    category: "wait",
    type: COMBAT_ACTION_TYPES.WAIT,
    value: 0,
    valueLabel: empty ? "" : "0",
    priority: 0,
    dex: owner === "player" ? getPlayerStat("dex") : state.enemy?.dex ?? 3,
    empty,
  };
}

function getPlayerCombatActionValue(actionKey, { preview = false } = {}) {
  const action = ACTIONS[actionKey];
  const combat = action?.combat;
  if (!combat) return { amount: 0, bonuses: [] };

  if (combat.type === COMBAT_ACTION_TYPES.ATTACK) {
    const baseAmount = getPlayerCombatFormulaAmount(combat);
    const bonuses = collectPlayerDamageBonuses(actionKey, { consumeTemporary: !preview });
    const bonusTotal = bonuses.reduce((total, bonus) => total + bonus.amount, 0);
    return {
      amount: baseAmount + bonusTotal,
      baseAmount,
      bonuses,
      bonusTotal,
    };
  }

  if (combat.type === COMBAT_ACTION_TYPES.DEFEND) {
    return {
      amount: getCombatFormulaAmount(
        {
          basePower: combat.baseBlock,
          stat: combat.stat,
          statDivisor: combat.statDivisor,
        },
        getPlayerStat,
        { statBaseline: BASE_PLAYER_STAT_VALUE }
      ),
      bonuses: [],
    };
  }

  return { amount: 0, bonuses: [] };
}

function getEnemyCombatActionValue(enemy, action) {
  if (!enemy || !action) return 0;
  if (action.type === COMBAT_ACTION_TYPES.ATTACK) {
    return getEnemyCombatFormulaAmount(enemy, action);
  }

  if (action.type === COMBAT_ACTION_TYPES.DEFEND) {
    return getEnemyCombatFormulaAmount(
      enemy,
      {
        basePower: action.baseBlock,
        stat: action.stat,
        statDivisor: action.statDivisor,
      }
    );
  }

  return 0;
}

function getCombatFormulaAmount(definition, statGetter, options = {}) {
  const statValue = definition.stat ? statGetter(definition.stat) : 0;
  const effectiveStat = definition.stat ? statValue - (options.statBaseline ?? 0) : statValue;
  return Math.max(0, (definition.basePower ?? 0) + Math.floor(effectiveStat / (definition.statDivisor ?? 1)));
}

function getPlayerCombatFormulaAmount(definition) {
  return getCombatFormulaAmount(definition, getPlayerStat, { statBaseline: BASE_PLAYER_STAT_VALUE });
}

function getEnemyCombatFormulaAmount(enemy, definition) {
  return getCombatFormulaAmount(definition, (stat) => enemy[stat] ?? 0, { statBaseline: BASE_PLAYER_STAT_VALUE });
}

function createSlotCombatPlaybackSteps() {
  const playerSlots = createPlayerSlotActionsForResolution(state.queue);
  const enemySlots = createEnemySlotActionsForResolution(state.enemySlots, state.enemy);
  const steps = [];
  let playerHp = state.player.hp;
  let enemyHp = state.enemy.hp;
  const slotLimit = getBattleSlotDisplayLimit();

  for (let index = 0; index < slotLimit; index += 1) {
    const result = resolveCombatSlot(playerSlots[index], enemySlots[index], playerHp, enemyHp);
    playerHp = result.playerHp;
    enemyHp = result.enemyHp;

    const slotNumber = index + 1;
    pushDetailLog("combat", formatSlotCombatDetailLineV2(slotNumber, playerSlots[index], enemySlots[index], result), {
      slot: slotNumber,
      playerAction: describeSlotActionForDetail(playerSlots[index]),
      enemyAction: describeSlotActionForDetail(enemySlots[index]),
      playerDamage: result.playerDamage,
      enemyDamage: result.enemyDamage,
      playerBlocked: result.playerBlocked,
      enemyBlocked: result.enemyBlocked,
      armorReduction: result.armorReduction,
      defenseSetups: result.defenseSetups,
      defenseChecks: result.defenseChecks,
      skippedActions: result.skippedActions,
      endReason: result.endReason,
      playerHpAfter: result.playerHp,
      enemyHpAfter: result.enemyHp,
    });

    steps.push({
      text: `${slotNumber}手目。${formatSlotNarration(playerSlots[index], enemySlots[index], result)}`,
      impacts: buildSlotDamageImpacts(result),
      apply: () => {
        state.player.hp = Math.max(0, result.playerHp);
        state.enemy.hp = Math.max(0, result.enemyHp);
      },
    });

    if (playerHp <= 0 || enemyHp <= 0) {
      const skippedSlotCount = slotLimit - slotNumber;
      if (skippedSlotCount > 0) {
        const endReason = getSlotCombatEndReason(playerHp, enemyHp);
        pushDetailLog("combat", `決着により残り${skippedSlotCount}スロットを中断`, {
          stoppedAfterSlot: slotNumber,
          skippedSlotCount,
          endReason,
          playerHpAfter: playerHp,
          enemyHpAfter: enemyHp,
        });
        steps.push({
          text: formatSlotCombatStopNarration(skippedSlotCount, endReason),
          impacts: [],
          apply: null,
        });
      }
      break;
    }
  }

  return steps;
}

function createPlayerSlotActionsForResolution(actionKeys) {
  return Array.from({ length: getBattleSlotDisplayLimit() }, (_, index) => (
    actionKeys[index]
      ? createPlayerCombatSlotAction(actionKeys[index])
      : createWaitSlotAction("player", true)
  ));
}

function createEnemySlotActionsForResolution(actionIds, enemy) {
  return Array.from({ length: getBattleSlotDisplayLimit() }, (_, index) => (
    actionIds[index]
      ? createEnemyCombatSlotAction(actionIds[index], { enemy })
      : createWaitSlotAction("enemy", true)
  ));
}

function buildSlotDamageImpacts(result) {
  const impacts = [];

  if (result.enemyDamage > 0) {
    impacts.push({
      target: "enemy",
      kind: "damage",
      amount: result.enemyDamage,
    });
  }

  if (result.playerDamage > 0) {
    impacts.push({
      target: "player",
      kind: "damage",
      amount: result.playerDamage,
    });
  }

  return impacts;
}

function resolveCombatSlot(playerAction, enemyAction, playerHp, enemyHp) {
  const result = createSlotCombatResult(playerHp, enemyHp);
  const blocks = { player: 0, enemy: 0 };
  const actions = getActiveSlotActions(playerAction, enemyAction);

  actions.forEach((action) => {
    resolveSlotAction(result, blocks, action);
  });

  result.endReason = getSlotCombatEndReason(result.playerHp, result.enemyHp);
  return result;
}

function createSlotCombatResult(playerHp, enemyHp) {
  return {
    playerHp,
    enemyHp,
    playerDamage: 0,
    enemyDamage: 0,
    playerBlocked: 0,
    enemyBlocked: 0,
    armorReduction: 0,
    defenseSetups: [],
    defenseChecks: [],
    skippedActions: [],
    endReason: null,
  };
}

function getActiveSlotActions(playerAction, enemyAction) {
  return [playerAction, enemyAction]
    .filter((action) => !action.empty || action.type !== COMBAT_ACTION_TYPES.WAIT)
    .sort(compareSlotActionOrder);
}

function resolveSlotAction(result, blocks, action) {
  const ownerDefeatedReason = getDefeatedReasonForActor(result, action.owner);
  if (ownerDefeatedReason) {
    recordSkippedSlotAction(result, action, ownerDefeatedReason);
    return;
  }

  if (action.type === COMBAT_ACTION_TYPES.DEFEND) {
    applySlotDefense(result, blocks, action);
    return;
  }

  if (action.type !== COMBAT_ACTION_TYPES.ATTACK) return;

  const target = getSlotAttackTarget(action);
  const targetDefeatedReason = getDefeatedReasonForActor(result, target);
  if (targetDefeatedReason) {
    recordSkippedSlotAction(result, action, targetDefeatedReason);
    return;
  }

  applySlotAttack(result, blocks, action, target);
}

function getDefeatedReasonForActor(result, actor) {
  if (actor === "player" && result.playerHp <= 0) return "player-defeated";
  if (actor === "enemy" && result.enemyHp <= 0) return "enemy-defeated";
  return null;
}

function applySlotDefense(result, blocks, action) {
  blocks[action.owner] = action.value;
  result.defenseSetups.push({
    actor: action.owner,
    actionLabel: action.label,
    block: action.value,
  });
}

function getSlotAttackTarget(action) {
  return action.owner === "player" ? "enemy" : "player";
}

function applySlotAttack(result, blocks, action, target) {
  const impact = calculateSlotAttackImpact(blocks, action, target);

  if (target === "enemy") {
    result.enemyBlocked += impact.blocked;
    result.enemyDamage += impact.damage;
    result.enemyHp = Math.max(0, result.enemyHp - impact.damage);
    result.defenseChecks.push(createSlotDefenseCheck(action, target, blocks[target], impact, result.enemyHp));
    return;
  }

  result.playerBlocked += impact.blocked;
  result.armorReduction += impact.armorReduction;
  result.playerDamage += impact.damage;
  result.playerHp = Math.max(0, result.playerHp - impact.damage);
  result.defenseChecks.push(createSlotDefenseCheck(action, target, blocks[target], impact, result.playerHp));
}

function calculateSlotAttackImpact(blocks, action, target) {
  const blocked = Math.min(blocks[target], action.value);
  const remainingAfterBlock = Math.max(0, action.value - blocked);
  const armorReduction = target === "player"
    ? Math.min(getIncomingDamageReduction(), remainingAfterBlock)
    : 0;
  const damage = Math.max(0, remainingAfterBlock - armorReduction);

  return {
    blocked,
    armorReduction,
    damage,
  };
}

function createSlotDefenseCheck(action, target, blockAvailable, impact, targetHpAfter) {
  return {
    attacker: action.owner,
    target,
    actionLabel: action.label,
    incoming: action.value,
    blockAvailable,
    blocked: impact.blocked,
    armorReduction: impact.armorReduction,
    damage: impact.damage,
    targetHpAfter,
  };
}

function recordSkippedSlotAction(result, action, reason) {
  if (!action || action.empty) return;
  result.skippedActions.push({
    owner: action.owner,
    label: action.label,
    type: action.type,
    reason,
  });
}

function getSlotCombatEndReason(playerHp, enemyHp) {
  if (enemyHp <= 0 && playerHp <= 0) return "both-defeated";
  if (enemyHp <= 0) return "enemy-defeated";
  if (playerHp <= 0) return "player-defeated";
  return null;
}

function formatSlotCombatStopNarration(skippedSlotCount, reason) {
  const suffix = `\u6b8b\u308a${skippedSlotCount}\u624b\u3092\u4e2d\u65ad\u3002`;
  if (reason === "enemy-defeated") return `\u6575\u6483\u7834\u3002${suffix}`;
  if (reason === "player-defeated") return `\u63a2\u7d22\u8005\u5012\u308c\u308b\u3002${suffix}`;
  if (reason === "both-defeated") return `\u76f8\u6253\u3061\u3002${suffix}`;
  return `\u6c7a\u7740\u3002${suffix}`;
}

function formatSlotEndReasonLabel(reason) {
  if (reason === "enemy-defeated") return "\u6575\u6483\u7834";
  if (reason === "player-defeated") return "\u63a2\u7d22\u8005\u6b7b\u4ea1";
  if (reason === "both-defeated") return "\u53cc\u65b9\u6226\u95d8\u4e0d\u80fd";
  return "\u306a\u3057";
}

function compareSlotActionOrder(a, b) {
  if ((b.priority ?? 0) !== (a.priority ?? 0)) return (b.priority ?? 0) - (a.priority ?? 0);
  if ((b.dex ?? 0) !== (a.dex ?? 0)) return (b.dex ?? 0) - (a.dex ?? 0);
  if (a.owner === b.owner) return 0;
  return a.owner === "player" ? -1 : 1;
}

function formatSlotCombatDetailLine(slotNumber, playerAction, enemyAction, result) {
  const blockText = result.playerBlocked > 0 || result.enemyBlocked > 0 || result.armorReduction > 0
    ? ` / 防御 味方${result.playerBlocked}+装備${result.armorReduction} 敵${result.enemyBlocked}`
    : "";
  return `SLOT ${slotNumber}: 味方 ${formatSlotActionForDetail(playerAction)} vs 敵 ${formatSlotActionForDetail(enemyAction)} => 敵${result.enemyDamage} / 味方${result.playerDamage}${blockText}`;
}

function formatSlotCombatDetailLineV2(slotNumber, playerAction, enemyAction, result) {
  const blockText = result.playerBlocked > 0 || result.enemyBlocked > 0 || result.armorReduction > 0
    ? ` / \u9632\u5fa1 \u5473\u65b9${result.playerBlocked}+\u88c5\u5177${result.armorReduction} \u6575${result.enemyBlocked}`
    : "";
  const skipText = result.skippedActions?.length > 0
    ? ` / \u4e2d\u65ad ${result.skippedActions.map((action) => `${getActorLabel(action.owner)}:${action.label}`).join(", ")}`
    : "";
  const endText = result.endReason ? ` / \u6c7a\u7740 ${formatSlotEndReasonLabel(result.endReason)}` : "";
  return `SLOT ${slotNumber}: \u5473\u65b9 ${formatSlotActionForDetail(playerAction)} vs \u6575 ${formatSlotActionForDetail(enemyAction)} => \u6575${result.enemyDamage} / \u5473\u65b9${result.playerDamage}${blockText}${skipText}${endText}`;
}

function formatSlotActionForDetail(action) {
  if (action.empty) return "--";
  return `${action.label}${action.valueLabel ? ` ${action.valueLabel}` : ""}`;
}

function describeSlotActionForDetail(action) {
  return {
    key: action.key,
    label: action.label,
    type: action.type,
    value: action.value,
    priority: action.priority,
    dex: action.dex,
    empty: action.empty,
  };
}

function formatSlotNarration(playerAction, enemyAction, result) {
  const playerAttacks = playerAction.type === COMBAT_ACTION_TYPES.ATTACK && !playerAction.empty;
  const enemyAttacks = enemyAction.type === COMBAT_ACTION_TYPES.ATTACK && !enemyAction.empty;
  const playerDefends = playerAction.type === COMBAT_ACTION_TYPES.DEFEND && !playerAction.empty;
  const enemyDefends = enemyAction.type === COMBAT_ACTION_TYPES.DEFEND && !enemyAction.empty;

  if (playerAttacks && enemyAttacks) {
    if (result.enemyDamage > 0 && result.playerDamage > 0) {
      return `互いに攻撃し、敵に${result.enemyDamage}、自分に${result.playerDamage}ダメージ。`;
    }
    if (result.enemyDamage > 0) return `こちらの攻撃が先に届き、敵に${result.enemyDamage}ダメージ。`;
    if (result.playerDamage > 0) return `敵の攻撃が先に届き、自分に${result.playerDamage}ダメージ。`;
    return "互いの攻撃は決め手を欠いた。";
  }

  if (playerAttacks && enemyDefends) {
    if (result.enemyDamage > 0) return `敵の守りを越え、${result.enemyDamage}ダメージを与えた。`;
    return "攻撃を完全に防がれた。";
  }

  if (playerDefends && enemyAttacks) {
    if (result.playerDamage > 0) return `防御で受け止めたが、${result.playerDamage}ダメージを受けた。`;
    return "攻撃を完全に防いだ。";
  }

  if (playerAttacks) return `相手は動かなかった。${result.enemyDamage}ダメージ。`;
  if (enemyAttacks) return `こちらは動かなかった。${result.playerDamage}ダメージ。`;
  return "互いに様子をうかがった。";
}

function renderBattleDiceStatus() {
  if (!els.battleDiceStatus) return;

  if (state.mode !== "battle") {
    els.battleDiceStatus.innerHTML = `
      <span>出目</span>
      <strong>-</strong>
      <small>残り -</small>
    `;
    return;
  }

  const dieLabel = state.rolled ? state.die : "-";
  const remainingLabel = state.rolled ? state.diceRemaining : "-";
  els.battleDiceStatus.innerHTML = `
    <span>出目</span>
    <strong>${dieLabel}</strong>
    <small>残り ${remainingLabel}</small>
  `;
}

function formatBattleStatusChips(effects, chipClass) {
  if (effects.length === 0) return `<span class="${chipClass} muted">状態なし</span>`;

  const visibleEffects = effects.slice(0, 3);
  const hiddenCount = effects.length - visibleEffects.length;
  const chips = visibleEffects.map((effect) => (
    `<span class="${chipClass}" title="${effect.description}">${formatEffectDisplayItem(effect)}</span>`
  ));

  if (hiddenCount > 0) {
    chips.push(`<span class="${chipClass} muted">+${hiddenCount}</span>`);
  }

  return chips.join("");
}

function renderBattleFieldActors() {
  if (!els.playerActor) return;

  if (state.mode !== "battle" || !state.player) {
    els.playerActor.hidden = true;
    if (els.playerInfo) els.playerInfo.hidden = true;
    return;
  }

  const effectiveMaxHp = getEffectiveMaxHp();
  const recoverableMaxHp = getRecoverableMaxHp();
  const cursePenalty = getCurseHpPenalty();
  const hpPercent = Math.max(0, (state.player.hp / effectiveMaxHp) * 100);
  const cursePercent = Math.max(0, (cursePenalty / effectiveMaxHp) * 100);
  const hpLabel = cursePenalty > 0
    ? `HP ${state.player.hp}/${recoverableMaxHp} (${effectiveMaxHp})`
    : `HP ${state.player.hp}/${effectiveMaxHp}`;
  els.playerActor.hidden = false;
  if (els.playerInfo) els.playerInfo.hidden = false;
  if (els.playerInfo) els.playerInfo.style.setProperty("--curse-percent", `${cursePercent}%`);
  if (els.playerFieldHpFill) els.playerFieldHpFill.style.width = `${hpPercent}%`;
  if (els.playerFieldHpText) els.playerFieldHpText.textContent = hpLabel;
  if (els.playerInfoHpFill) els.playerInfoHpFill.style.width = `${hpPercent}%`;
  if (els.playerInfoHpText) els.playerInfoHpText.textContent = hpLabel;

  if (els.playerInfoStatus) {
    const effects = getPlayerEffectDisplayItems();
    els.playerInfoStatus.innerHTML = formatBattleStatusChips(effects, "status-chip");
  }
}

function renderEnemyInfo() {
  if (!state.enemy || state.mode !== "battle") {
    els.enemyInfo.innerHTML = "";
    return;
  }

  const enemy = state.enemy;
  const effects = getEnemyEffectDisplayItems();
  const hpPercent = enemy.maxHp > 0 ? Math.max(0, (enemy.hp / enemy.maxHp) * 100) : 0;
  const statusHtml = formatBattleStatusChips(effects, "enemy-status-chip");
  els.enemyInfo.innerHTML = `
    <strong>${enemy.name}</strong>
    <div class="enemy-hp-row">
      <span>HP ${Math.max(0, enemy.hp)}/${enemy.maxHp}</span>
      <div class="enemy-hp-track"><div class="enemy-hp-fill" style="width: ${hpPercent}%"></div></div>
    </div>
    <div class="enemy-status-row">${statusHtml}</div>
  `;
}

function renderLog() {
  // 通常ログは内部履歴として残し、現在の仮UIでは表示しない。
}

function renderDetailLogControls() {
  const detailLogUnavailable = state.mode === "upgrade";
  const toolRow = els.detailLogButton.parentElement;
  els.detailLogButton.hidden = detailLogUnavailable;
  if (toolRow) toolRow.hidden = detailLogUnavailable;

  if (detailLogUnavailable) {
    state.detailLogOpen = false;
    els.detailLogPanel.hidden = true;
    return;
  }

  const hasDetailLog = state.detailLog.length > 0;
  els.detailLogButton.disabled = !hasDetailLog;
  els.detailLogButton.textContent = hasDetailLog ? `詳細ログ ${state.detailLog.length}` : "詳細ログ";
  els.detailLogPanel.hidden = !state.detailLogOpen;

  if (state.detailLogOpen) {
    renderDetailLogFilters();
    renderDetailLogContent();
  }
}

function renderDetailLogFilters() {
  els.detailLogFilters.innerHTML = "";

  DETAIL_LOG_FILTERS.forEach((filter) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `detail-log-filter${state.detailLogFilter === filter.id ? " active" : ""}`;
    button.textContent = `${filter.label} ${getDetailLogFilterCount(filter.id)}`;
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      state.detailLogFilter = filter.id;
      renderDetailLogControls();
    });
    els.detailLogFilters.append(button);
  });
}

function renderDetailLogContent() {
  const entries = getFilteredDetailLogEntries();

  if (entries.length === 0) {
    els.detailLogContent.textContent = "詳細ログはまだありません。";
    return;
  }

  els.detailLogContent.textContent = entries
    .slice(-30)
    .map(formatDetailLogEntry)
    .join("\n");
}

function getFilteredDetailLogEntries() {
  if (state.detailLogFilter === "all") return state.detailLog;
  if (state.detailLogFilter === "other") {
    const knownScopes = DETAIL_LOG_FILTERS
      .map((filter) => filter.id)
      .filter((id) => id !== "all" && id !== "other");
    return state.detailLog.filter((entry) => !knownScopes.includes(entry.scope));
  }

  return state.detailLog.filter((entry) => entry.scope === state.detailLogFilter);
}

function getDetailLogFilterCount(filterId) {
  if (filterId === "all") return state.detailLog.length;
  if (filterId === "other") {
    const knownScopes = DETAIL_LOG_FILTERS
      .map((filter) => filter.id)
      .filter((id) => id !== "all" && id !== "other");
    return state.detailLog.filter((entry) => !knownScopes.includes(entry.scope)).length;
  }

  return state.detailLog.filter((entry) => entry.scope === filterId).length;
}

function formatDetailLogEntry(entry, index) {
  const turn = entry.turn ? `T${entry.turn}` : "T0";
  const header = `${index + 1}. ${getDetailLogScopeLabel(entry.scope)} / ${turn}`;
  const body = formatDetailLogBody(entry);
  return `${header}\n${indentDetailLogBody(body)}`;
}

function formatDetailLogBody(entry) {
  if (entry.scope === "combat") return formatCombatDetailLog(entry);
  if (entry.scope === "exploration") return formatExplorationDetailLog(entry);
  if (entry.scope === "status") return formatStatusDetailLog(entry);
  if (entry.scope === "enemy-ai") return formatEnemyAiDetailLog(entry);
  if (entry.scope === "item") return formatItemDetailLog(entry);
  if (entry.scope === "level-up") return formatLevelUpDetailLog(entry);
  return entry.line;
}

function formatCombatDetailLog(entry) {
  const data = entry.data ?? {};
  if (data.slot !== undefined && Array.isArray(data.defenseChecks)) {
    return formatSlotCombatDetailLogEntry(entry);
  }

  if (data.actor === "player" && data.baseAmount !== undefined) {
    return [
      entry.line,
      `基礎: ${data.baseAmount}`,
      `補正: ${formatDetailBonuses(data.bonuses)}`,
      `合計: ${data.total}`,
      data.enemyHpAfter !== undefined ? `敵HP: ${Math.max(0, data.enemyHpAfter)}` : "",
    ].filter(Boolean).join("\n");
  }

  if (data.actor === "enemy" && data.incoming !== undefined) {
    return [
      entry.line,
      `入力ダメージ: ${data.incoming}`,
      `防御: ${data.blocked}`,
      `装備軽減: ${data.armorReduction}`,
      `最終被ダメージ: ${data.damage}`,
      data.playerHpAfter !== undefined ? `HP: ${Math.max(0, data.playerHpAfter)}` : "",
    ].filter(Boolean).join("\n");
  }

  return entry.line;
}

function formatSlotCombatDetailLogEntry(entry) {
  const data = entry.data ?? {};
  const lines = [
    entry.line,
    `スロット: ${data.slot}`,
    `味方行動: ${formatDetailActionObject(data.playerAction)}`,
    `敵行動: ${formatDetailActionObject(data.enemyAction)}`,
  ];

  if (data.defenseSetups?.length > 0) {
    lines.push("防御準備:");
    data.defenseSetups.forEach((setup) => {
      lines.push(`- ${getActorLabel(setup.actor)}: ${setup.actionLabel} / 防御値 ${setup.block}`);
    });
  } else {
    lines.push("防御準備: なし");
  }

  if (data.defenseChecks.length > 0) {
    lines.push("攻撃処理:");
    data.defenseChecks.forEach((check) => {
      const armorLine = check.armorReduction > 0 ? ` / 装備軽減${check.armorReduction}` : "";
      lines.push(
        `- ${getActorLabel(check.attacker)} -> ${getTargetLabel(check.target)}: ` +
        `${check.actionLabel} ${check.incoming} - 防御${check.blocked}${armorLine} = ${check.damage}`
      );
    });
  } else {
    lines.push("攻撃処理: なし");
  }

  lines.push(`結果: 敵HP ${Math.max(0, data.enemyHpAfter)} / 味方HP ${Math.max(0, data.playerHpAfter)}`);
  if (data.skippedActions?.length > 0) {
    lines.push("\u4e2d\u65ad\u3055\u308c\u305f\u884c\u52d5:");
    data.skippedActions.forEach((action) => {
      lines.push(`- ${getActorLabel(action.owner)}: ${action.label} / ${formatSkippedActionReason(action.reason)}`);
    });
  }

  if (data.endReason) {
    lines.push(`\u6c7a\u7740\u7406\u7531: ${formatSlotEndReasonLabel(data.endReason)}`);
  }

  return lines.filter(Boolean).join("\n");
}

function formatSkippedActionReason(reason) {
  if (reason === "enemy-defeated") return "\u6575\u304c\u5012\u308c\u305f\u305f\u3081";
  if (reason === "player-defeated") return "\u63a2\u7d22\u8005\u304c\u5012\u308c\u305f\u305f\u3081";
  return "\u6c7a\u7740\u5f8c";
}

function formatDetailActionObject(action) {
  if (!action || action.empty) return "--";
  const value = action.value !== undefined ? ` ${action.value}` : "";
  const type = action.type ? ` / ${action.type}` : "";
  return `${action.label}${value}${type}`;
}

function formatExplorationDetailLog(entry) {
  const data = entry.data ?? {};
  if (data.roll === undefined) return entry.line;
  const valueParts = [
    `${data.statValue}`,
    data.equipmentBonus ? `装備${data.equipmentBonus}` : "",
    data.talentBonus ? `天賦${data.talentBonus}` : "",
  ].filter(Boolean).join(" + ");

  return [
    `判定: ${String(data.stat ?? "").toUpperCase()}`,
    `値: ${valueParts} = ${data.effectiveValue}`,
    `目標: ${data.target} / 成功率: ${data.successRate}%`,
    data.autoSuccess ? "出目: 自動成功" : `出目: ${data.roll}`,
    `結果: ${data.success ? "成功" : "失敗"}`,
  ].join("\n");
}

function formatStatusDetailLog(entry) {
  const data = entry.data ?? {};
  if (!data.statusType) return entry.line;

  return [
    `${getActorLabel(data.actor)} -> ${getTargetLabel(data.target)}: ${getStatusLabel(data.statusType)}`,
    data.effectiveChance !== undefined ? `付与率: ${formatPercent(data.effectiveChance)}` : "",
    data.chancePassed !== undefined ? `判定: ${data.chancePassed ? "成功" : "失敗"}` : `結果: ${data.applied ? "成功" : "失敗"}`,
    data.adjusted ? `効果: ${data.baseTurns}T/${data.baseDamage} -> ${data.adjusted.turns}T/${data.adjusted.damage}` : "",
    data.turns !== undefined ? `効果: ${data.turns}T / ${data.damage}ダメージ` : "",
  ].filter(Boolean).join("\n");
}

function formatEnemyAiDetailLog(entry) {
  const data = entry.data ?? {};
  if (!data.actions) return entry.line;

  return [
    `行動型: ${data.behaviorId ?? "不明"}`,
    data.phaseLabel ? `段階: ${data.phaseLabel}` : "",
    `選択元: ${data.source === "forced" ? `条件 ${getEnemyRuleLabel(data.ruleId)}` : `通常表 ${data.tableKey}`}`,
    `候補: ${(data.patternIndex ?? 0) + 1}/${data.patternCount ?? 1}`,
    `行動: ${data.actions.map((action) => action.label ?? action.id ?? action.type).join(" -> ")}`,
  ].filter(Boolean).join("\n");
}

function formatItemDetailLog(entry) {
  const data = entry.data ?? {};
  return [
    entry.line,
    data.itemId ? `アイテム: ${ITEMS[data.itemId]?.name ?? data.itemId}` : "",
    data.hpAfter !== undefined ? `HP: ${data.hpAfter}` : "",
    data.curseAfter !== undefined ? `呪い: ${data.curseAfter}` : "",
    data.currentPowerBonus !== undefined ? `一時威力合計: +${data.currentPowerBonus}` : "",
  ].filter(Boolean).join("\n");
}

function formatLevelUpDetailLog(entry) {
  const data = entry.data ?? {};
  return [
    entry.line,
    data.stat ? `対象: ${data.stat.toUpperCase()}` : "",
    data.roll !== undefined ? `出目: ${data.roll}` : "",
    data.before !== undefined && data.after !== undefined ? `変化: ${data.before} -> ${data.after}` : "",
    data.hpGain !== undefined ? `最大HP: +${data.hpGain}` : "",
  ].filter(Boolean).join("\n");
}

function formatDetailBonuses(bonuses = []) {
  if (!bonuses.length) return "なし";
  return bonuses.map((bonus) => `${bonus.label} +${bonus.amount}`).join(" / ");
}

function getDetailLogScopeLabel(scope) {
  const labels = {
    combat: "戦闘",
    exploration: "探索",
    status: "状態",
    "enemy-ai": "敵AI",
    item: "アイテム",
    "level-up": "成長",
    run: "ラン",
  };
  return labels[scope] ?? scope;
}

function getActorLabel(actor) {
  const labels = {
    player: "プレイヤー",
    enemy: "敵",
  };
  return labels[actor] ?? actor ?? "不明";
}

function getTargetLabel(target) {
  const labels = {
    player: "プレイヤー",
    enemy: "敵",
  };
  return labels[target] ?? target ?? "対象";
}

function indentDetailLogBody(text) {
  return String(text).split("\n").map((line) => `  ${line}`).join("\n");
}

function toggleDetailLog() {
  if (state.detailLog.length === 0) return;
  state.detailLogOpen = !state.detailLogOpen;
  renderDetailLogControls();
}

function closeDetailLog() {
  state.detailLogOpen = false;
  renderDetailLogControls();
}

function pushLog(line) {
  state.log.push(line);
}

function pushDetailLog(scope, line, data = {}) {
  state.detailLog.push({
    scope,
    line,
    data,
    turn: state.stats?.turns ?? 0,
    sceneId: state.sceneId ?? null,
  });

  if (state.detailLog.length > 200) {
    state.detailLog.shift();
  }
}

function addRunProgress(amount) {
  state.stats.progress += amount;
}

function awardRunEchoes() {
  if (state.stats.echoesAwarded) return 0;

  const echoGain = Math.ceil(state.stats.progress / PROGRESS_PER_ECHO);
  state.meta.echoes += echoGain;
  state.stats.echoesAwarded = true;
  saveMetaProgress();
  return echoGain;
}

function awardAchievements(context) {
  const result = {
    echoes: 0,
    lines: [],
    immediate: [],
    access: [],
    achievements: [],
  };

  Object.values(ACHIEVEMENTS).forEach((achievement) => {
    const record = getAchievementRecord(achievement.id);
    const completedNow = !record.completed && achievement.isCompleted(context);
    if (!record.completed && !completedNow) return;

    const claimedRewardKeys = new Set(getClaimedAchievementRewardKeys(achievement, record));
    const rewardsToClaim = getAchievementRewards(achievement)
      .filter((reward) => !claimedRewardKeys.has(getAchievementRewardKey(reward)));
    if (record.completed && rewardsToClaim.length === 0) return;

    rewardsToClaim.forEach((reward) => claimedRewardKeys.add(getAchievementRewardKey(reward)));
    state.meta.achievements[achievement.id] = {
      completed: true,
      rewardClaimed: true,
      claimedRewardKeys: [...claimedRewardKeys],
      completedAt: record.completedAt ?? new Date().toISOString(),
    };
    const rewards = applyAchievementRewards(rewardsToClaim);
    result.echoes += rewards.echoes;
    result.lines.push(...rewards.lines);
    result.immediate.push(...rewards.immediate);
    result.access.push(...rewards.access);
    result.achievements.push(achievement.name);
    pushLog(`実績達成: ${achievement.name}。${rewards.lines.join(" / ")}`);
  });

  if (result.achievements.length > 0) saveMetaProgress();
  return result;
}

function applyAchievementRewards(rewards) {
  const result = {
    echoes: 0,
    immediate: [],
    access: [],
  };

  rewards.forEach((reward) => {
    if (reward.type === "echoes") {
      const amount = normalizeNonNegativeInteger(reward.amount);
      if (amount <= 0) return;

      state.meta.echoes += amount;
      result.echoes += amount;
      result.immediate.push(`刻銘 +${amount}`);
      return;
    }

    if (reward.type === "upgrade") {
      const line = grantAchievementUpgradeReward(reward.upgradeId);
      if (line) result.immediate.push(line);
      return;
    }

    if (reward.type === "upgradeAccess") {
      const line = formatAchievementUpgradeAccessReward(reward.upgradeId);
      if (line) result.access.push(line);
    }
  });

  result.lines = [
    ...result.immediate,
    ...result.access,
  ];
  return result;
}

function grantAchievementUpgradeReward(upgradeId) {
  const upgrade = UPGRADE_DEFINITIONS[upgradeId];
  if (!upgrade) return `不明な強化: ${upgradeId}`;

  if (upgrade.maxLevel && getUpgradeLevel(upgradeId) >= upgrade.maxLevel) {
    return `${upgrade.label}（取得済み）`;
  }

  state.meta.upgrades[upgradeId] = getUpgradeLevel(upgradeId) + 1;
  return `${upgrade.label}を解放`;
}

function getAchievementRewards(achievement) {
  if (Array.isArray(achievement.rewards)) return achievement.rewards;
  if (achievement.rewardEchoes) return [{ type: "echoes", amount: achievement.rewardEchoes }];
  return [];
}

function formatAchievementUpgradeAccessReward(upgradeId) {
  const upgrade = UPGRADE_DEFINITIONS[upgradeId];
  return upgrade ? `${upgrade.label}の購入権` : `不明な購入権: ${upgradeId}`;
}

function getClaimedAchievementRewardKeys(achievement, record) {
  if (record.claimedRewardKeys.length > 0) return record.claimedRewardKeys;
  if (!record.rewardClaimed) return [];

  return getAchievementRewards(achievement)
    .filter((reward) => reward.type === "echoes")
    .map(getAchievementRewardKey);
}

function getAchievementRewardKey(reward) {
  if (reward.type === "echoes") return `echoes:${normalizeNonNegativeInteger(reward.amount)}`;
  if (reward.type === "upgrade") return `upgrade:${reward.upgradeId}`;
  if (reward.type === "upgradeAccess") return `upgradeAccess:${reward.upgradeId}`;
  return `${reward.type}:${JSON.stringify(reward)}`;
}

function formatAchievementRewardSections(achievement) {
  const grouped = groupAchievementRewards(getAchievementRewards(achievement).map(formatAchievementReward));
  const lines = [];

  if (grouped.immediate.length > 0) {
    lines.push(`即時報酬: ${grouped.immediate.join(" / ")}`);
  }

  if (grouped.access.length > 0) {
    lines.push(`購入権: ${grouped.access.join(" / ")}`);
  }

  return lines.length ? lines : ["報酬: なし"];
}

function formatAchievementReward(reward) {
  if (reward.type === "echoes") return { type: "immediate", label: `刻銘 +${reward.amount}` };
  if (reward.type === "upgrade") {
    const upgrade = UPGRADE_DEFINITIONS[reward.upgradeId];
    return { type: "immediate", label: upgrade ? `${upgrade.label}` : `不明な強化 ${reward.upgradeId}` };
  }
  if (reward.type === "upgradeAccess") return { type: "access", label: formatAchievementUpgradeAccessReward(reward.upgradeId) };
  return { type: "immediate", label: reward.type ?? "不明な報酬" };
}

function groupAchievementRewards(rewards) {
  return rewards.reduce((groups, reward) => {
    const target = reward.type === "access" ? "access" : "immediate";
    groups[target].push(reward.label);
    return groups;
  }, { immediate: [], access: [] });
}

function formatRunAchievementRewardLines(rewards) {
  if (!rewards || rewards.lines.length === 0) return [];
  const lines = [`実績達成: ${rewards.achievements.join(" / ")}`];
  if (rewards.immediate.length > 0) lines.push(`即時報酬: ${rewards.immediate.join(" / ")}`);
  if (rewards.access.length > 0) lines.push(`購入権: ${rewards.access.join(" / ")}`);
  return lines;
}

function getAchievementRecord(achievementId) {
  const record = state.meta.achievements?.[achievementId];
  if (record && typeof record === "object") {
    return {
      completed: Boolean(record.completed),
      rewardClaimed: Boolean(record.rewardClaimed),
      claimedRewardKeys: Array.isArray(record.claimedRewardKeys) ? record.claimedRewardKeys : [],
      completedAt: record.completedAt ?? null,
    };
  }

  if (record === true) {
    return {
      completed: true,
      rewardClaimed: true,
      claimedRewardKeys: [],
      completedAt: null,
    };
  }

  return {
    completed: false,
    rewardClaimed: false,
    claimedRewardKeys: [],
    completedAt: null,
  };
}

function purchaseUpgrade(upgradeId) {
  const upgrade = UPGRADE_DEFINITIONS[upgradeId];
  if (!upgrade) return;
  const availability = getUpgradeAvailability(upgrade, upgradeId);

  if (!availability.available) {
    pushLog(`まだ購入できない: ${availability.reason}`);
    renderUpgradeMenu();
    return;
  }

  if (upgrade.maxLevel && getUpgradeLevel(upgradeId) >= upgrade.maxLevel) {
    pushLog("すでに取得済み。");
    renderUpgradeMenu();
    return;
  }

  if (state.meta.echoes < upgrade.cost) {
    pushLog("刻銘が足りない。");
    renderUpgradeMenu();
    return;
  }

  state.meta.echoes -= upgrade.cost;
  state.meta.upgrades[upgradeId] = getUpgradeLevel(upgradeId) + 1;
  saveMetaProgress();
  pushLog(`${upgrade.label}を獲得した。${upgrade.description}`);
  renderUpgradeMenu();
}

function getUpgradeLevel(upgradeId) {
  return clampUpgradeLevel(upgradeId, state.meta.upgrades?.[upgradeId] ?? 0);
}

function clampUpgradeLevel(upgradeId, level) {
  const normalized = normalizeNonNegativeInteger(level);
  const maxLevel = UPGRADE_DEFINITIONS[upgradeId]?.maxLevel;
  if (!Number.isFinite(maxLevel)) return normalized;
  return Math.min(normalized, Math.max(0, Math.floor(maxLevel)));
}

function getUpgradeAvailability(upgrade, upgradeId = getUpgradeId(upgrade)) {
  const reasons = [];

  if (!upgrade.requiredAchievementId) {
  } else {
    const achievement = ACHIEVEMENTS[upgrade.requiredAchievementId];
    const record = getAchievementRecord(upgrade.requiredAchievementId);
    if (!record.completed) {
      reasons.push(achievement ? `実績: ${achievement.name}` : `実績: ${upgrade.requiredAchievementId}`);
    }
  }

  getRequiredUpgradeIds(upgrade, upgradeId).forEach((requiredUpgradeId) => {
    if (getUpgradeLevel(requiredUpgradeId) > 0) return;
    const requiredUpgrade = UPGRADE_DEFINITIONS[requiredUpgradeId];
    reasons.push(`前提: ${formatUpgradeRequirementName(requiredUpgrade, requiredUpgradeId)}`);
  });

  return {
    available: reasons.length === 0,
    reason: reasons.join(" / "),
  };
}

function formatUpgradeRequirementName(upgrade, fallbackId) {
  if (!upgrade?.label) return fallbackId;
  return upgrade.label.replace(/解放$/, "");
}

function getRequiredUpgradeIds(upgrade, upgradeId = getUpgradeId(upgrade)) {
  const requiredIds = [];
  if (upgrade.requiredUpgradeId) requiredIds.push(upgrade.requiredUpgradeId);
  if (upgradeId) requiredIds.push(...(UPGRADE_TREE_NODES[upgradeId]?.parentUpgradeIds ?? []));
  return [...new Set(requiredIds)].filter((requiredUpgradeId) => requiredUpgradeId && requiredUpgradeId !== upgradeId);
}

function isUpgradeVisible(upgrade, upgradeId = getUpgradeId(upgrade)) {
  if (!upgrade.hideUntilAvailable) return true;
  return getUpgradeAvailability(upgrade, upgradeId).available;
}

function getVisibleSkillUnlocks() {
  return Object.entries(UPGRADE_DEFINITIONS).filter(([upgradeId, upgrade]) => {
    return upgrade.kind === "skillUnlock" && isUpgradeVisible(upgrade, upgradeId);
  });
}

function getSkillState(skillId) {
  if (!isSkillUnlocked(skillId)) return "locked";
  if (hasSkillLearned(skillId)) return "learned";
  return "unlocked";
}

function getSkillStateLabel(skillId) {
  const labels = {
    locked: "未解放",
    unlocked: "解放済み（未習得）",
    learned: "習得済み（今回）",
  };
  return labels[getSkillState(skillId)] ?? "不明";
}

function getSkillStateHelp(skillId) {
  const stateLabel = getSkillState(skillId);
  if (stateLabel === "locked") return "購入後: レベルアップ時の三択候補に出現します。";
  if (stateLabel === "unlocked") return "現在: レベルアップ時の三択候補に出現します。";
  if (stateLabel === "learned") return "現在: この探索では習得済みで、戦闘コマンドに表示されます。";
  return "現在: 技状態を確認できません。";
}

function hasSkillLearned(skillId) {
  return Boolean(state.player?.learnedSkills.includes(skillId));
}

function formatSkillPrerequisiteLine(skillId) {
  const parents = SKILL_DEFINITIONS[skillId]?.tree?.parentSkillIds ?? [];
  if (!parents.length) return "前提技なし";
  return `前提技: ${parents.map((parentId) => SKILL_DEFINITIONS[parentId]?.label ?? parentId).join(" / ")}`;
}

function formatSkillTreeLine(skill) {
  const tree = skill.tree;
  if (!tree) return "";
  const branchLabel = getSkillBranchLabel(tree.branch);
  const prerequisite = formatSkillPrerequisiteLine(skill.id);
  const children = getChildSkillIds(skill.id)
    .map((childId) => SKILL_DEFINITIONS[childId]?.label ?? childId);
  const childLine = children.length ? `派生先: ${children.join(" / ")}` : "派生先: なし";
  return `系統: ${branchLabel} / 段階${tree.tier ?? 1} / ${prerequisite} / ${childLine}`;
}

function getChildSkillIds(skillId) {
  return Object.values(SKILL_DEFINITIONS)
    .filter((skill) => skill.tree?.parentSkillIds?.includes(skillId))
    .sort(compareSkillTreeNodes)
    .map((skill) => skill.id);
}

function compareSkillTreeNodes(skillA, skillB) {
  const tierA = skillA?.tree?.tier ?? 99;
  const tierB = skillB?.tree?.tier ?? 99;
  if (tierA !== tierB) return tierA - tierB;

  const positionA = getSkillTreePosition(skillA);
  const positionB = getSkillTreePosition(skillB);
  if (positionA.y !== positionB.y) return positionA.y - positionB.y;
  if (positionA.x !== positionB.x) return positionA.x - positionB.x;

  return (skillA?.label ?? "").localeCompare(skillB?.label ?? "", "ja");
}

function getSkillBranchLabel(branch) {
  const labels = {
    slashing: "斬撃",
    physical: "物理",
    defense: "防御",
    magic: "魔法",
  };
  return labels[branch] ?? branch ?? "未分類";
}

function isSkillUnlocked(skillId) {
  return Object.entries(UPGRADE_DEFINITIONS).some(([upgradeId, upgrade]) => {
    return upgrade.kind === "skillUnlock" && upgrade.skillId === skillId && getUpgradeLevel(upgradeId) > 0;
  });
}

function isTalentUnlocked(talentId) {
  return Object.entries(UPGRADE_DEFINITIONS).some(([upgradeId, upgrade]) => {
    return upgrade.kind === "talentUnlock" && upgrade.talentId === talentId && getUpgradeLevel(upgradeId) > 0;
  });
}

function getPermanentStatBonuses() {
  const bonuses = Object.fromEntries(PRIMARY_STATS.map((stat) => [stat, 0]));

  Object.entries(UPGRADE_DEFINITIONS).forEach(([upgradeId, upgrade]) => {
    if (!upgrade.stat) return;
    bonuses[upgrade.stat] += getUpgradeLevel(upgradeId) * upgrade.amount;
  });

  return bonuses;
}

function loadMetaProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(META_SAVE_KEY) ?? "{}");
    const normalized = normalizeMetaProgress(saved);
    if (saved.schemaVersion !== normalized.schemaVersion) {
      localStorage.setItem(META_SAVE_KEY, JSON.stringify(normalized));
    }
    return normalized;
  } catch {
    return createDefaultMetaProgress();
  }
}

function saveMetaProgress() {
  try {
    state.meta = normalizeMetaProgress(state.meta);
    localStorage.setItem(META_SAVE_KEY, JSON.stringify(state.meta));
  } catch {
    pushLog("メタ進行の保存に失敗した。");
  }
}

function createDefaultMetaProgress() {
  return {
    schemaVersion: META_SAVE_VERSION,
    echoes: 0,
    upgradeRevealed: false,
    achievements: {},
    upgrades: {},
    settings: {},
  };
}

function normalizeMetaProgress(saved = {}) {
  const defaults = createDefaultMetaProgress();
  const source = migrateMetaProgress(saved && typeof saved === "object" ? saved : {});

  return {
    ...defaults,
    schemaVersion: META_SAVE_VERSION,
    echoes: normalizeNonNegativeInteger(source.echoes),
    upgradeRevealed: normalizeUpgradeRevealState(source),
    achievements: normalizeAchievementRecords(source.achievements),
    upgrades: normalizeUpgradeLevels(source.upgrades),
    settings: normalizePlainObject(source.settings),
  };
}

function normalizeUpgradeRevealState(source = {}) {
  if (typeof source.upgradeRevealed === "boolean") return source.upgradeRevealed;

  const hasExistingMetaProgress =
    normalizeNonNegativeInteger(source.echoes) > 0 ||
    Object.keys(normalizePlainObject(source.upgrades)).length > 0 ||
    Object.values(normalizePlainObject(source.achievements)).some((record) => {
      if (record === true) return true;
      return Boolean(record && typeof record === "object" && (record.completed || record.rewardClaimed));
    });

  return hasExistingMetaProgress;
}

function migrateMetaProgress(saved = {}) {
  const version = normalizeNonNegativeInteger(saved.schemaVersion);
  let migrated = {
    ...saved,
    achievements: normalizePlainObject(saved.achievements),
    upgrades: normalizePlainObject(saved.upgrades),
    settings: normalizePlainObject(saved.settings),
  };

  if (version < 2) {
    migrated = {
      ...migrated,
      achievements: migrateAchievementRecordsToV2(migrated.achievements),
    };
  }

  return migrated;
}

function migrateAchievementRecordsToV2(achievements) {
  const migrated = {};

  Object.entries(normalizePlainObject(achievements)).forEach(([achievementId, record]) => {
    migrated[achievementId] = normalizeAchievementRecord(achievementId, record);
  });

  return migrated;
}

function normalizeAchievementRecords(achievements) {
  const normalized = {};

  Object.entries(normalizePlainObject(achievements)).forEach(([achievementId, record]) => {
    normalized[achievementId] = normalizeAchievementRecord(achievementId, record);
  });

  return normalized;
}

function normalizeAchievementRecord(achievementId, record) {
  if (record === true) {
    return {
      completed: true,
      rewardClaimed: true,
      claimedRewardKeys: getLegacyClaimedRewardKeysForAchievement(achievementId),
      completedAt: null,
    };
  }

  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return {
      completed: false,
      rewardClaimed: false,
      claimedRewardKeys: [],
      completedAt: null,
    };
  }

  const claimedRewardKeys = Array.isArray(record.claimedRewardKeys)
    ? record.claimedRewardKeys.filter((key) => typeof key === "string")
    : record.rewardClaimed
      ? getLegacyClaimedRewardKeysForAchievement(achievementId)
      : [];

  return {
    completed: Boolean(record.completed),
    rewardClaimed: Boolean(record.rewardClaimed || claimedRewardKeys.length > 0),
    claimedRewardKeys,
    completedAt: record.completedAt ?? null,
  };
}

function getLegacyClaimedRewardKeysForAchievement(achievementId) {
  const achievement = ACHIEVEMENTS[achievementId];
  if (!achievement) return [];

  return getAchievementRewards(achievement)
    .filter((reward) => reward.type === "echoes")
    .map(getAchievementRewardKey);
}

function normalizeUpgradeLevels(upgrades) {
  const normalized = {};
  const source = normalizePlainObject(upgrades);

  Object.entries(source).forEach(([upgradeId, level]) => {
    normalized[upgradeId] = clampUpgradeLevel(upgradeId, level);
  });

  return normalized;
}

function normalizePlainObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return { ...value };
}

function normalizeNonNegativeInteger(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

function damagePlayer(amount) {
  state.player.hp = Math.max(0, state.player.hp - amount);
}

function setBackdrop(name) {
  const asset = getBackdropAsset(name);
  const backdropId = asset.id ?? name ?? "oldRuins";
  els.sceneBackdrop.className = `scene-backdrop backdrop-${backdropId}`;
  els.sceneBackdrop.style.backgroundImage = `url("${asset.file}")`;
  els.sceneBackdrop.dataset.backdropId = backdropId;
}

function getBackdropAsset(id) {
  const fallbackId = "oldRuins";
  const assetId = BACKDROP_ASSETS[id] ? id : fallbackId;
  return {
    id: assetId,
    ...(BACKDROP_ASSETS[assetId] ?? { file: "assets/ruins.svg", label: "旧プロトタイプ遺跡" }),
  };
}

function getEnemyArtFile(enemy) {
  if (!enemy) return "";
  if (enemy.artId && ENEMY_ART_ASSETS[enemy.artId]) {
    return ENEMY_ART_ASSETS[enemy.artId].file;
  }
  return enemy.art ?? "assets/knight.svg";
}

function createMenuActionRow(actions, className = "menu-screen-footer") {
  const row = document.createElement("div");
  row.className = className;

  actions.forEach((action) => {
    row.append(createButton(action.label, action.className ?? "choice-button", action.onClick));
  });

  return row;
}

function createButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function setHoverHelp(element, helpText, restoreText, canShow = () => true) {
  const showHelp = () => {
    if (!canShow()) return;
    els.storyText.textContent = helpText;
  };
  const restoreHelp = () => {
    if (!canShow()) return;
    restoreText();
  };

  element.addEventListener("mouseenter", showHelp);
  element.addEventListener("focus", showHelp);
  element.addEventListener("mouseleave", restoreHelp);
  element.addEventListener("blur", restoreHelp);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function rollChance(chance) {
  return Math.random() < chance;
}

function validateGameDataDefinitions() {
  const issues = [
    ...validateAchievementDefinitions(),
    ...validateUpgradeDefinitions(),
    ...validateUpgradeTreeDefinitions(),
    ...validateSkillDefinitions(),
    ...validateTalentDefinitions(),
    ...validateWorldDataDefinitions(),
  ];

  if (issues.length === 0) return;
  console.warn("Game data definition issues:", issues);
}

function validateAchievementDefinitions() {
  const issues = [];

  Object.entries(ACHIEVEMENTS).forEach(([achievementId, achievement]) => {
    if (achievement.id !== achievementId) {
      issues.push(`実績ID不一致: ${achievementId} / ${achievement.id}`);
    }

    if (typeof achievement.isCompleted !== "function") {
      issues.push(`実績条件未設定: ${achievementId}`);
    }

    getAchievementRewards(achievement).forEach((reward, index) => {
      if (reward.type === "echoes") {
        if (normalizeNonNegativeInteger(reward.amount) <= 0) {
          issues.push(`実績報酬の刻銘量が不正: ${achievementId}[${index}]`);
        }
        return;
      }

      if (reward.type === "upgrade" || reward.type === "upgradeAccess") {
        if (!UPGRADE_DEFINITIONS[reward.upgradeId]) {
          issues.push(`実績報酬の強化IDが未定義: ${achievementId} -> ${reward.upgradeId}`);
        }
        return;
      }

      issues.push(`実績報酬タイプが未定義: ${achievementId} -> ${reward.type}`);
    });
  });

  return issues;
}

function validateUpgradeDefinitions() {
  const issues = [];

  Object.entries(UPGRADE_DEFINITIONS).forEach(([upgradeId, upgrade]) => {
    if (!UPGRADE_CATEGORIES[upgrade.category]) {
      issues.push(`強化カテゴリが未定義: ${upgradeId} -> ${upgrade.category}`);
    }

    if (upgrade.requiredAchievementId && !ACHIEVEMENTS[upgrade.requiredAchievementId]) {
      issues.push(`強化の必要実績が未定義: ${upgradeId} -> ${upgrade.requiredAchievementId}`);
    }

    if (upgrade.requiredUpgradeId) {
      if (!UPGRADE_DEFINITIONS[upgrade.requiredUpgradeId]) {
        issues.push(`強化の前提強化が未定義: ${upgradeId} -> ${upgrade.requiredUpgradeId}`);
      } else if (upgrade.requiredUpgradeId === upgradeId) {
        issues.push(`強化が自分自身を前提にしている: ${upgradeId}`);
      }
    }

    if (upgrade.kind === "skillUnlock") {
      const skill = SKILL_DEFINITIONS[upgrade.skillId];
      if (!skill) {
        issues.push(`強化の技IDが未定義: ${upgradeId} -> ${upgrade.skillId}`);
      } else if (!ACTIONS[skill.actionId]) {
        issues.push(`技の行動IDが未定義: ${upgrade.skillId} -> ${skill.actionId}`);
      }
    }

    if (upgrade.kind === "talentUnlock" && !TALENT_DEFINITIONS[upgrade.talentId]) {
      issues.push(`強化の天賦IDが未定義: ${upgradeId} -> ${upgrade.talentId}`);
    }
  });

  return issues;
}

function validateUpgradeTreeDefinitions() {
  const issues = [];
  const validNodeTypes = new Set(Object.values(UPGRADE_NODE_TYPES));
  const validBranchIds = new Set(Object.keys(UPGRADE_TREE_BRANCHES));

  Object.entries(UPGRADE_TREE_BRANCHES).forEach(([branchId, branch]) => {
    if (!Number.isFinite(branch.order)) {
      issues.push(`upgrade tree branch order is invalid: ${branchId}`);
    }
    if (branch.radialAngle !== undefined && !Number.isFinite(branch.radialAngle)) {
      issues.push(`upgrade tree branch radial angle is invalid: ${branchId} -> ${branch.radialAngle}`);
    }
  });

  Object.entries(UPGRADE_TREE_NODES).forEach(([upgradeId, node]) => {
    if (!UPGRADE_DEFINITIONS[upgradeId]) {
      issues.push(`強化ツリーノードの強化IDが未定義: ${upgradeId}`);
      return;
    }

    if (!validNodeTypes.has(node.type)) {
      issues.push(`強化ツリーノードの種類が未定義: ${upgradeId} -> ${node.type}`);
    }

    if (!node.branch || typeof node.branch !== "string") {
      issues.push(`強化ツリーノードの枝が未設定: ${upgradeId}`);
    } else if (!UPGRADE_TREE_BRANCHES[node.branch]) {
      issues.push(`強化ツリーノードの枝が未定義: ${upgradeId} -> ${node.branch}`);
    }

    if (node.iconKey && !UPGRADE_NODE_ICON_DEFINITIONS[node.iconKey]) {
      issues.push(`強化ツリーノードのアイコンが未定義: ${upgradeId} -> ${node.iconKey}`);
    }

    if (node.visualTheme && !UPGRADE_TREE_BRANCHES[node.visualTheme]) {
      issues.push(`強化ツリーノードの表示テーマが未定義: ${upgradeId} -> ${node.visualTheme}`);
    }

    if (node.layoutGroup && !validBranchIds.has(node.layoutGroup)) {
      issues.push(`upgrade tree node layout group is undefined: ${upgradeId} -> ${node.layoutGroup}`);
    }

    if (node.layoutRing !== undefined && (!Number.isInteger(node.layoutRing) || node.layoutRing < 0)) {
      issues.push(`upgrade tree node layout ring is invalid: ${upgradeId} -> ${node.layoutRing}`);
    }

    if (node.layoutAngle !== undefined && !Number.isFinite(node.layoutAngle)) {
      issues.push(`upgrade tree node layout angle is invalid: ${upgradeId} -> ${node.layoutAngle}`);
    }

    if (node.layoutOrder !== undefined && !Number.isFinite(node.layoutOrder)) {
      issues.push(`upgrade tree node layout order is invalid: ${upgradeId} -> ${node.layoutOrder}`);
    }

    if (!Number.isInteger(node.tier) || node.tier < 0) {
      issues.push(`強化ツリーノードの段階が不正: ${upgradeId} -> ${node.tier}`);
    }

    if (typeof node.position?.x !== "number" || typeof node.position?.y !== "number") {
      issues.push(`強化ツリーノードの座標が不正: ${upgradeId}`);
    }

    if (!Array.isArray(node.parentUpgradeIds)) {
      issues.push(`強化ツリーノードの親ID配列が未設定: ${upgradeId}`);
      return;
    }

    if (node.allowCrossBranchParentIds && !Array.isArray(node.allowCrossBranchParentIds)) {
      issues.push(`強化ツリーノードの別枝親許可ID配列が不正: ${upgradeId}`);
    }

    node.parentUpgradeIds.forEach((parentUpgradeId) => {
      if (!UPGRADE_DEFINITIONS[parentUpgradeId]) {
        issues.push(`強化ツリーノードの親強化IDが未定義: ${upgradeId} -> ${parentUpgradeId}`);
      } else if (parentUpgradeId === upgradeId) {
        issues.push(`強化ツリーノードが自分自身を親にしている: ${upgradeId}`);
      }
    });

    (node.allowCrossBranchParentIds ?? []).forEach((parentUpgradeId) => {
      if (!UPGRADE_DEFINITIONS[parentUpgradeId]) {
        issues.push(`強化ツリーノードの別枝親許可IDが未定義: ${upgradeId} -> ${parentUpgradeId}`);
      }
    });
  });

  Object.keys(UPGRADE_DEFINITIONS).forEach((upgradeId) => {
    if (!UPGRADE_TREE_NODES[upgradeId]) {
      issues.push(`強化ツリーノード未定義: ${upgradeId}`);
    }
  });

  issues.push(...validateUpgradeTreeConnectorAlignment());

  return issues;
}

function validateUpgradeTreeConnectorAlignment() {
  const issues = [];
  const groups = groupUpgradeTreeEntriesByBranch(Object.entries(UPGRADE_DEFINITIONS));

  groups.forEach(([branch, entries]) => {
    const sortedEntries = [...entries].sort(compareUpgradeTreeEntries);
    const entriesByPath = groupUpgradeTreeEntriesByPath(entries);

    sortedEntries.forEach(([upgradeId, upgrade], index) => {
      const node = getUpgradeTreeNode(upgradeId, upgrade);

      node.parentUpgradeIds.forEach((parentUpgradeId) => {
        const parentUpgrade = UPGRADE_DEFINITIONS[parentUpgradeId];
        if (!parentUpgrade) return;

        const parentNode = getUpgradeTreeNode(parentUpgradeId, parentUpgrade);
        if (parentNode.branch !== node.branch) {
          if (!node.allowCrossBranchParentIds?.includes(parentUpgradeId)) {
            issues.push(`強化ツリー別枝の親条件が未許可: ${upgradeId} -> ${parentUpgradeId}`);
          }
          return;
        }

        const parentIndex = sortedEntries.findIndex(([entryUpgradeId]) => entryUpgradeId === parentUpgradeId);
        if (parentIndex === -1) return;
        if (parentIndex >= index) {
          issues.push(`強化ツリー親条件が表示順と逆行: ${upgradeId} -> ${parentUpgradeId}`);
        }
      });
    });

    entriesByPath.forEach(([path, pathEntries]) => {
      pathEntries.forEach(([upgradeId], index) => {
        const node = getUpgradeTreeNode(upgradeId);

        if (index === 0) {
          if (path !== "main" && !node.parentUpgradeIds.some((parentUpgradeId) => {
            const parentNode = UPGRADE_TREE_NODES[parentUpgradeId];
            return parentNode?.branch === branch && getUpgradeTreePathName(parentNode) === "main";
          })) {
            issues.push(`強化ツリー側枝の親条件が主線に接続していない: ${branch} ${upgradeId}`);
          }
          return;
        }

        const [previousUpgradeId] = pathEntries[index - 1];
        const hasEarlierVisibleParent = node.parentUpgradeIds.some((parentUpgradeId) => {
          const parentNode = UPGRADE_TREE_NODES[parentUpgradeId];
          if (!parentNode || parentNode.branch !== branch) return false;
          const parentIndex = sortedEntries.findIndex(([entryUpgradeId]) => entryUpgradeId === parentUpgradeId);
          const nodeIndex = sortedEntries.findIndex(([entryUpgradeId]) => entryUpgradeId === upgradeId);
          return parentIndex !== -1 && nodeIndex !== -1 && parentIndex < nodeIndex;
        });
        if (!node.parentUpgradeIds.includes(previousUpgradeId) && !hasEarlierVisibleParent) {
          issues.push(`強化ツリー線と親条件が不一致: ${branch} ${previousUpgradeId} -> ${upgradeId}`);
        }
      });
    });
  });

  return issues;
}

function validateSkillDefinitions() {
  const issues = [];

  Object.entries(SKILL_DEFINITIONS).forEach(([skillId, skill]) => {
    if (skill.id !== skillId) {
      issues.push(`技ID不一致: ${skillId} / ${skill.id}`);
    }

    const action = ACTIONS[skill.actionId];
    if (!action) {
      issues.push(`技の行動IDが未定義: ${skillId} -> ${skill.actionId}`);
    } else if (action.requiresSkill && action.requiresSkill !== skillId) {
      issues.push(`行動の要求技IDが技定義と不一致: ${skillId} -> ${action.requiresSkill}`);
    }

    (skill.tree?.parentSkillIds ?? []).forEach((parentSkillId) => {
      if (!SKILL_DEFINITIONS[parentSkillId]) {
        issues.push(`技ツリーの親技が未定義: ${skillId} -> ${parentSkillId}`);
      }
    });
  });

  return issues;
}

function validateTalentDefinitions() {
  const issues = [];
  const validCategories = new Set(Object.values(TALENT_CATEGORIES));
  const validTags = new Set(Object.values(TALENT_TAGS));

  Object.entries(TALENT_DEFINITIONS).forEach(([talentId, talent]) => {
    if (talent.id !== talentId) {
      issues.push(`天賦ID不一致: ${talentId} / ${talent.id}`);
    }

    if (!validCategories.has(talent.category)) {
      issues.push(`天賦カテゴリが未定義: ${talentId} -> ${talent.category}`);
    }

    if (!Array.isArray(talent.tags)) {
      issues.push(`天賦タグが未設定: ${talentId}`);
    } else {
      talent.tags.forEach((tag) => {
        if (!validTags.has(tag)) {
          issues.push(`天賦タグが未定義: ${talentId} -> ${tag}`);
        }
      });
    }
  });

  return issues;
}

function validateWorldDataDefinitions() {
  return [
    ...validateSceneDefinitions(),
    ...validateEquipmentRewardSets(),
    ...validateEnemyDefinitions(),
    ...validateCommandDefinitions(),
  ];
}

function validateSceneDefinitions() {
  const issues = [];
  const sceneIds = new Set(SCENES.map((scene) => scene.id));
  const validDestinations = new Set([
    ...sceneIds,
    "battleHungryPilgrim",
    "battleBlackDog",
    "battleForgottenWords",
    "battleSkinEcho",
    "battleNameCollector",
    "battleWombBeast",
    "battleKnight",
    "battleCommander",
  ]);
  const validStats = new Set(PRIMARY_STATS);
  const sceneChoiceKeys = new Set();

  SCENES.forEach((scene) => {
    if (!scene.id) issues.push("シーンID未設定");
    if (sceneChoiceKeys.has(scene.id)) issues.push(`シーンID重複: ${scene.id}`);
    sceneChoiceKeys.add(scene.id);

    if (!scene.choices?.length) {
      issues.push(`シーン選択肢なし: ${scene.id}`);
    }

    if (scene.backdrop && !BACKDROP_ASSETS[scene.backdrop]) {
      issues.push(`シーン背景IDが未定義: ${scene.id} -> ${scene.backdrop}`);
    }

    scene.choices?.forEach((choice, index) => {
      const choiceLabel = `${scene.id}[${index}] ${choice.label ?? "no-label"}`;
      ["next", "nextOnCheckSuccess", "nextOnCheckFail", "nextOnMissingItem"].forEach((key) => {
        if (choice[key] && !validDestinations.has(choice[key])) {
          issues.push(`未定義の遷移先: ${choiceLabel} -> ${key}:${choice[key]}`);
        }
      });

      issues.push(...validateRewards(choice.rewards ?? [], choiceLabel, validStats));
      issues.push(...validateRewards(choice.missingRewards ?? [], `${choiceLabel} missing`, validStats));
    });
  });

  Object.entries(getExplorationCheckDefinitions()).forEach(([sceneId, checks]) => {
    if (!sceneIds.has(sceneId)) {
      issues.push(`探索判定のシーンIDが未定義: ${sceneId}`);
    }

    checks.forEach((check, index) => {
      const label = `探索判定 ${sceneId}[${index}]`;
      if (!validStats.has(check.stat)) {
        issues.push(`探索判定の能力値が未定義: ${label} -> ${check.stat}`);
      }
      issues.push(...validateRewards(check.successEffects ?? [], `${label} success`, validStats));
      issues.push(...validateRewards(check.failEffects ?? [], `${label} fail`, validStats));
    });
  });

  return issues;
}

function validateRewards(rewards, source, validStats) {
  const issues = [];
  const rewardTypes = new Set(["item", "itemSpend", "stat", "hpDamage", "hpHeal", "curse", "battleEffect", "equipmentSet"]);

  rewards.forEach((reward, index) => {
    const label = `${source} reward[${index}]`;
    if (!rewardTypes.has(reward.type)) {
      issues.push(`報酬タイプが未定義: ${label} -> ${reward.type}`);
      return;
    }

    if ((reward.type === "item" || reward.type === "itemSpend") && !ITEMS[reward.itemId]) {
      issues.push(`報酬アイテムIDが未定義: ${label} -> ${reward.itemId}`);
    }

    if (reward.type === "stat" && !validStats.has(reward.stat)) {
      issues.push(`報酬能力値が未定義: ${label} -> ${reward.stat}`);
    }

    if (reward.type === "equipmentSet" && !EQUIPMENT_REWARD_SETS[reward.setId]) {
      issues.push(`装備報酬セットが未定義: ${label} -> ${reward.setId}`);
    }

    if (reward.type === "battleEffect") {
      const effect = reward.effect ?? {};
      if (effect.enemyId && !ENEMY_TEMPLATES[effect.enemyId]) {
        issues.push(`戦闘効果の敵IDが未定義: ${label} -> ${effect.enemyId}`);
      }
    }
  });

  return issues;
}

function validateEquipmentRewardSets() {
  const issues = [];
  const validSlots = new Set(["weapon", "gear"]);

  Object.entries(EQUIPMENT_REWARD_SETS).forEach(([setId, set]) => {
    if (!set.options?.length) {
      issues.push(`装備報酬セットの選択肢なし: ${setId}`);
    }

    set.options?.forEach((item, index) => {
      const label = `${setId}.options[${index}]`;
      if (!item?.name) issues.push(`装備報酬の装備名なし: ${label}`);
      if (!validSlots.has(item?.slot)) issues.push(`装備報酬のslotが未定義: ${label} -> ${item?.slot}`);
      if (item?.slot === "weapon" && !WEAPON_TYPE_LABELS[item.weaponType]) {
        issues.push(`武器種が未定義: ${label} -> ${item.weaponType}`);
      }
    });
  });

  return issues;
}

function validateEnemyDefinitions() {
  const issues = [];

  Object.entries(ENEMY_TEMPLATES).forEach(([enemyId, enemy]) => {
    if (enemy.id !== enemyId) issues.push(`敵ID不一致: ${enemyId} / ${enemy.id}`);
    if (enemy.backdrop && !BACKDROP_ASSETS[enemy.backdrop]) {
      issues.push(`敵背景IDが未定義: ${enemyId} -> ${enemy.backdrop}`);
    }
    if (enemy.artId && !ENEMY_ART_ASSETS[enemy.artId]) {
      issues.push(`敵アートIDが未定義: ${enemyId} -> ${enemy.artId}`);
    }
    if (!enemy.artId && !enemy.art) {
      issues.push(`敵アート未設定: ${enemyId}`);
    }
    if (!ENEMY_BEHAVIORS[enemy.behaviorId]) {
      issues.push(`敵の行動型が未定義: ${enemyId} -> ${enemy.behaviorId}`);
    }
  });

  Object.entries(ENEMY_ACTION_TABLES).forEach(([tableId, table]) => {
    Object.entries(table).forEach(([die, patterns]) => {
      const value = Number(die);
      if (!Number.isInteger(value) || value < 1 || value > 6) {
        issues.push(`敵行動表の出目が不正: ${tableId} -> ${die}`);
      }
      issues.push(...validateEnemyActionPatterns(patterns, `敵行動表 ${tableId}.${die}`));
    });
  });

  Object.entries(ENEMY_FORCED_ACTION_RULES).forEach(([behaviorId, rules]) => {
    if (!ENEMY_BEHAVIORS[behaviorId]) {
      issues.push(`強制行動ルールの行動型が未定義: ${behaviorId}`);
    }

    rules.forEach((rule) => {
      issues.push(...validateEnemyActionPatterns(rule.patterns, `強制行動 ${behaviorId}.${rule.id}`));
    });
  });

  Object.entries(ENEMY_BEHAVIORS).forEach(([behaviorId, behavior]) => {
    if (behavior.id !== behaviorId) issues.push(`敵行動型ID不一致: ${behaviorId} / ${behavior.id}`);
    if (!behavior.actionTable) issues.push(`敵行動型の通常表なし: ${behaviorId}`);
    behavior.phases?.forEach((phase) => {
      if (!phase.actionTable) issues.push(`敵行動型フェーズの行動表なし: ${behaviorId}.${phase.id}`);
    });
  });

  return issues;
}

function validateEnemyActionPatterns(patterns = [], source) {
  const issues = [];

  if (!patterns.length) {
    issues.push(`敵行動パターンなし: ${source}`);
    return issues;
  }

  patterns.forEach((pattern, patternIndex) => {
    if (!Array.isArray(pattern) || pattern.length === 0) {
      issues.push(`敵行動パターンが空: ${source}[${patternIndex}]`);
      return;
    }

    pattern.forEach((actionId) => {
      if (!ENEMY_ACTIONS[actionId]) {
        issues.push(`敵行動IDが未定義: ${source}[${patternIndex}] -> ${actionId}`);
      }
    });
  });

  return issues;
}

function validateCommandDefinitions() {
  const issues = [];

  COMMAND_CATEGORIES.forEach((category) => {
    category.actions.forEach((actionId) => {
      if (!ACTIONS[actionId]) {
        issues.push(`コマンドカテゴリの行動IDが未定義: ${category.id} -> ${actionId}`);
      }
    });
  });

  ITEM_DISPLAY_ORDER.forEach((itemId) => {
    if (!ITEMS[itemId]) issues.push(`アイテム表示順のIDが未定義: ${itemId}`);
  });

  return issues;
}

function getExplorationCheckDefinitions() {
  return {
    caveMouth: [
      {
        match: "壁の文字",
        stat: "pow",
        target: 4,
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveSootPilgrimRoad: [
      {
        match: "足跡",
        stat: "dex",
        target: 4,
        successEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "hungryPilgrim",
              hpDamage: 2,
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "灰",
        stat: "pow",
        target: 5,
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "布切れ",
        stat: "dex",
        target: 4,
        successEffects: [
          { type: "item", itemId: "oldOffering", amount: 1 },
          { type: "item", itemId: "potion", amount: 1 },
        ],
        failEffects: [
          { type: "item", itemId: "oldOffering", amount: 1 },
          { type: "hpDamage", amount: 1 },
        ],
      },
    ],
    caveNameScrapedStone: [
      {
        match: "黒い血",
        stat: "pow",
        target: 5,
        successEffects: [{ type: "stat", stat: "con", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "削られた名",
        stat: "pow",
        target: 5,
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "石碑",
        stat: "str",
        target: 7,
        successEffects: [
          { type: "stat", stat: "str", amount: 1 },
          { type: "curse", amount: -1 },
        ],
        failEffects: [{ type: "hpDamage", amount: 3 }],
      },
    ],
    caveBoneDie: [
      {
        match: "骰子を振る",
        stat: "luck",
        target: 5,
        successEffects: [{ type: "stat", stat: "luck", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "六の目",
        stat: "pow",
        target: 6,
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveSleepingBlackDog: [
      {
        match: "脇",
        stat: "dex",
        target: 7,
        successEffects: [{ type: "stat", stat: "dex", amount: 1 }],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "武器",
        stat: "str",
        target: 6,
        successEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "blackDog",
              hpDamage: 2,
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
    ],
    caveBeastWater: [
      {
        match: "黒い水",
        stat: "con",
        target: 6,
        successEffects: [{ type: "stat", stat: "con", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "水面",
        stat: "pow",
        target: 7,
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "水の中",
        stat: "luck",
        target: 8,
        successEffects: [{ type: "equipmentSet", setId: "chapelRelics" }],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
    ],
    caveHungryAltar: [
      {
        match: "灰を食べる",
        stat: "con",
        target: 8,
        successEffects: [{ type: "stat", stat: "str", amount: 1 }],
        failEffects: [{ type: "hpDamage", amount: 2 }],
      },
      {
        match: "祭壇の奥",
        stat: "int",
        target: 7,
        successEffects: [{ type: "stat", stat: "int", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveAshRest: [
      {
        match: "瞑想",
        stat: "pow",
        target: 6,
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [],
      },
    ],
    caveSkinningRoom: [
      {
        match: "吊られた装具",
        stat: "dex",
        target: 9,
        successEffects: [{ type: "equipmentSet", setId: "chapelRelics" }],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "床の跡",
        stat: "pow",
        target: 7,
        successEffects: [{ type: "stat", stat: "pow", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveStitchedDie: [
      {
        match: "折れた武器",
        stat: "dex",
        target: 8,
        successEffects: [{ type: "stat", stat: "dex", amount: 1 }],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "黒い骰子",
        stat: "str",
        target: 9,
        successEffects: [{ type: "stat", stat: "str", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
      {
        match: "六の目",
        stat: "pow",
        target: 8,
        successEffects: [{ type: "stat", stat: "luck", amount: 1 }],
        failEffects: [{ type: "curse", amount: 1 }],
      },
    ],
    caveVolgGate: [
      {
        match: "門を押し開ける",
        stat: "con",
        target: 9,
        successEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "wombBeast",
              hpDamage: 2,
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 2 }],
      },
      {
        match: "血の跡",
        stat: "int",
        target: 10,
        successEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "wombBeast",
              hpDamage: 4,
            },
          },
        ],
        failEffects: [
          {
            type: "battleEffect",
            effect: {
              enemyId: "wombBeast",
              forceFirstEnemyDie: 6,
            },
          },
        ],
      },
    ],
    gate: [
      {
        match: "死体",
        stat: "luck",
        target: 7,
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "門",
        stat: "con",
        target: 8,
        successEffects: [
          { type: "hpHeal", amount: 2 },
          {
            type: "battleEffect",
            effect: {
              enemyId: "knight",
              hpDamage: 3,
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 1 }],
      },
      {
        match: "裏道",
        stat: "dex",
        target: 8,
        failEffects: [{ type: "hpDamage", amount: 2 }],
      },
    ],
    chapel: [
      {
        match: "石板",
        stat: "int",
        target: 8,
        successEffects: [
          { type: "stat", stat: "pow", amount: 1 },
          {
            type: "battleEffect",
            effect: {
              enemyId: "commander",
              hpDamage: 4,
            },
          },
        ],
        failEffects: [{ type: "hpDamage", amount: 2 }],
      },
      {
        match: "祈り",
        stat: "pow",
        target: 8,
        successEffects: [{ type: "stat", stat: "luck", amount: 1 }],
        failEffects: [
          { type: "hpDamage", amount: 2 },
          {
            type: "battleEffect",
            effect: {
              enemyId: "commander",
              forceFirstEnemyDie: 6,
            },
          },
        ],
      },
    ],
  };
}

els.rollButton.addEventListener("click", rollDice);
els.battleRollButton.addEventListener("click", rollDice);
els.clearQueueButton.addEventListener("click", clearQueue);
els.combatButton.addEventListener("click", executeCombat);
els.battleCombatButton.addEventListener("click", executeCombat);
els.restartButton.textContent = "CONFIG";
els.restartButton.addEventListener("click", openConfigMenu);
els.menuConfigButton.addEventListener("click", openConfigMenu);
els.itemSlots.addEventListener("click", (event) => {
  event.stopPropagation();
});
els.detailLogButton.addEventListener("click", (event) => {
  event.stopPropagation();
  toggleDetailLog();
});
els.detailLogCloseButton.addEventListener("click", (event) => {
  event.stopPropagation();
  closeDetailLog();
});
els.detailLogPanel.addEventListener("click", (event) => {
  event.stopPropagation();
});
els.runInfoCloseButton.addEventListener("click", (event) => {
  event.stopPropagation();
  closeRunInfoPanel();
});
els.runInfoPanel.addEventListener("click", (event) => {
  event.stopPropagation();
});
els.sceneBackdrop.addEventListener("click", (event) => {
  if (event.target.closest("button") || event.target.closest("#battleActionOverlay")) return;
  if (state.mode === "battle" && state.pendingCombatText) {
    advanceCombatText();
  }
});
els.floatingNotice.addEventListener("click", (event) => {
  if (state.mode !== "battle" || !state.pendingCombatText) return;
  event.stopPropagation();
  advanceCombatText();
});
els.textPanel.addEventListener("click", (event) => {
  if (event.target.closest("button")) return;
  if (state.detailLogOpen) return;

  if (state.pendingCombatText) {
    advanceCombatText();
    return;
  }

  if (state.mode === "skillLearnConfirm") {
    continueAfterLevelUp();
    return;
  }

  advanceExplorationText();
});
els.equipmentButton.addEventListener("click", toggleRunInfoPanel);
document.addEventListener("contextmenu", (event) => {
  if (state.mode !== "battle" || !state.activeCommandCategory) return;
  event.preventDefault();
  backToCommandCategories();
});
document.addEventListener("click", closeItemMenu);

validateGameDataDefinitions();
renderMainMenu();







