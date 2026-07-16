const SCENES = [
  {
    id: "caveMouth",
    speaker: "洞窟入り口",
    backdrop: "caveMouth",
    text:
      "牙のような岩々の間から吹く湿った風が頬を撫でる。壁面の随所には、爪痕にも似た古の文字が刻まれている。",
    choices: [
      {
        label: "牙の間を進む",
        result: "岩の牙をくぐると、足運びが洞窟の狭さに馴染んでいく。背後の外気が細く途切れた。",
        rewards: [{ type: "stat", stat: "dex", amount: 1 }],
        rewardNote: "DEX +1",
        next: "caveSootPilgrimRoad",
      },
      {
        label: "壁の文字を解読する",
        result: "壁から視線を外し、洞窟の奥へ進む。湿った風の中に、獣の息遣いのような音が混じった。",
        rewards: [],
        rewardNote: "成功時: POW +1 / 失敗時: 呪い +1",
        next: "caveSootPilgrimRoad",
      },
    ],
  },
  {
    id: "caveSootPilgrimRoad",
    speaker: "煤けた巡礼路",
    backdrop: "caveSootPilgrimRoad",
    text:
      "洞窟の床に、古い足跡が続いている。足跡は灰にまみれ、ところどころで途切れている。壁際には、焼けた布切れと細い骨片が、供物のように寄せられている。",
    choices: [
      {
        label: "足跡をたどる",
        result: "足跡の先で、祈りとも呻きともつかない声が反響した。飢えた巡礼者が闇の奥から近づいてくる。",
        rewards: [],
        rewardNote: "成功時: 飢えた巡礼者 HP -2 / 失敗時: HP -1",
        next: "battleHungryPilgrim",
      },
      {
        label: "灰を調べる",
        result: "灰を払って立ち上がる。ここを通った者たちは、名前より先に人の声を失ったらしい。",
        rewards: [],
        rewardNote: "成功時: POW +1 / 失敗時: 呪い +1",
        next: "battleHungryPilgrim",
      },
      {
        label: "布切れと骨片を拾う",
        result: "焼けた布切れと細い骨片をまとめる。粗末な供物であっても、この洞窟では何かの意味を持つ。",
        rewards: [],
        rewardNote: "成功時: 古い供物 +1 / 薬瓶 +1 / 失敗時: 古い供物 +1 / HP -1",
        next: "battleHungryPilgrim",
      },
    ],
  },
  {
    id: "caveNameScrapedStone",
    speaker: "名を削られた石",
    backdrop: "caveNameScrapedStone",
    text:
      "通路の脇に、低い石碑がいくつも並んでいる。どの石碑も、名前の部分だけが深く削られている。ひとつだけ、削られた跡から黒い血が滲んでいた。",
    choices: [
      {
        label: "黒い血を拭う",
        result: "指先に残った冷たさを振り払い、石碑の列を離れる。",
        rewards: [],
        rewardNote: "成功時: CON +1 / 失敗時: 呪い +1",
        next: "caveBoneDie",
      },
      {
        label: "削られた名の跡を読む",
        result: "声に出さないまま、削られた名の跡を記憶に沈める。空白だけが妙に重い。",
        rewards: [],
        rewardNote: "成功時: POW +1 / 失敗時: 呪い +1",
        next: "caveBoneDie",
      },
      {
        label: "石碑を砕く",
        result: "砕けた石片が床を転がる。乾いた灰と、削られた名の残り香がこぼれた。",
        rewards: [],
        rewardNote: "成功時: STR +1 / 呪い -1 / 失敗時: HP -3",
        next: "caveBoneDie",
      },
    ],
  },
  {
    id: "caveBoneDie",
    speaker: "骨の骰子",
    backdrop: "caveBoneDie",
    text:
      "低い祭壇の上に、骨で作られた骰子が置かれている。何年も触れられていないはずなのに、白い面だけが湿っている。六の目だけが、刃物でえぐられたように深く刻まれている。",
    choices: [
      {
        label: "骰子を振る",
        result: "骨の骰子が祭壇の上で乾いた音を立てる。奥の道で、まだ名を持つ者の気配が揺れた。",
        rewards: [],
        rewardNote: "成功時: LUCK +1 / 失敗時: 呪い +1",
        next: "caveSleepingBlackDog",
      },
      {
        label: "六の目を調べる",
        result: "六の目から視線を外す。これは祝福ではなく、誰かが禁じられた結果を欲しがった痕だ。",
        rewards: [],
        rewardNote: "成功時: POW +1 / 失敗時: 呪い +1",
        next: "caveSleepingBlackDog",
      },
      {
        label: "触れずに進む",
        result: "骨の骰子を振らず、祭壇の横を通り過ぎる。禁じられた出目から目を離すと、呼吸が少しだけ整った。",
        rewards: [{ type: "hpHeal", amount: 2 }],
        rewardNote: "HP +2",
        next: "caveSleepingBlackDog",
      },
    ],
  },
  {
    id: "caveSleepingBlackDog",
    speaker: "眠る黒犬",
    backdrop: "caveSleepingBlackDog",
    text:
      "通路の中央で、黒い犬が眠っている。痩せた背には肋骨が浮き、口元だけが赤く濡れている。周囲に散っているのは食べ残しではない。誰かが捧げたものの欠片だ。",
    choices: [
      {
        label: "古い供物を置く",
        result: "供物を置くと、黒犬は片目だけを開いた。やがて鼻先でそれを押さえ、こちらへ道を譲った。",
        missingResult: "供物を探したが、差し出せるものはない。黒犬が目を開ける。",
        requiredItemId: "oldOffering",
        rewards: [
          { type: "itemSpend", itemId: "oldOffering", amount: 1 },
          { type: "curse", amount: -1 },
        ],
        rewardNote: "古い供物あり: 古い供物 -1 / 呪い -1 / なし: 戦闘",
        next: "caveBeastWater",
        nextOnMissingItem: "battleBlackDog",
      },
      {
        label: "静かに脇を抜ける",
        result: "息を殺し、黒犬の爪先を避けて進む。背後で、眠ったままの喉が低く鳴った。",
        rewards: [],
        rewardNote: "成功時: DEX +1 / 戦闘回避 / 失敗時: HP -1 / 戦闘",
        nextOnCheckSuccess: "caveBeastWater",
        nextOnCheckFail: "battleBlackDog",
        next: "battleBlackDog",
      },
      {
        label: "武器で追い払う",
        result: "武器を構えると、黒犬はゆっくりと起き上がった。眠っていたのではない。待っていたのだ。",
        rewards: [],
        rewardNote: "成功時: 眠る黒犬 HP -2 / 失敗時: HP -1",
        next: "battleBlackDog",
      },
    ],
  },
  {
    id: "caveBeastWater",
    speaker: "獣の水場",
    backdrop: "caveBeastWater",
    text:
      "岩のくぼみに、黒い水が溜まっている。水面を覗き込むと、自分の顔ではなく、痩せた獣の顔が映った。獣の口元だけが濡れている。こちらが喉を鳴らすより先に、水面が小さく揺れた。",
    choices: [
      {
        label: "黒い水を飲む",
        result: "水は冷たい。喉を通るほど、身体の奥で獣の熱が目を覚ます。",
        rewards: [],
        rewardNote: "成功時: CON +1 / 失敗時: 呪い +1",
        next: "battleForgottenWords",
      },
      {
        label: "水面の獣を見る",
        result: "水面の獣は、こちらより先に目を逸らした。奥で待つものが、まだ言葉を持っていた頃の影が見える。",
        rewards: [],
        rewardNote: "成功時: POW +1 / 失敗時: 呪い +1",
        next: "battleForgottenWords",
      },
      {
        label: "水の中を探る",
        result: "指先が冷え切った水底を探る。ぬめった石の間に、誰かが落とした小さな品が沈んでいた。",
        rewards: [],
        rewardNote: "成功時: 装具候補 / 失敗時: HP -1",
        next: "battleForgottenWords",
      },
    ],
  },
  {
    id: "caveHungryAltar",
    speaker: "空腹の祭壇",
    backdrop: "caveHungryAltar",
    text:
      "通路の奥に、腹を開いたような形の祭壇がある。石のくぼみには、食べ物に似せた灰が盛られている。近づくと、腹の底が小さく鳴った。少し遅れて、祭壇の奥から同じ音が返る。",
    choices: [
      {
        label: "供物を置く",
        result: "供物を置くと、祭壇の奥から返っていた腹の音が止んだ。かわりに、灰の下から細い息が漏れる。",
        missingResult: "供物を置こうとして、空の手だけを見つめる。祭壇の奥から、飢えた音が返った。",
        requiredItemId: "oldOffering",
        rewards: [
          { type: "itemSpend", itemId: "oldOffering", amount: 1 },
          { type: "hpHeal", amount: 3 },
        ],
        rewardNote: "古い供物あり: 古い供物 -1 / HP +3 / なし: 呪い +1",
        next: "caveAshRest",
        nextOnMissingItem: "caveAshRest",
        missingRewards: [{ type: "curse", amount: 1 }],
      },
      {
        label: "灰を食べる",
        result: "灰は味を持たない。だが飲み込んだ後、胃の底で誰かの飢えがこちらを見上げた。",
        rewards: [],
        rewardNote: "成功時: STR +1 / 失敗時: HP -2",
        next: "caveAshRest",
      },
      {
        label: "祭壇の奥を覗く",
        result: "奥には何もない。何もない場所へ向かって、無数の歯形だけが刻まれていた。",
        rewards: [],
        rewardNote: "成功時: INT +1 / 失敗時: 呪い +1",
        next: "caveAshRest",
      },
    ],
  },
  {
    id: "caveAshRest",
    speaker: "灰の休所",
    backdrop: "caveAshRest",
    text:
      "洞窟の途中に、灰を敷き詰めた小さな休み場がある。壁には無数の手形が残されている。ここだけは、獣の息づかいも、遠くの足音も聞こえない。",
    choices: [
      {
        label: "灰の上で休む",
        result: "灰は冷たい。横たわると、痛みだけが少し遠のいた。",
        rewards: [{ type: "hpHeal", amount: 5 }],
        rewardNote: "HP +5",
        next: "caveSkinningRoom",
      },
      {
        label: "瞑想する",
        result: "呼吸を数える。洞窟の奥で聞こえていた獣の音が、一瞬だけ自分の鼓動に重なった。",
        rewards: [],
        rewardNote: "成功時: POW +1 / 失敗時: ペナルティなし",
        next: "caveSkinningRoom",
      },
      {
        label: "呼吸を沈める",
        result: "灰の上で呼吸を沈める。遠くの獣の息づかいが、自分の内側で小さく形を変えた。",
        rewards: [],
        rewardNote: "習得可能な技がある場合: 技を1つ習得 / ない場合: 追加効果なし",
        skillLearn: true,
        next: "caveSkinningRoom",
      },
    ],
  },
  {
    id: "caveSkinningRoom",
    speaker: "皮剥ぎの間",
    backdrop: "caveSkinningRoom",
    text:
      "天井から、布と革と錆びた鎧の切れ端が吊られている。風もないのに、それらはゆっくりと揺れている。床には、何かを脱ぎ捨てたような跡がいくつも残っている。だが、ここを出ていった足跡はない。",
    choices: [
      {
        label: "吊られた装具を取る",
        result: "吊られた装具へ手を伸ばす。革の奥で、まだ温かい何かがぬるりと動いた。",
        rewards: [],
        rewardNote: "成功時: 装具候補 / 失敗時: HP -1 / 戦闘",
        nextOnCheckSuccess: "caveStitchedDie",
        nextOnCheckFail: "battleSkinEcho",
        next: "battleSkinEcho",
      },
      {
        label: "床の跡を調べる",
        result: "床に残った跡は、誰かが逃げた痕ではない。ここで自分を脱ぎ捨てた痕だった。",
        rewards: [],
        rewardNote: "成功時: POW +1 / 失敗時: 呪い +1 / どちらでもカワハギの残影と戦闘",
        nextOnCheckSuccess: "battleSkinEcho",
        nextOnCheckFail: "battleSkinEcho",
        next: "battleSkinEcho",
      },
      {
        label: "荷を捨てて進む",
        result: "荷の一部を灰の上に置く。洞窟はそれを見届けたように、吊られた革の揺れを止めた。",
        rewards: [{ type: "hpDamage", amount: 1 }],
        rewardNote: "HP -1",
        next: "caveStitchedDie",
      },
    ],
  },
  {
    id: "caveStitchedDie",
    speaker: "縫われた骰子",
    backdrop: "caveStitchedDie",
    text:
      "小部屋の中央に、黒い骰子がある。それは転がったのではなく、六の目を上にして床に縫い止められている。周囲には、折れた武器と白い指の骨が散らばっている。",
    choices: [
      {
        label: "折れた武器を拾う",
        result: "折れた刃を拾い上げる。刃は軽い。軽すぎて、持ち主の手だけが重かったのだと分かる。",
        rewards: [],
        rewardNote: "成功時: DEX +1 / 失敗時: HP -1",
        next: "battleNameCollector",
      },
      {
        label: "黒い骰子を砕く",
        result: "床に縫われた骰子へ刃を振り下ろす。六の目を留める糸が、肉のように裂けた。",
        rewards: [],
        rewardNote: "成功時: STR +1 / 失敗時: 呪い +1",
        next: "battleNameCollector",
      },
      {
        label: "六の目を見る",
        result: "六の目を見つめる。出目が固定されているのではない。誰かが、固定されることを選んだのだ。",
        rewards: [],
        rewardNote: "成功時: LUCK +1 / 失敗時: 呪い +1",
        next: "battleNameCollector",
      },
    ],
  },
  {
    id: "caveVolgGate",
    speaker: "ヴォルグの門",
    backdrop: "caveVolgGate",
    text:
      "洞窟の最奥に、巨大な獣の頭骨めいた門がある。奥からは低い呼吸音が聞こえる。刻まれた文字はない。ただ、門の牙には古い血がこびりついている。",
    choices: [
      {
        label: "門を押し開ける",
        result: "門は重い。押し開けるたび、牙の隙間から生温い息が漏れた。",
        rewards: [],
        rewardNote: "成功時: 胎内の番獣 HP -2 / 失敗時: HP -2",
        next: "battleWombBeast",
      },
      {
        label: "血の跡を調べる",
        result: "古い血は乾いていない。門の奥にいるものが、まだこちらの匂いを知らないことだけは分かる。",
        rewards: [],
        rewardNote: "成功時: 胎内の番獣 HP -4 / 失敗時: 初回敵出目 6",
        next: "battleWombBeast",
      },
      {
        label: "自分の血を差し出す",
        result: "掌を切り、血を牙に塗る。門の奥の呼吸が、一度だけこちらと同じ速さになった。",
        rewards: [
          { type: "hpDamage", amount: 3 },
          {
            type: "battleEffect",
            effect: {
              enemyId: "wombBeast",
              hpDamage: 3,
              text: "血を牙に塗り、番獣の呼吸を乱す。胎内の番獣 HP -3。",
            },
          },
        ],
        rewardNote: "HP -3 / 胎内の番獣 HP -3",
        next: "battleWombBeast",
      },
    ],
  },
  {
    id: "gate",
    speaker: "探検家",
    backdrop: "oldRuins",
    text:
      "夜の帳に沈む王都の外門へたどり着いた。崩れた紋章の下で、古い血の匂いだけがまだ乾いていない。",
    choices: [
      {
        label: "門の死体を調べる",
        result: "革袋から薬瓶と火付け油を見つけた。",
        rewards: [
          { type: "item", itemId: "potion", amount: 1 },
          { type: "item", itemId: "fireOil", amount: 1 },
        ],
        next: "battleKnight",
      },
      {
        label: "崩れた門を押し開く",
        result: "重い門を押し開いた。CON +1、しかし手傷を負った。HP -2。",
        rewards: [
          { type: "stat", stat: "con", amount: 1 },
          { type: "hpDamage", amount: 2 },
        ],
        next: "battleKnight",
      },
      {
        label: "裏道を探す",
        result: "崩れた外壁の影に、礼拝堂へ抜ける細い道を見つけた。古い解毒薬も拾った。",
        rewards: [{ type: "item", itemId: "antidote", amount: 1 }],
        rewardNote: "成功時: 騎士戦を回避",
        nextOnCheckSuccess: "chapel",
        nextOnCheckFail: "battleKnight",
      },
    ],
  },
  {
    id: "chapel",
    speaker: "探検家",
    backdrop: "chapel",
    text:
      "騎士を退けた先に、焼け落ちた礼拝堂があった。祭壇には王国最後の日を記した灰色の石板が残されている。",
    choices: [
      {
        label: "石板を読む",
        result: "王は騎士団へ不死の誓約を強いた。INT +1。",
        rewards: [{ type: "stat", stat: "int", amount: 1 }],
        rewardNote: "成功時: 騎士団長 HP -4",
        next: "curseRelief",
      },
      {
        label: "黒い祈りを捧げる",
        result: "冷たい加護が指先に宿る。LUCK +4。",
        rewards: [
          { type: "stat", stat: "luck", amount: 4 },
          { type: "curse", amount: 1 },
        ],
        rewardNote: "失敗時: 騎士団長の初回敵出目 6",
        next: "curseRelief",
      },
    ],
  },
  {
    id: "curseRelief",
    speaker: "探検家",
    backdrop: "chapel",
    text:
      "礼拝堂の奥には、灰をかぶった小さな祭壇が残されていた。割れた器の底で、紫の火だけが静かに燃えている。",
    choices: [
      {
        label: "聖水を汲む",
        result: "紫の火が一瞬だけ白く変わり、器の底に聖水が満ちた。",
        rewards: [
          { type: "item", itemId: "holyWater", amount: 1 },
          { type: "equipmentSet", setId: "chapelRelics" },
        ],
        next: "battleCommander",
      },
      {
        label: "祭壇を無視して進む",
        result: "紫の火を背に、さらに奥へ進んだ。",
        rewards: [],
        next: "battleCommander",
      },
    ],
  },
];

