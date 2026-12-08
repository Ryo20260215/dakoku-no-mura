/* ════════════════════════════════════════════════════════════════════
   打刻の村 — « L'Aventure du Dojo » (module séparé, V1)
   Ne modifie pas app.js : ce fichier vit à côté, chargé après lui.
   État : bloc `dojo` dans player_state.data (P.dojo), sauvegardé par
   le save() global de l'appli, + copie de secours propre au module
   dans localStorage (restauration si une adoption MJ écrase le bloc).
   Le générateur de plans est dans dojo-gen.js (window.DojoGen).
   ════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  const LS_KEY = "bourgPointage.dojo.v1";
  const ASSETS = "assets/dojo/";
  const $id = function (id) { return document.getElementById(id); };

  /* ── Textes embarqués (contenu préparé à l'avance, spec §10) ── */
  const SCENE_OUVERTURE = [
    ["語り手", "道場は何世紀も眠っている。ほこりはここでの暮らしに慣れ、ランタンはもう灯らない。"],
    ["語り手", "中央、刻まれた円の上で、誰かが瞑想している。眠ってはいない。待っている。"],
    ["コノヨザル", "来たか。"],
    ["コノヨザル", "この道場は俺のものだった。今もそうだ、亡霊のやり方でな。取り憑いてはいるが、治めてはいない。"],
    ["コノヨザル", "七つのドラゴンボールが、この暗闇に眠っている。試練ごとに一つ。願いを叶えるという。俺の願いは、何世紀も待っている。"],
    ["コノヨザル", "俺は触れられない。生きている手が要る。お前たちの手だ。"],
    ["コノヨザル", "持ってきてくれ。一つずつでいい。かかるだけの時間をかけろ。試練は白帯から始めるものだ。"],
    ["語り手", "暗闇のどこかで、最初の扉に灯りがともる。"]
  ];
  const SCENE_VOEU = [
    ["語り手", "七つ目のボールが、刻まれた円の上で六つと並ぶ。七つの星、七つの光――そして突然、昼が消える。"],
    ["語り手", "道場の上の空が、真夜中のように黒くなる。ボールから金の光の柱が昇る。雲の間で、何か巨大なものがうねる。"],
    ["シェンロン", "七つのボールを集めし者よ…願いを言え。"],
    ["コノヨザル", "生きたい。"],
    ["コノヨザル", "もう打つためじゃない。教えるためだ。そして謝るためだ――生きた唇で。"],
    ["シェンロン", "よかろう。"],
    ["語り手", "光が亡霊を、砂をさらう潮のように包む。たてがみは残る。幽霊の紫は消える。膝の下の石は冷たい――本当に冷たい。幾世紀ぶりに。"],
    ["語り手", "手が床に平らにつく。そっと。もう二度と、打つために上がることはない。"],
    ["コノヨザル", "……息をしている。"],
    ["コノヨザル", "ありがとう。明日、待っている。道場は夜明けに開く。"]
  ];
  const SCENE_EPILOGUE_A = [
    ["語り手", "夜になると、スープとごはんと魚があった。ごちそうではない。だが宝物そのものだ。"],
    ["コノヨザル", "温かい。"],
    ["コノヨザル", "生きていた頃、強くなるために食べていた。味わったことはなかった。"],
    ["コノヨザル", "今夜は、おいしいから食べる。それは……ずいぶん違う。"],
    ["語り手", "全部食べた。ゆっくりと。ごはんの最後の一粒まで。"]
  ];
  const SCENE_EPILOGUE_B = [
    ["語り手", "翌日、道場は誰よりも早く目覚めていた。誰かが階段を掃いていた。"],
    ["コノヨザル", "幾世紀分のほこりだ。何日か朝が要る。"],
    ["コノヨザル", "かまわない。今は時間がある。いくらでも。"],
    ["語り手", "大きな扉を、幾世紀ぶりに大きく開いた。光が、自分の家のように入ってきた。"],
    ["コノヨザル", "道場は開いている。"]
  ];
  // Briefings et Conclusions des 7 épreuves (textes livrés le
  // 2026-12-07, briefings-epreuves.md ; voix de コノヨザル,
  // cohérence vérifiée contre fragments-histoire.md). Chaque
  // épreuve s'ouvre sur son Briefing dans la salle centrale (après
  // la scène d'ouverture pour la 1) et se ferme sur sa Conclusion
  // au retour de la Boule ; la Conclusion 7 enchaîne sur « Le vœu ».
  const BRIEFINGS = {
    1: ["一星球はこの道場のどこかに眠っている。何世紀もの時が運んだ場所に。", "ここは幾世紀も変わっていない。ほこりは俺より道を知っている。", "ゆっくり行け。道場は技を覚えるように読むものだ。まず足、次に手だ。", "どんな部屋も見くびるな。たとえ空っぽでも。小さな部屋が、大きな部屋がなくしたものを守っていることがある。"],
    2: ["二星球が待っている。だが今度の道場は、足が水につかっている。", "石は青緑に変わり、廊下は水がにじむ。湿気というものは、放っておけば必ず勝つ。", "水はすべてをすり減らす。階段も、武器も……疲れた体もだ。", "この試練の番人を探す前に、湯の部屋で温まれ。ずぶ濡れのまま川は渡れない。"],
    3: ["今度は三星球だ。ボールをくれた老いた師は、願いを叶えると言っていた。俺は一度も何も頼まなかった。", "道場はたそがれに落ちた。紫と橙の光が障子を抜け、ランタンがひとりでに灯った。", "たそがれ時は、影と壁、静けさと脅威を取り違える。", "だから入る前に見ろ。灯りがついた部屋に、走って入る義務はない。"],
    4: ["四星球は、庭に呑まれた場所で待っている。", "ツタが壁を覆い、コケが石畳を取った。師のいない道場は、やがて森に帰る。", "ゆっくり伸びるものは、最後にはすべてを覆う。放っておいた傷も同じだ。", "部屋から部屋へ、ダメージを持ち越すな。途中で手当てしろ。ほったらかしの傷は、いつか敗北になる。"],
    5: ["五星球だ。道場は冬に覆われた。白くなった木、青灰色の畳、そして外では音を立てない雪。", "寒さは体を鈍らせる。動きを遅くし、過ちを重くする。", "一気に全部を渡ろうとするな。温かい場所へ戻ることも道のうちだ。休むことも稽古のうちだ。", "長い冬は知っている。終わる。どれも、必ず。"],
    6: ["六星球はかじ場に眠る。黒い石、残り火、熱い金属の匂い。", "昔はここで武器を焼き入れた。刃は一度で鍛えはしない。打って、沈めて、硬くなるのを待つ。", "戦いが手に余るなら、恥ずかしがらず引け。手をつけた相手の霊は、その傷を残す。", "休んでから戻れ。金属が折れるのは、無理を一度重ねすぎた時だけだ。"],
    7: ["最後だ。七星球。", "道場は最初の石に戻った。刻まれた円、金、白、そして俺がよく知る霧。", "この試練の果てにいるのは、俺が正面から向き合わなかった、俺の残りだ。死んだ日のままの、俺の怒り。俺は行けない。お前たちは行ける。", "最後の部屋の前に、すべて整えろ。湯も、稽古も、呼吸も。あそこで待つものは交渉しないし、武装が足りないからといって待ってもくれない。", "行け。そして無事に戻れ。声が震えそうになるのは、その頼みだけだ。"]
  };
  const CONCLUSIONS = {
    1: ["円の上に置け。……ありがとう。", "一つの星。一つ目の怒りが、元の場所に戻った。あと六つ、あれと同じように失われている。", "休め。続きは、お前たちが整うまで待つ。俺を幾世紀も待ったんだ。お前たちの呼吸くらい待てる。"],
    2: ["二つ目だ。冷たくて、泉の底みたいに光っている。", "水はすべてを洗いはしない。知っている。だが託されたものを遠くへ運ぶ。そして時には、連れ戻す。", "道場の別の場所は、もう目覚め始めている。乾いてから行け。"],
    3: ["三つ。ほかの横に置け。", "昔、警告されたことがある。怒りの中で唱えた願いは、唱えた者に返ってくる、と。俺は怒りの中で願いを唱えたことは一度もない。", "これからも唱えない。今日も、七つ目が戻る日も。"],
    4: ["四つ。空の半分以上が戻った。", "俺は昔、手を上げたまま死んだ。その手が落ちるまで幾世紀もかかった。お前たちは開いた手で、怒りを一つずつ持ってきてくれる。", "そこに教訓がある。お前たちを待ちながら、瞑想することにしよう。"],
    5: ["五つ。……言葉が出ないのは許せ。こういう到着には、言葉の前に時間が必要なものがある。", "数えるのをやめて幾世紀も待っていた。お前たちは俺に、季節の数を返してくれている。", "あと二つ。この道場の春は、もう比喩ではない。運んでいるのはお前たちだ。"],
    6: ["六つ。一つ足りないだけなのに、円はもうずっと空っぽではなく見える。", "ある夜、この部屋に声に出して謝った。誰も答えなかった。", "今夜は、誰かが聞いている。幾世紀ぶりのことだ。大事なものすべてと同じように、ゆっくり慣れていく。"],
    7: ["ほかの横に置け。そっと。……そうだ。", "七つの怒りが、一つずつ戻り、最初の日のように円に並んだ。正面から見る。扉はどれも開けない。", "もう俺のそばにいろ。次に来るものを、生きた者たちの前で唱えたい。"]
  };
  function courrousingeScene(lines) {
    return lines.map(function (l) { return ["コノヨザル", l]; });
  }
  const FRAGMENTS = {
    1: { titre: "断片 I ― 最初の梁", texte: "冬の朝、最初の梁を一人で上げた。手は震えなかった。決して震えなかった。\n弟子たちはそのあと一人ずつ来た。強く打てば十分だと思い込んだ若者たちだ。俺は正しく打つことを教えた。\n道場は壁でも屋根でもない。毎日、同じ時刻に、証人なしに守る約束だ。\n俺は自分の約束を守る。" },
    2: { titre: "断片 II ― 過ち", texte: "彼は俺の最良の弟子だった。俺を超えられたかもしれない、唯一の弟子だ。\nある夜、彼は皆の前で俺の判断に異を唱えた。彼の言葉は覚えていない。覚えているのは自分の言葉だ。\n文の終わりまで聞かずに追い出した。扉は、俺が教えたどの打撃よりも強く閉まった。\nこの日記に彼の名は書かない。それが彼への借りだ。今も払い続けている、唯一の借りだ。" },
    3: { titre: "断片 III ― 七つのボール", texte: "谷を通りかかった老いた師が、ある夜、代金もなしに七つのドラゴンボールを置いていった。\n『七つ集まれば願いが叶う。だが怒りの中で唱えた願いは、唱えた者に返ってくる』と彼は言った。\n俺は中央の部屋の周りに並べた。願いを頼んだことは一度もない。瞑想に使った。滑らかな七つの球、触れずに正面から見る七つの怒りだ。\n夕方、光が透けると美しかった。説いていた静けさを、ボールたちが俺に教えてくれた。" },
    4: { titre: "断片 IV ― 上げた手", texte: "俺は生きてきたように死んだ。怒りの中で、あまりにも何度も。\n彼が去って何年も後、大会、挑発、余計な一言――細かいことはもう大事ではない。覚えているのは、手を上げたことと、手が落ちる前に心臓が止まったことだけだ。\n俺は手を上げたまま死んだ。弟子たちが運び、やがて散っていった。師のいない道場は、ただの屋根だ。\n誰もボールを片づけなかった。混乱の転がすままに転がっていった。" },
    5: { titre: "断片 V ― 幾世紀", texte: "中央の部屋で目覚め、それ以来そこから出られなくなった。\n生きた者の世界は手からすり抜ける。何もつかめず、動かせず、直せない。見るだけだ。\n道場のほうは俺なしで動く。部屋は滑り、通路は変わり、ボールは部屋から部屋へ、世紀ごとに少しずつ遠くへ流れる。\n弟子たちも残った。部屋の中の残響として、構えを繰り返している。入ってくる者を試す。俺が試したように。恨んではいない。" },
    6: { titre: "断片 VI ― 静けさ", texte: "静けさは打撃のようには学べない。雨のように学ぶ。十分な時間、その下に立って。\n怒りは今も時々、部屋の扉を叩く。聞こえる。もう開けない。\nある夜、空っぽの部屋に声に出して謝った。誰も答えなかった。それを言えただけで、もう十分だった。\n道場の中心で瞑想する。ボールは遠い。だが手は、ようやく落ちた。" },
    7: { titre: "断片 VII ― 待ち時間", texte: "七つのボールが目の前に集まった日、何を頼むか知っている。\n生きることだ。やり直すためではなく、続けるためだ。手を上げずに、最後にもう一度教えること。そして弟子の道がいつか俺の道と交わったら、生きた唇で謝ることだ。\nだが俺は歩けず、つかめない。生きた手と、ここまで導く辛抱強い心が要る。\nいつか、入口に足音が響く。待っている。待つことを学んだ。" }
  };
  // THÈMES DES 7 DOJOS — identités visuelles VALIDÉES par le
  // joueur (2026-12-07) : des habillages uniquement — mêmes règles
  // de jeu pour les 7 épreuves, seuls palette et décor changent.
  // Aucune mécanique propre à un dojo. La difficulté ne vient que
  // des leviers validés (taille, densité, Force des Esprits,
  // serpentin, détours, géométrie). En V1, le décor de tuiles est
  // celui des Origines pour tous ; chaque thème applique sa teinte
  // d'ambiance par-dessus la carte, et ses tuiles dédiées pourront
  // remplacer celles par défaut sans toucher au moteur :
  // 1 Origines (classique) · 2 Inondé (pierre bleu-vert, reflets
  // d'eau, mousse) · 3 Crépuscule (lumière violette/orangée,
  // lanternes allumées) · 4 Jardin envahi (lierre, gravier, vert
  // profond) · 5 Hiver (bois blanchi, gris-bleu, neige) · 6 Forge
  // (pierre noire, braises, métal) · 7 Originel (pierre ancienne,
  // or et blanc spectral, brume dorée).
  const DOJO_THEMES = [
    { name: "はじまりの道場", tint: null },
    { name: "水びたしの道場", tint: "rgba(30,110,120,0.16)" },
    { name: "たそがれの道場", tint: "rgba(150,70,110,0.12)" },
    { name: "荒れた庭の道場", tint: "rgba(40,110,50,0.14)" },
    { name: "冬の道場", tint: "rgba(170,195,220,0.16)" },
    { name: "かじ場の道場", tint: "rgba(160,60,20,0.12)" },
    { name: "原始の道場", tint: "rgba(200,170,60,0.12)" }
  ];
  // Cadres d'ambiance autour de la carte (validés par le joueur le
  // 2026-12-07, version extra-fine) : pour chaque dojo, le rectangle du
  // « trou » du cadre en fractions de l'image [x, y, largeur, hauteur] —
  // la carte se loge exactement dedans, aucune salle n'est cachée.
  const FRAME_HOLES = {
    1: [0.0794, 0.0819, 0.8413, 0.8356],
    2: [0.0537, 0.0550, 0.8925, 0.8825],
    3: [0.0575, 0.0712, 0.8850, 0.8625],
    4: [0.0612, 0.0631, 0.8775, 0.8750],
    5: [0.1050, 0.1056, 0.7906, 0.7931],
    6: [0.0762, 0.0769, 0.8475, 0.8462],
    7: [0.0881, 0.0887, 0.8237, 0.8231]
  };
  const ROOM_NAMES = {
    entree: "道場の入口", ambiance: "雰囲気の部屋",
    entrainement: "戦いの稽古の部屋", musculation: "筋トレの部屋",
    combat: "戦いの部屋", boss: "番人の部屋",
    soin: "温かい湯", objectif: "ドラゴンボールの部屋"
  };
  const BOULE_NAMES = ["一星球", "二星球", "三星球", "四星球", "五星球", "六星球", "七星球"];
  const RANK_LABEL = { eleve: "弟子の霊", confirme: "熟練の霊", sentinelle: "番兵", gardien: "道場の番人" };
  const AMBIANCE_TILES = ["ambiance"]; // identité Origines (thème 1)

  /* ── État du module ──────────────────────────────────────────── */
  function freshState() {
    return {
      v: 1, updatedAt: 0, seenIntro: false,
      unlocked: false,
      reserve: 0, boules: [], journal: [], fragments: [],
      run: null,
      sagaDone: false, courrousingeArrivalRequested: false,
      stats: { epreuves: 0, combats: 0, coffres: 0 }
    };
  }
  let S = freshState();

  function loadState() {
    let backup = null;
    try { backup = JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch (e) { backup = null; }
    const fromP = (typeof P !== "undefined" && P && P.dojo) ? P.dojo : null;
    if (fromP && backup) S = (backup.updatedAt || 0) > (fromP.updatedAt || 0) ? backup : fromP;
    else if (fromP) S = fromP;
    else if (backup) S = backup;
    else S = freshState();
    // Filets de forme (anciennes versions du bloc, champs manquants)
    const f = freshState();
    for (const k of Object.keys(f)) if (S[k] === undefined) S[k] = f[k];
    // Mode test SUPPRIMÉ (décision du joueur, 2026-12-07) : si un
    // ancien bloc de test subsiste dans l'état, il est purgé ici —
    // photos de test retirées de la Galerie (tombstones posés) et
    // épreuve de test abandonnée. Les うわさ ne sont PAS touchés :
    // le solde du joueur a déjà été régularisé à la main le
    // 2026-12-07, un débit automatique risquerait un double retrait.
    if (S.test) {
      const t = S.test;
      if (typeof P !== "undefined" && P) {
        if (Array.isArray(P.gallery) && Array.isArray(t.galleryIds) && t.galleryIds.length) {
          if (!Array.isArray(P.galleryDeleted)) P.galleryDeleted = [];
          P.gallery = P.gallery.filter(function (g) { return !g || t.galleryIds.indexOf(g.id) < 0; });
          t.galleryIds.forEach(function (id) { if (P.galleryDeleted.indexOf(id) < 0) P.galleryDeleted.push(id); });
        }
      }
      if (S.run && S.run.test) S.run = null;
      delete S.test;
      if (typeof P !== "undefined" && P) P.dojo = S;
      persist();
      return;
    }
    if (typeof P !== "undefined" && P) P.dojo = S;
  }
  function persist() {
    S.updatedAt = Date.now();
    try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) {}
    if (typeof P !== "undefined" && P) {
      P.dojo = S;
      if (typeof save === "function") { try { save(); } catch (e) {} }
    }
  }
  function say(msg) { if (typeof toast === "function") toast(msg); }

  /* ── Équipe miroir (résidents Combat, spec §5) ───────────────── */
  function teamResidents() {
    if (typeof MJ === "undefined" || !MJ || !Array.isArray(MJ.residents)) return [];
    return MJ.residents.filter(function (r) { return r && r.axis === "combat" && r.status === "resident"; });
  }
  function teamStats() { return DojoGen.teamStats(Math.max(1, (S.run ? S.run.teamPeak : teamResidents().length) || 1)); }
  function runPvMax() { return teamStats().pvMax + (S.run ? S.run.pvMaxBonus : 0); }
  function runForce() { return teamStats().force + (S.run ? S.run.forceBonus : 0); }
  function activeStock() {
    return S.reserve;
  }
  function spendPoints(n) {
    S.reserve = Math.max(0, S.reserve - n);
  }
  function gainPoints(n) {
    S.reserve += n;
  }
  // Explication affichée à chaque déplacement refusé faute de
  // points (demande du joueur, 2026-12-07) : les points se gagnent
  // dans la vraie vie, à la salle de sport.
  const NO_POINTS_HINT = "探索ポイントは現実の世界で手に入る。打刻機で運動を打刻する（運動ボタン）と、1回で1ポイント手に入る。";
  // Synchronise l'équipe de l'épreuve avec les fiches residents :
  // un arrivant Combat rejoint immédiatement (+30 HP courants de
  // fraîcheur ; si l'équipe grandit, +30 HP max et +6 Force via le
  // pic d'effectif, qui ne redescend jamais).
  function syncTeam(announce) {
    const run = S.run; if (!run) return;
    const now = teamResidents();
    const nowIds = now.map(function (r) { return r.id; });
    const fresh = nowIds.filter(function (id) { return run.teamIds.indexOf(id) < 0; });
    if (fresh.length) {
      const grew = nowIds.length > run.teamPeak;
      if (grew) run.teamPeak = nowIds.length;
      run.pv = Math.min(runPvMax(), run.pv + 30 * fresh.length);
      run.teamIds = nowIds;
      if (announce) {
        const names = now.filter(function (r) { return fresh.indexOf(r.id) >= 0; }).map(function (r) { return r.name; }).join(", ");
        journalAdd("equipe", names + " が探検に加わった！チームは少し息をつく（+30 HP）。");
        say(names + " がチームに加わった！");
      }
      persist();
    }
  }

  function journalAdd(kind, text) {
    S.journal.push({ at: new Date().toISOString(), dojo: S.run ? S.run.dojo : (S.boules.length + 1), kind: kind, text: text });
    if (S.journal.length > 400) S.journal = S.journal.slice(-400);
  }

  /* ── Construction du DOM du module ───────────────────────────── */
  function boulesRowHTML(obtenues, cls) {
    let h = '<div class="dj-boules ' + (cls || "") + '">';
    for (let n = 1; n <= 7; n++) {
      const lit = obtenues.indexOf(n) >= 0;
      h += '<img class="dj-boule' + (lit ? " lit" : "") + '" src="' + ASSETS + "boule-" + n + '.webp" alt="' + BOULE_NAMES[n - 1] + '">';
    }
    return h + "</div>";
  }

  function buildDOM() {
    if ($id("screen-dojo-aventure")) return;
    const sec = document.createElement("section");
    sec.id = "screen-dojo-aventure";
    sec.className = "screen hidden";
    sec.innerHTML =
      '<div class="dj-wrap">' +
      // En-tête commun
      '<div class="dj-head">' +
      '<button type="button" class="dj-back" id="dj-btn-back">‹ 道場</button>' +
      '<div class="dj-head-title" id="dj-head-title">道場の冒険</div>' +
      '<div id="dj-head-boules"></div>' +
      "</div>" +
      // Vue TITRE
      '<div id="dj-view-title">' +
      '<div class="dj-titre-img"><img src="' + ASSETS + 'titre.webp" alt="道場の冒険 ― 七つのドラゴンボール"></div>' +
      '<div id="dj-title-actions"></div>' +
      '<div class="dj-title-row">' +
      '<button type="button" class="dj-btn" id="dj-btn-journal">探検日誌</button>' +
      '<button type="button" class="dj-btn" id="dj-btn-sceaux">封印の壁</button>' +
      "</div>" +

      "</div>" +
      // Vue JEU
      '<div id="dj-view-game" class="hidden">' +
      '<div class="dj-hud" id="dj-hud"></div>' +
      '<div class="dj-mapzone">' +
      '<div class="dj-mapframe" id="dj-mapframe"><div class="dj-mapinner" id="dj-mapinner">' +
      '<canvas id="dj-canvas" width="720" height="720"></canvas>' +
      '<canvas id="dj-minimap" width="144" height="144" class="hidden"></canvas>' +
      '<button type="button" class="dj-viewbtn" id="dj-btn-view">ズーム</button>' +
      '<button type="button" class="dj-viewbtn dj-recenter hidden" id="dj-btn-recenter">中心に戻す</button>' +
      "</div></div></div>" +
      '<div class="dj-roomcard" id="dj-roomcard"></div>' +
      '<div class="dj-controls">' +
      '<div class="dj-dpad">' +
      '<button type="button" class="dj-dp" data-dir="0,-1" aria-label="上">▲</button>' +
      '<button type="button" class="dj-dp" data-dir="-1,0" aria-label="左">◀</button>' +
      '<button type="button" class="dj-dp" data-dir="1,0" aria-label="右">▶</button>' +
      '<button type="button" class="dj-dp" data-dir="0,1" aria-label="下">▼</button>' +
      "</div>" +
      '<div class="dj-sidebtns">' +
      '<button type="button" class="dj-btn" id="dj-btn-journal2">探検日誌</button>' +
      '<button type="button" class="dj-btn" id="dj-btn-quit">出る</button>' +
      "</div>" +
      "</div>" +
      "</div>" +
      // Vue COMBAT
      '<div id="dj-view-combat" class="hidden"></div>' +
      // Panneau JOURNAL / SCEAUX / SCÈNE (superposé)
      '<div id="dj-panel" class="hidden"></div>' +
      '<div id="dj-scene" class="hidden"></div>' +
      "</div>";
    document.body.appendChild(sec);

    $id("dj-btn-back").addEventListener("click", quitModule);
    $id("dj-btn-quit").addEventListener("click", quitModule);
    $id("dj-btn-journal").addEventListener("click", openJournal);
    $id("dj-btn-journal2").addEventListener("click", openJournal);
    $id("dj-btn-sceaux").addEventListener("click", openSceaux);
    $id("dj-btn-view").addEventListener("click", toggleView);
    $id("dj-btn-recenter").addEventListener("click", recenter);
    $$(".dj-dp").forEach(function (b) {
      b.addEventListener("click", function () {
        const parts = b.getAttribute("data-dir").split(",");
        tryMove(S.run.pos + (parseInt(parts[1], 10) * S.run.map.size) + parseInt(parts[0], 10));
      });
    });
    bindCanvas();
  }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  /* ── Bouton d'accès dans l'onglet Dojo ───────────────────────── */
  /* PLACEMENT (demande du joueur, 2026-12-07) : la carte d'entrée
     de l'Aventure se place JUSTE AU-DESSUS du bouton « Pokédex
     Sport » (#lieu-pokedex-btn, dans son conteneur) — et non plus
     tout en bas de l'écran Dojo. Si le bouton Pokédex n'est pas
     encore rendu au moment de l'injection, repli historique
     (appendChild en fin de corps) : le conteneur Pokédex, ajouté
     ensuite par le rendu du lieu, se placera après la carte, et
     les passages suivants (observateur + intervalle) la
     repositionnent explicitement si besoin. */
  function injectButton() {
    if (typeof currentLieu === "undefined" || currentLieu !== "dojo") return;
    const body = $id("lieu-body");
    if (!body) return;
    const dexBtn = $id("lieu-pokedex-btn");
    const dexWrap = dexBtn ? dexBtn.parentNode : null;
    // État le plus frais disponible pour le bouton : celui de
    // l'appli (P.dojo) de préférence, sinon l'état du module.
    const st = (typeof P !== "undefined" && P && P.dojo) ? P.dojo : S;
    const locked = st.unlocked !== true;
    const existing = $id("btn-aventure-dojo");
    if (existing) {
      if (dexWrap && dexWrap.parentNode === body && existing.nextSibling !== dexWrap) body.insertBefore(existing, dexWrap);
      // Synchronise l'apparence verrouillée/débloquée en place.
      existing.classList.toggle("dj-access-locked", locked);
      const enterEl = existing.querySelector(".dj-access-enter");
      if (enterEl) enterEl.textContent = locked ? "🔒 ロック中" : "入る ›";
      return;
    }
    const obtenues = st.sagaDone ? [1, 2, 3, 4, 5, 6, 7] : (st.boules || []);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btn-aventure-dojo";
    btn.className = "dj-access" + (locked ? " dj-access-locked" : "");
    btn.innerHTML =
      '<img class="dj-access-seal" src="' + ASSETS + 'sceau-maitre.webp" alt="">' +
      '<span class="dj-access-main">' +
      '<span class="dj-access-title">道場の冒険</span>' +
      '<span class="dj-access-sub">― 七つのドラゴンボール ―</span>' +
      '<span class="dj-access-boules">' +
      [1, 2, 3, 4, 5, 6, 7].map(function (n) {
        return '<img class="dj-boule' + (obtenues.indexOf(n) >= 0 ? " lit" : "") + '" src="' + ASSETS + "boule-" + n + '.webp" alt="">';
      }).join("") +
      "</span></span>" +
      '<span class="dj-access-enter">' + (locked ? "🔒 ロック中" : "入る ›") + "</span>";
    btn.addEventListener("click", openModule);
    if (dexWrap && dexWrap.parentNode === body) body.insertBefore(btn, dexWrap);
    else body.appendChild(btn);
  }
  function watchLieu() {
    const body = $id("lieu-body");
    if (body) new MutationObserver(function () { injectButton(); }).observe(body, { childList: true });
    setInterval(injectButton, 1500);
    setInterval(releaseScrollLock, 1000);
  }
  // Filet de sécurité (bug signalé le 2026-12-07 : « en revenant au
  // village, je n'arrive plus à scroller ») — le verrou de défilement du
  // plein écran (body.dj-open) doit sauter dès que le module n'est plus
  // affiché, QUELLE QUE SOIT la sortie empruntée (boutons du module,
  // navigation de l'appli, retour système…). Vérifié chaque seconde.
  function releaseScrollLock() {
    const sec = $id("screen-dojo-aventure");
    if (sec && sec.classList.contains("hidden")) document.body.classList.remove("dj-open");
    else if (!sec) document.body.classList.remove("dj-open");
  }

  /* ── Ouverture / fermeture du module ─────────────────────────── */
  function openModule() {
    buildDOM();
    document.body.classList.add("dj-open"); // fond de page verrouillé : le jeu, fixe plein écran, défile en interne
    const sec0 = $id("screen-dojo-aventure"); if (sec0) sec0.scrollTop = 0; // le jeu s'ouvre toujours tout en haut
    loadState();
    syncTeam(false);
    if (!S.unlocked) {
      // Aventure verrouillée : elle se débloque au premier passage
      // à la salle de sport réelle (le MJ pose unlocked + les
      // points de bienvenue, voir les règles du guetteur).
      showScreenSafe("dojo-aventure");
      renderTitle();
      return;
    }
    if (!S.seenIntro) {
      showScreenSafe("dojo-aventure");
      playScene(ASSETS + "scene-ouverture.webp", SCENE_OUVERTURE, function () {
        S.seenIntro = true; persist(); renderTitle();
      });
      return;
    }
    showScreenSafe("dojo-aventure");
    if (S.run) renderGame(); else renderTitle();
  }
  function showScreenSafe(name) {
    if (name !== "dojo-aventure") document.body.classList.remove("dj-open");
    if (typeof showScreen === "function") showScreen(name);
    else {
      $$(".screen").forEach(function (s) { s.classList.add("hidden"); });
      const el = $id("screen-" + name); if (el) el.classList.remove("hidden");
    }
  }
  function quitModule() {
    stopAnim();
    document.body.classList.remove("dj-open");
    if (typeof openLieu === "function") openLieu("dojo");
    else showScreenSafe("lieu");
  }
  function headBoules() {
    const el = $id("dj-head-boules");
    if (el) el.innerHTML = boulesRowHTML(S.sagaDone ? [1, 2, 3, 4, 5, 6, 7] : S.boules, "mini");
  }

  /* ── Écran titre ─────────────────────────────────────────────── */
  function nextDojoNumber() {
    const done = S.boules;
    for (let n = 1; n <= 7; n++) if (done.indexOf(n) < 0) return n;
    return 8;
  }
  function renderTitle() {
    buildDOM();
    headBoules();
    $id("dj-head-title").textContent = "道場の冒険";
    $id("dj-view-title").classList.remove("hidden");
    $id("dj-view-game").classList.add("hidden");
    $id("dj-view-combat").classList.add("hidden");
    const act = $id("dj-title-actions");
    let h = "";
    if (!S.unlocked) {
      h = '<div class="dj-done-note">🔒 <b>道場の冒険はロック中。</b><br><br>' +
        "現実の世界で初めてジムに行くと解放される。" +
        "打刻機で運動を打刻する（<b>運動</b>ボタン）と、冒険は" +
        "<b>そのあと30分以内</b>に解放される――はじめのプレゼントとして<b>探索ポイント2</b>つきだ。</div>";
    } else if (S.sagaDone) {
      h = '<div class="dj-done-note">七つのボールは集まった。コノヨザルは村に住み、道場は夜明けに開く。<br>封印の壁と探検日誌が、試練の記憶を守っている。</div>';
    } else if (S.run) {
      h = '<button type="button" class="dj-btn dj-btn-main" id="dj-btn-continue">試練' + S.run.dojo + "をつづける</button>" +
        '<button type="button" class="dj-btn dj-btn-warn" id="dj-btn-abandon">いまの試練をあきらめる</button>';
    } else {
      const n = nextDojoNumber();
      if (n <= 7) {
        h = '<button type="button" class="dj-btn dj-btn-main" id="dj-btn-start">試練' + n + "をはじめる ― " + BOULE_NAMES[n - 1] + "</button>" +
          '<div class="dj-start-note">チーム：' + (teamResidents().map(function (r) { return r.name; }).join("、") || "―") +
          " ・ 探索ポイント：" + S.reserve + "</div>";
      }
    }
    act.innerHTML = h;
    const start = $id("dj-btn-start");
    if (start) start.addEventListener("click", function () { startRun(); });
    const cont = $id("dj-btn-continue");
    if (cont) cont.addEventListener("click", renderGame);
    const ab = $id("dj-btn-abandon");
    if (ab) ab.addEventListener("click", function () {
      if (ab.getAttribute("data-confirm")) {
        S.run = null; persist(); renderTitle();
      } else { ab.setAttribute("data-confirm", "1"); ab.textContent = "本当にあきらめる？（試練の進み具合は消える）"; }
    });
  }

  /* ── Démarrage d'une épreuve ─────────────────────────────────── */
  function startRun() {
    if (!S.unlocked) { say("冒険はロック中。初めての運動を打刻してから30分以内に解放される（運動ボタン）。"); return; }
    const n = nextDojoNumber();
    if (n > 7) { say("すべての試練は終わっている。"); return; }
    const team = teamResidents();
    const teamSize = Math.max(1, team.length);
    const seed = (Date.now() % 100000000) + Math.floor(Math.random() * 100000);
    let map;
    try { map = DojoGen.generateDojo(n, teamSize, seed); }
    catch (e) { say("道場が開こうとしない…少し待ってからもう一度試して。"); return; }
    const total = map.size * map.size;
    const run = {
      dojo: n, seed: seed, map: map,
      pos: map.entry, lit: new Array(total).fill(false), visited: new Array(total).fill(false),
      pv: 0, pvMaxBonus: 0, forceBonus: 0,
      boostsUsed: [], chestsOpened: [], enemyHp: {}, defeated: [],
      gardienDefait: false, lastBain: null,
      teamIds: team.map(function (r) { return r.id; }), teamPeak: teamSize,
      startedAt: new Date().toISOString()
    };
    run.pv = DojoGen.teamStats(teamSize).pvMax;
    S.run = run;
    lightAround(run.pos);
    run.visited[run.pos] = true;
    journalAdd("debut", "試練" + n + " 開始――入口の周りに道場の灯りがともる。");
    persist();
    renderGame();
    // Briefing du maître dans sa salle centrale (pour la 1, il
    // suit la scène d'ouverture jouée à la première entrée).
    playScene(ASSETS + "scene-maitre.webp", courrousingeScene(BRIEFINGS[n]), null);
  }
  function lightAround(i) {
    const run = S.run, map = run.map, edges = edgeSet();
    run.lit[i] = true;
    for (const j of DojoGen.neighbors(map.size, i)) {
      if (edges.has(DojoGen.edgeKey(i, j))) run.lit[j] = true;
    }
  }
  let _edgeCache = null;
  function edgeSet() {
    if (!S.run) return new Set();
    if (!_edgeCache || _edgeCache.run !== S.run) {
      _edgeCache = { run: S.run, set: new Set(S.run.map.edges) };
    }
    return _edgeCache.set;
  }

  /* ── Rendu de l'écran de jeu ─────────────────────────────────── */
  let view = { mode: "full", cx: 0, cy: 0, scale: 2.1 }; // caméra (mode zoom)
  let anim = { raf: 0, t: 0, from: null, to: null, start: 0 };
  const tileImgs = {}, spriteImgs = {};
  let hgssIndex = null;

  function loadTile(name) {
    if (!tileImgs[name]) {
      const im = new Image();
      im.src = ASSETS + "tiles/" + name + ".webp";
      im.onload = function () { drawMap(); };
      tileImgs[name] = im;
    }
    return tileImgs[name];
  }
  /* Sprite de la ドラゴンボール du dojo n (marqueur d'objectif
     sur la carte — demande du joueur, 2026-12-07 : la Boule
     elle-même plutôt que des étoiles). */
  const bouleImgs = {};
  function loadBoule(n) {
    if (!bouleImgs[n]) {
      const im = new Image();
      im.src = ASSETS + "boule-" + n + ".webp";
      im.onload = function () { drawMap(); };
      bouleImgs[n] = im;
    }
    return bouleImgs[n];
  }
  function loadSprite(dex) {
    if (!spriteImgs[dex]) {
      const im = new Image();
      im.src = "assets/hgss/" + dex + ".png";
      im.onload = function () { drawMap(); };
      spriteImgs[dex] = im;
    }
    return spriteImgs[dex];
  }
  function tileFor(room) {
    switch (room.type) {
      case "entree": return "entree";
      case "entrainement": return "entrainement";
      case "musculation": return "musculation";
      case "soin": return "bain";
      case "boss": return "boss";
      case "objectif": return "objectif";
      case "combat": return room.enemy && (room.enemy.rank === "confirme" || room.enemy.rank === "sentinelle") ? "arene" : "tapis";
      default: return AMBIANCE_TILES[Math.abs(room.i * 7) % AMBIANCE_TILES.length];
    }
  }

  function renderGame() {
    buildDOM();
    headBoules();
    $id("dj-head-title").textContent = S.run ? ("試練" + S.run.dojo + " ― " + DOJO_THEMES[S.run.dojo - 1].name) : "道場の冒険";
    $id("dj-view-title").classList.add("hidden");
    $id("dj-view-combat").classList.add("hidden");
    $id("dj-view-game").classList.remove("hidden");
    // Cadre d'ambiance du dojo en cours : la carte se loge dans son trou.
    (function () {
      const frame = $id("dj-mapframe"), inner = $id("dj-mapinner");
      if (!frame || !inner || !S.run) return;
      const h = FRAME_HOLES[S.run.dojo] || FRAME_HOLES[1];
      const pre = new Image(); pre.src = "assets/dojo/frames/cadre-" + S.run.dojo + ".webp";
      frame.style.backgroundImage = "url(assets/dojo/frames/cadre-" + S.run.dojo + ".webp)";
      inner.style.left = (h[0] * 100) + "%";
      inner.style.top = (h[1] * 100) + "%";
      inner.style.width = (h[2] * 100) + "%";
      inner.style.height = (h[3] * 100) + "%";
    })();
    if (!hgssIndex) {
      fetch("assets/hgss/index.json").then(function (r) { return r.json(); })
        .then(function (j) { hgssIndex = j; drawMap(); }).catch(function () { hgssIndex = { sheets: {} }; });
    }
    ["entree", "entrainement", "musculation", "bain", "boss", "objectif", "tapis", "arene", "coffre-ferme", "coffre-ouvert", "ambiance"].forEach(loadTile);
    renderHUD();
    renderRoomCard();
    startAnim();
  }
  function renderHUD() {
    const el = $id("dj-hud"); if (!el || !S.run) return;
    const pvMax = runPvMax(), pv = Math.max(0, S.run.pv);
    const pct = Math.max(0, Math.min(100, Math.round(pv / pvMax * 100)));
    el.innerHTML =
      '<div class="dj-hud-line"><span>探索ポイント：<b>' + activeStock() + '</b></span><span>力 <b>' + runForce() + "</b></span></div>" +
      '<div class="dj-hud-line"><span>HP ' + pv + "/" + pvMax + '</span><span class="dj-pvbar"><span class="dj-pvfill" style="width:' + pct + '%"></span></span></div>';
  }

  function roomCardInfo() {
    const run = S.run, room = run.map.rooms[run.pos];
    let title = ROOM_NAMES[room.type] || "部屋";
    let lines = [];
    if (room.type === "entree") lines.push("試練の出発点。湯に入ったことがなければ、負けたときチームはここに戻る。");
    if (room.type === "entrainement") lines.push(run.boostsUsed.indexOf(room.i) >= 0 ? "サンドバッグには通った跡がある。（力+5は取得済み）" : "サンドバッグ、マキワラ、木の武器。チームはここで稽古した。力+5！");
    if (room.type === "musculation") lines.push(run.boostsUsed.indexOf(room.i) >= 0 ? "マシンはまだ温かい。（最大HP+25は取得済み）" : "マシンとダンベル。チームは強くなった。最大HP+25！");
    if (room.type === "soin") lines.push("静かで温かい湯。入るとHPが全部回復する（探索ポイント1）。負けたときの戻り場所でもある。");
    if (room.type === "ambiance") {
      if (room.chest && run.chestsOpened.indexOf(room.i) < 0) lines.push("部屋の隅で、古い宝箱が待っている…");
      else if (room.chest) lines.push("開いた宝箱には、ほこりしか残っていない。");
      else lines.push("古い道場の静かな部屋。今いる部屋の出口は金色に光っている。");
    }
    if (room.type === "combat" || room.type === "boss") {
      if (run.defeated.indexOf(room.i) >= 0) lines.push("ここをさまよっていた霊は、道場の静けさに帰った。");
      else if (room.enemy) {
        const hp = run.enemyHp[room.i] !== undefined ? run.enemyHp[room.i] : room.enemy.pv;
        lines.push(RANK_LABEL[room.enemy.rank] + " ― " + room.enemy.name + "（力 " + room.enemy.force + "、" + hp + "/" + room.enemy.pv + " HP）がこの部屋をさまよっている。");
      }
    }
    if (room.type === "objectif") {
      lines.push(run.gardienDefait ? "ドラゴンボールが台座の上で光っている。待っている。" : "ドラゴンボールはそこにある…だが古い封印が守っている。番人がまだ見張っている。");
    }
    let action = "";
    if (room.type === "soin" && run.pv < runPvMax()) {
      action = '<button type="button" class="dj-btn dj-btn-main" id="dj-btn-bain">温かい湯に入る ― 1ポイント</button>';
    }
    return { title: title, lines: lines, action: action };
  }
  function renderRoomCard() {
    const el = $id("dj-roomcard"); if (!el || !S.run) return;
    const info = roomCardInfo();
    el.innerHTML = '<div class="dj-room-title">今いる部屋 ― ' + info.title + "</div>" +
      info.lines.map(function (l) { return '<div class="dj-room-line">' + l + "</div>"; }).join("") + info.action;
    const b = $id("dj-btn-bain");
    if (b) b.addEventListener("click", useBain);
  }
  function useBain() {
    const run = S.run;
    if (activeStock() < 1) { say("湯に入る探索ポイントがない。" + NO_POINTS_HINT); return; }
    spendPoints(1);
    run.pv = runPvMax();
    run.lastBain = run.pos;
    journalAdd("bain", "温かい湯：チームのHPが全部回復した。");
    persist(); renderHUD(); renderRoomCard(); drawMap();
    say("チームは温かい湯で休んだ。HPが最大に！");
  }

  /* ── Dessin de la carte (canvas) ─────────────────────────────── */
  function startAnim() {
    stopAnim();
    const loop = function (t) {
      anim.t = t || 0;
      drawMap();
      anim.raf = requestAnimationFrame(loop);
    };
    anim.raf = requestAnimationFrame(loop);
  }
  function stopAnim() { if (anim.raf) cancelAnimationFrame(anim.raf); anim.raf = 0; }

  function drawMap() {
    const cv = $id("dj-canvas"); if (!cv || !S.run || $id("dj-view-game").classList.contains("hidden")) return;
    const run = S.run, map = run.map, size = map.size;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.imageSmoothingEnabled = false;
    // Caméra
    let cell, ox, oy;
    if (view.mode === "full") {
      cell = Math.floor(Math.min(W, H) / size);
      ox = Math.floor((W - cell * size) / 2); oy = Math.floor((H - cell * size) / 2);
    } else {
      cell = Math.floor(Math.min(W, H) / size * view.scale);
      ox = W / 2 - (view.cx + 0.5) * cell; oy = H / 2 - (view.cy + 0.5) * cell;
    }
    drawMapInto(ctx, { size: size, cell: cell, ox: ox, oy: oy, W: W, H: H, t: anim.t });
    drawMinimap();
  }
  // Dessin paramétrable (réutilisé pour la photo souvenir de Galerie).
  function drawMapInto(ctx, o) {
    const run = S.run, map = run.map, size = o.size, cell = o.cell;
    const edges = edgeSet();
    ctx.fillStyle = "#0D1526";
    ctx.fillRect(0, 0, o.W, o.H);
    const X = function (c) { return o.ox + c * cell; };
    const Y = function (r) { return o.oy + r * cell; };
    // Fonds des pièces
    for (const room of map.rooms) {
      const p = DojoGen.rc(size, room.i), x = X(p.c), y = Y(p.r);
      if (run.lit[room.i]) {
        const im = loadTile(tileFor(room));
        if (im.complete && im.naturalWidth) ctx.drawImage(im, x, y, cell, cell);
        else { ctx.fillStyle = "#2A3350"; ctx.fillRect(x, y, cell, cell); }
        if (!run.visited[room.i]) { ctx.fillStyle = "rgba(10,14,28,0.25)"; ctx.fillRect(x, y, cell, cell); }
      } else {
        ctx.fillStyle = "#0F1626";
        ctx.fillRect(x, y, cell, cell);
        ctx.fillStyle = "rgba(120,140,190,0.35)";
        ctx.font = "bold " + Math.max(9, cell * 0.16) + "px sans-serif";
        ctx.textAlign = "left"; ctx.textBaseline = "top";
        ctx.fillText(String(room.i + 1), x + cell * 0.07, y + cell * 0.05);
      }
    }
    // Marqueur de la salle objectif : LE SPRITE DE LA BOULE du
    // dojo en cours (demandes du joueur, 2026-12-07 — « Mets y
    // directement le sprite de la ドラゴンボール du donjon
    // concerné », à la place des étoiles dorées ; puis « Ce
    // sprite aussi doit être remplacé par la dragon ball » pour
    // le socle de pierre de la tuile objectif, qui restait vide).
    // La Boule est donc dessinée PARTOUT où l'objectif apparaît :
    // pièce sombre → la Boule luit dans le noir avec un halo doré
    // pulsant (le but est connu dès le départ) ; pièce allumée →
    // la Boule repose sur le socle de la tuile, y compris après
    // la chute du Gardien (elle attend qu'on vienne la prendre).
    // Tant que l'image charge, repli sur l'ancienne étincelle
    // dans le noir seulement (le socle seul suffit en pleine
    // lumière).
    {
      const p = DojoGen.rc(size, map.objectif);
      const litObj = !!run.lit[map.objectif];
      const cxp = X(p.c) + cell / 2, cyp = Y(p.r) + cell * (litObj ? 0.42 : 0.5);
      const tw = 0.6 + 0.4 * Math.sin((o.t || 0) / 350);
      const bim = loadBoule(map.n);
      if (bim.complete && bim.naturalWidth) {
        if (!litObj) {
          const halo = ctx.createRadialGradient(cxp, cyp, cell * 0.05, cxp, cyp, cell * 0.52);
          halo.addColorStop(0, "rgba(255,190,60," + (0.34 + 0.18 * tw) + ")");
          halo.addColorStop(1, "rgba(255,190,60,0)");
          ctx.fillStyle = halo;
          ctx.fillRect(cxp - cell * 0.55, cyp - cell * 0.55, cell * 1.1, cell * 1.1);
        }
        const bs = cell * (litObj ? 0.5 : 0.62) * (1 + 0.04 * tw);
        ctx.drawImage(bim, cxp - bs / 2, cyp - bs / 2, bs, bs);
      } else if (!litObj) {
        ctx.fillStyle = "rgba(255,205,60," + (0.55 + 0.35 * tw) + ")";
        ctx.font = Math.floor(cell * 0.34) + "px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("✦", cxp, Y(p.r) + cell * 0.22);
      }
    }
    // Teinte d'ambiance du thème du dojo (habillage visuel seul)
    const theme = DOJO_THEMES[map.n - 1];
    if (theme && theme.tint) {
      ctx.fillStyle = theme.tint;
      ctx.fillRect(o.ox, o.oy, cell * size, cell * size);
    }
    // Filet de grille entre pièces éteintes
    ctx.strokeStyle = "rgba(43,55,88,0.8)";
    ctx.lineWidth = Math.max(1, cell * 0.02);
    ctx.beginPath();
    for (let r = 0; r <= size; r++) { ctx.moveTo(X(0), Y(r)); ctx.lineTo(X(size), Y(r)); }
    for (let c = 0; c <= size; c++) { ctx.moveTo(X(c), Y(0)); ctx.lineTo(X(c), Y(size)); }
    ctx.stroke();
    // Murs et ouvertures là où la lumière les révèle
    const wt = Math.max(3, cell * 0.13); // demi-épaisseur ≈ maquette validée
    function beam(x1, y1, x2, y2) {
      ctx.strokeStyle = "#4A3220"; ctx.lineWidth = wt * 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = "rgba(150,105,55,0.55)"; ctx.lineWidth = Math.max(1, wt * 0.5);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    function edgeDraw(a, b) {
      const pa = DojoGen.rc(size, a), pb = DojoGen.rc(size, b);
      const open = edges.has(DojoGen.edgeKey(a, b));
      if (pb.c === pa.c + 1) { // b à droite de a : bord vertical
        const x = X(pb.c), y1 = Y(pa.r), y2 = y1 + cell;
        if (open) { beam(x, y1, x, y1 + cell * 0.35); beam(x, y1 + cell * 0.65, x, y2); }
        else beam(x, y1, x, y2);
      } else { // b en dessous de a : bord horizontal
        const y = Y(pb.r), x1 = X(pa.c), x2 = x1 + cell;
        if (open) { beam(x1, y, x1 + cell * 0.35, y); beam(x1 + cell * 0.65, y, x2, y); }
        else beam(x1, y, x2, y);
      }
    }
    for (let i = 0; i < size * size; i++) {
      const p = DojoGen.rc(size, i);
      if (p.c < size - 1 && (run.lit[i] || run.lit[i + 1])) edgeDraw(i, i + 1);
      if (p.r < size - 1 && (run.lit[i] || run.lit[i + size])) edgeDraw(i, i + size);
    }
    // Cadre extérieur (côtés touchant une pièce allumée)
    ctx.strokeStyle = "#4A3220"; ctx.lineWidth = wt * 2;
    ctx.strokeRect(X(0), Y(0), cell * size, cell * size);
    // Seuils dorés de la pièce courante
    const cur = DojoGen.rc(size, run.pos);
    ctx.fillStyle = "#FFC93C";
    ctx.shadowColor = "rgba(255,190,40,0.9)"; ctx.shadowBlur = cell * 0.16;
    for (const j of DojoGen.neighbors(size, run.pos)) {
      if (!edges.has(DojoGen.edgeKey(run.pos, j))) continue;
      const pj = DojoGen.rc(size, j);
      const w = cell * 0.3, h = Math.max(4, cell * 0.09);
      if (pj.c === cur.c + 1) roundRect(ctx, X(pj.c) - h / 2, Y(cur.r) + (cell - w) / 2, h, w, h / 2);
      else if (pj.c === cur.c - 1) roundRect(ctx, X(cur.c) - h / 2, Y(cur.r) + (cell - w) / 2, h, w, h / 2);
      else if (pj.r === cur.r + 1) roundRect(ctx, X(cur.c) + (cell - w) / 2, Y(pj.r) - h / 2, w, h, h / 2);
      else if (pj.r === cur.r - 1) roundRect(ctx, X(cur.c) + (cell - w) / 2, Y(cur.r) - h / 2, w, h, h / 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    // Coffres
    for (const room of map.rooms) {
      if (!room.chest || !run.lit[room.i]) continue;
      const p = DojoGen.rc(size, room.i);
      const opened = run.chestsOpened.indexOf(room.i) >= 0;
      const im = loadTile(opened ? "coffre-ouvert" : "coffre-ferme");
      if (im.complete && im.naturalWidth) {
        const s = cell * 0.62;
        ctx.globalAlpha = opened ? 0.55 : 1;
        ctx.drawImage(im, X(p.c) + (cell - s) / 2, Y(p.r) + (cell - s) / 2, s, s * (im.naturalHeight / im.naturalWidth));
        ctx.globalAlpha = 1;
      }
    }
    // Ennemis (frame « debout » de leur planche HGSS)
    for (const room of map.rooms) {
      if (!room.enemy || !run.lit[room.i] || run.defeated.indexOf(room.i) >= 0) continue;
      if (hgssIndex && hgssIndex.sheets && !hgssIndex.sheets[String(room.enemy.dex)]) continue;
      const im = loadSprite(room.enemy.dex);
      if (!im.complete || !im.naturalWidth) continue;
      const p = DojoGen.rc(size, room.i);
      drawFrame(ctx, im, 0, 2, X(p.c) + cell / 2, Y(p.r) + cell * 0.92, cell * 0.8);
    }
    // Équipe dans la pièce courante (sprites HGSS, léger balancement)
    const team = teamResidents();
    const bob = Math.sin((o.t || 0) / 300) * cell * 0.02;
    const shown = team.slice(0, 3);
    shown.forEach(function (r, k) {
      if (hgssIndex && hgssIndex.sheets && !hgssIndex.sheets[String(r.dex)]) return;
      const im = loadSprite(r.dex);
      if (!im.complete || !im.naturalWidth) return;
      const spread = shown.length === 1 ? [0.5] : shown.length === 2 ? [0.34, 0.66] : [0.26, 0.5, 0.74];
      drawFrame(ctx, im, 0, 2, X(cur.c) + cell * spread[k], Y(cur.r) + cell * 0.94 + (k % 2 ? bob : -bob), cell * 0.72);
    });
    // Anneau doré sous la pièce courante
    ctx.strokeStyle = "rgba(255,201,60,0.75)"; ctx.lineWidth = Math.max(2, cell * 0.035);
    ctx.strokeRect(X(cur.c) + 2, Y(cur.r) + 2, cell - 4, cell - 4);
  }
  function drawFrame(ctx, im, col, row, cx, bottom, h) {
    const sw = 32, sh = 32;
    const w = h * (sw / sh);
    ctx.drawImage(im, col * sw, row * sh, sw, sh, cx - w / 2, bottom - h, w, h);
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function drawMinimap() {
    const mm = $id("dj-minimap"); if (!mm || !S.run) return;
    if (view.mode !== "zoom") { mm.classList.add("hidden"); return; }
    mm.classList.remove("hidden");
    const run = S.run, size = run.map.size;
    const ctx = mm.getContext("2d");
    const cell = mm.width / size;
    ctx.fillStyle = "#0D1526"; ctx.fillRect(0, 0, mm.width, mm.height);
    for (const room of run.map.rooms) {
      const p = DojoGen.rc(size, room.i);
      ctx.fillStyle = run.lit[room.i] ? "#7A6238" : "#1A2440";
      ctx.fillRect(p.c * cell + 1, p.r * cell + 1, cell - 2, cell - 2);
    }
    const p = DojoGen.rc(size, run.pos);
    ctx.fillStyle = "#FFC93C";
    ctx.fillRect(p.c * cell + 1, p.r * cell + 1, cell - 2, cell - 2);
    // Cadre de la zone regardée
    const cv = $id("dj-canvas");
    const zcell = Math.floor(Math.min(cv.width, cv.height) / size * view.scale);
    const vw = cv.width / zcell, vh = cv.height / zcell;
    ctx.strokeStyle = "#FAF5E9"; ctx.lineWidth = 2;
    ctx.strokeRect((view.cx + 0.5 - vw / 2) * cell, (view.cy + 0.5 - vh / 2) * cell, vw * cell, vh * cell);
  }

  /* ── Entrées : toucher, glisser (zoom), croix ────────────────── */
  function bindCanvas() {
    const cv = $id("dj-canvas"); if (!cv) return;
    let drag = null;
    function toRoom(ev) {
      const rect = cv.getBoundingClientRect();
      const px = (ev.clientX - rect.left) * (cv.width / rect.width);
      const py = (ev.clientY - rect.top) * (cv.height / rect.height);
      const size = S.run.map.size;
      let cell, ox, oy;
      if (view.mode === "full") {
        cell = Math.floor(Math.min(cv.width, cv.height) / size);
        ox = Math.floor((cv.width - cell * size) / 2); oy = Math.floor((cv.height - cell * size) / 2);
      } else {
        cell = Math.floor(Math.min(cv.width, cv.height) / size * view.scale);
        ox = cv.width / 2 - (view.cx + 0.5) * cell; oy = cv.height / 2 - (view.cy + 0.5) * cell;
      }
      const c = Math.floor((px - ox) / cell), r = Math.floor((py - oy) / cell);
      if (c < 0 || r < 0 || c >= size || r >= size) return -1;
      return r * size + c;
    }
    cv.addEventListener("pointerdown", function (ev) {
      drag = { x: ev.clientX, y: ev.clientY, cx: view.cx, cy: view.cy, moved: false };
    });
    cv.addEventListener("pointermove", function (ev) {
      if (!drag || view.mode !== "zoom" || !S.run) return;
      const rect = cv.getBoundingClientRect();
      const size = S.run.map.size;
      const cellPx = (Math.min(cv.width, cv.height) / size * view.scale) * (rect.width / cv.width);
      const dx = (ev.clientX - drag.x) / cellPx, dy = (ev.clientY - drag.y) / cellPx;
      if (Math.abs(ev.clientX - drag.x) + Math.abs(ev.clientY - drag.y) > 9) drag.moved = true;
      if (drag.moved) {
        view.cx = Math.max(0, Math.min(size - 1, drag.cx - dx));
        view.cy = Math.max(0, Math.min(size - 1, drag.cy - dy));
        drawMap();
      }
    });
    cv.addEventListener("pointerup", function (ev) {
      if (!drag) return;
      const wasDrag = drag.moved; drag = null;
      if (wasDrag || !S.run) return;
      const room = toRoom(ev);
      if (room >= 0) tapRoom(room);
    });
    document.addEventListener("keydown", function (ev) {
      if (!S.run || $id("screen-dojo-aventure").classList.contains("hidden")) return;
      if (!$id("dj-view-game") || $id("dj-view-game").classList.contains("hidden")) return;
      const size = S.run.map.size;
      if (ev.key === "ArrowUp") tryMove(S.run.pos - size);
      else if (ev.key === "ArrowDown") tryMove(S.run.pos + size);
      else if (ev.key === "ArrowLeft") tryMove(S.run.pos - 1);
      else if (ev.key === "ArrowRight") tryMove(S.run.pos + 1);
      else return;
      ev.preventDefault();
    });
  }
  function toggleView() {
    if (view.mode === "full") {
      view.mode = "zoom";
      const p = DojoGen.rc(S.run.map.size, S.run.pos);
      view.cx = p.c; view.cy = p.r;
      $id("dj-btn-view").textContent = "全体を見る";
      $id("dj-btn-recenter").classList.remove("hidden");
    } else {
      view.mode = "full";
      $id("dj-btn-view").textContent = "ズーム";
      $id("dj-btn-recenter").classList.add("hidden");
    }
    drawMap();
  }
  function recenter() {
    if (!S.run) return;
    const p = DojoGen.rc(S.run.map.size, S.run.pos);
    view.cx = p.c; view.cy = p.r;
    drawMap();
  }

  /* ── Déplacements et effets de pièces ────────────────────────── */
  let walking = false;
  function tapRoom(target) {
    const run = S.run; if (!run || walking) return;
    if (target === run.pos) return;
    const edges = edgeSet(), size = run.map.size;
    if (!run.lit[target]) { say("その部屋はまだ暗闇の中だ。"); return; }
    // Chemin par les pièces ALLUMÉES (connexions connues)
    const path = DojoGen.bfsPath(size, edges, run.pos, target);
    if (!path || path.length < 2) { say("そこへ行く知っている通路がない。"); return; }
    // Coût = premières visites le long du chemin
    let cost = 0;
    for (let k = 1; k < path.length; k++) if (!run.visited[path[k]]) cost++;
    if (cost > activeStock()) {
      say("その移動には探索ポイントが " + cost + " つ要る――残りは " + activeStock() + " だ。" + NO_POINTS_HINT);
      return;
    }
    walkPath(path.slice(1));
  }
  function tryMove(target) {
    const run = S.run; if (!run || walking) return;
    const size = run.map.size;
    if (target < 0 || target >= size * size) return;
    const a = DojoGen.rc(size, run.pos), b = DojoGen.rc(size, target);
    if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return;
    if (!edgeSet().has(DojoGen.edgeKey(run.pos, target))) { say("その側は壁にふさがれている。"); return; }
    tapRoom(target);
  }
  function walkPath(steps) {
    walking = true;
    const step = function () {
      if (!steps.length || !S.run) { walking = false; return; }
      const next = steps.shift();
      const ok = enterRoom(next);
      renderHUD(); renderRoomCard(); drawMap();
      if (!ok) { walking = false; return; } // combat ou fin : on s'arrête
      if (steps.length) setTimeout(step, 150);
      else walking = false;
    };
    step();
  }
  // Entre dans une pièce. Renvoie false si la marche doit s'arrêter
  // (combat déclenché, défaite, fin d'épreuve).
  function enterRoom(i) {
    const run = S.run, room = run.map.rooms[i];
    const first = !run.visited[i];
    if (first) {
      if (activeStock() < 1) { say("探索ポイントがもうない！" + NO_POINTS_HINT); return false; }
      spendPoints(1);
      run.visited[i] = true;
    }
    run.pos = i;
    lightAround(i);
    syncTeam(true);
    if (first) {
      if (room.type === "entrainement" && run.boostsUsed.indexOf(i) < 0) {
        run.boostsUsed.push(i); run.forceBonus += 5;
        say("稽古が終わった：力+5！");
      }
      if (room.type === "musculation" && run.boostsUsed.indexOf(i) < 0) {
        run.boostsUsed.push(i); run.pvMaxBonus += 25; run.pv += 25;
        say("筋トレが終わった：最大HP+25！");
      }
      if (room.chest && run.chestsOpened.indexOf(i) < 0) openChest(i);
    }
    if ((room.type === "combat" || room.type === "boss") && room.enemy && run.defeated.indexOf(i) < 0) {
      persist();
      startCombat(i);
      return false;
    }
    if (room.type === "objectif") {
      if (run.gardienDefait) { persist(); finishRun(); return false; }
      say("古い封印がボールを守っている。番人がまだ見張っている。");
    }
    persist();
    return true;
  }
  function openChest(i) {
    const run = S.run, room = run.map.rooms[i];
    run.chestsOpened.push(i);
    S.stats.coffres++;
    if (room.chest === "souffle") {
      run.pv = Math.min(runPvMax(), run.pv + 15);
      journalAdd("coffre", "宝箱：命の息吹（+15 HP）。");
      say("宝箱！命の息吹：+15 HP。");
    } else if (room.chest === "reserve") {
      gainPoints(1);
      journalAdd("coffre", "宝箱：師の蓄え（+1 探索ポイント）。");
      say("宝箱！師の蓄え：+1 探索ポイント。");
    } else if (room.chest === "potins") {
      if (typeof P !== "undefined" && P && typeof P.potins === "number") {
        P.potins += 10;
      }
      journalAdd("coffre", "宝箱：忘れられたうわさ（+10 うわさ）。");
      say("宝箱！忘れられたうわさ：+10 うわさ。");
    } else if (room.chest === "fragment") {
      const fr = FRAGMENTS[run.dojo];
      if (fr && S.fragments.indexOf(run.dojo) < 0) S.fragments.push(run.dojo);
      journalAdd("fragment", fr ? (fr.titre + " ― 「" + fr.texte.split("\n")[0] + "」（全文は探検日誌に）") : "物語の断片。");
      say("宝箱！コノヨザルの日記の断片…（探検日誌で読める）");
    }
  }

  /* ── Combat : résolution automatique en rounds enchaînés ─────── */
  function startCombat(roomIdx) {
    const run = S.run, room = run.map.rooms[roomIdx], enemy = room.enemy;
    const force = runForce();
    let eHp = run.enemyHp[roomIdx] !== undefined ? run.enemyHp[roomIdx] : enemy.pv;
    let tPv = run.pv;
    const rounds = [];
    while (eHp > 0 && tPv > 0) {
      const assaut = force * 3;
      eHp -= assaut;
      const rip = Math.max(3, Math.round(enemy.force - force / 2));
      tPv -= rip;
      rounds.push({ assaut: assaut, eHp: Math.max(0, eHp), rip: rip, tPv: Math.max(0, tPv) });
    }
    const victory = eHp <= 0;
    run.enemyHp[roomIdx] = Math.max(0, eHp);
    run.pv = Math.max(0, tPv);
    // Récompenses de victoire (décision du joueur, 2026-12-07) :
    // うわさ selon le rang — élève 5, confirmé 10, Sentinelle 15,
    // Gardien 25 (+ la Boule pour le Gardien) ; trace au journal ;
    // aucun remboursement de points d'exploration ni de HP.
    const REWARDS = { eleve: 5, confirme: 10, sentinelle: 15, gardien: 25 };
    let reward = 0;
    if (victory) {
      run.defeated.push(roomIdx);
      S.stats.combats++;
      if (room.type === "boss") run.gardienDefait = true;
      reward = REWARDS[enemy.rank] || 0;
      if (reward > 0 && typeof P !== "undefined" && P && typeof P.potins === "number") {
        P.potins += reward;
      }
      journalAdd("combat", enemy.name + "（" + RANK_LABEL[enemy.rank] + "）に " + rounds.length + "ラウンドで勝利 ― +" + reward + " うわさ。");
    } else {
      journalAdd("combat", enemy.name + " に敗北 ― " + (run.lastBain !== null ? "温かい湯へ退却" : "入口へ退却") + "。霊は傷を残す（" + Math.max(0, eHp) + "/" + enemy.pv + " HP）。");
    }
    persist();
    renderCombat(room, rounds, victory, reward);
  }
  function renderCombat(room, rounds, victory, reward) {
    stopAnim();
    $id("dj-view-game").classList.add("hidden");
    $id("dj-view-title").classList.add("hidden");
    const view = $id("dj-view-combat");
    view.classList.remove("hidden");
    $id("dj-head-title").textContent = room.type === "boss" ? "番人の部屋" : "戦いの部屋";
    const enemy = room.enemy;
    const tile = room.type === "boss" ? "boss" : (enemy.rank === "eleve" ? "tapis" : "arene");
    const team = teamResidents();
    const lead = team[0];
    const pvMax = runPvMax();
    let lines = "";
    rounds.forEach(function (r, k) {
      lines += '<div class="dj-combat-line">ラウンド' + (k + 1) + " ― チームの攻撃：" + r.assaut + " ダメージ。</div>";
      if (r.eHp > 0) lines += '<div class="dj-combat-line">' + enemy.name + " は持ちこたえる：" + r.eHp + "/" + enemy.pv + " HP。</div>";
      else lines += '<div class="dj-combat-line">' + enemy.name + " は倒れた！</div>";
      lines += '<div class="dj-combat-line">反撃：−' + r.rip + " HP。チーム：" + r.tPv + "/" + pvMax + "。</div>";
    });
    if (victory) {
      lines += '<div class="dj-combat-verdict">勝利' + (reward ? " ― +" + reward + " うわさ" : "") + '</div><div class="dj-combat-line">霊は道場の静けさに帰った。</div>';
      if (room.type === "boss") lines += '<div class="dj-combat-line">番人は頭を下げた。ドラゴンボールの封印は解けた…</div>';
    } else {
      lines += '<div class="dj-combat-verdict defaite">敗北</div><div class="dj-combat-line">チームは' + (S.run.lastBain !== null ? "温かい湯まで" : "入口まで") + '退却し、決意を新たに立ち上がる（HPは25％まで回復）。霊は傷を残す。次の一手はそこから始まる。</div>';
    }
    lines += '<div class="dj-combat-note">戦いは自動で進む。戦略は、どのタイミングで部屋に入るか選ぶことだ。</div>';
    view.innerHTML =
      '<div class="dj-rank-pill">' + RANK_LABEL[enemy.rank] + "</div>" +
      '<div class="dj-combat-stage" style="background-image:url(\'' + ASSETS + "tiles/" + tile + ".webp')\">" +
      '<div class="dj-enemy-card"><div>' + enemy.name + (victory ? " ― ダウン" : "") + "</div><div>HP " + Math.max(0, S.run.enemyHp[room.i]) + "/" + enemy.pv + '</div><div class="dj-pvbar"><span class="dj-pvfill enemy" style="width:' + Math.round(Math.max(0, S.run.enemyHp[room.i]) / enemy.pv * 100) + '%"></span></div></div>' +
      '<img class="dj-enemy-sprite" id="dj-enemy-sprite" alt="' + enemy.name + '">' +
      "</div>" +
      '<div class="dj-team-bar">' + (lead ? '<img class="dj-team-sprite" id="dj-team-sprite" alt="">' : "") +
      "<span>" + (lead ? lead.name : "チーム") + " ― きみのチーム<br>HP " + Math.max(0, S.run.pv) + "/" + pvMax + "</span>" +
      '<span class="dj-pvbar"><span class="dj-pvfill" style="width:' + Math.round(Math.max(0, S.run.pv) / pvMax * 100) + '%"></span></span>' +
      "<span>力 " + runForce() + "</span></div>" +
      '<div class="dj-combat-log"><div class="dj-combat-title">戦いの結果</div>' + lines + "</div>" +
      '<button type="button" class="dj-btn dj-btn-main" id="dj-combat-continue">つづける</button>';
    // Sprites HGSS détourés par frame (canvas → dataURL)
    setFrameSprite($id("dj-enemy-sprite"), enemy.dex, 2.2);
    if (lead) setFrameSprite($id("dj-team-sprite"), lead.dex, 1);
    $id("dj-combat-continue").addEventListener("click", function () {
      if (!victory) applyRetreat();
      view.classList.add("hidden");
      renderGame();
    });
  }
  // Extrait une frame 32×32 d'une planche HGSS et la pose dans un <img>.
  const frameCache = {};
  function setFrameSprite(imgEl, dex, scale) {
    if (!imgEl) return;
    if (hgssIndex && hgssIndex.sheets && !hgssIndex.sheets[String(dex)]) { imgEl.style.display = "none"; return; }
    const key = dex + "@" + scale;
    if (frameCache[key]) { imgEl.src = frameCache[key]; return; }
    const im = new Image();
    im.onload = function () {
      try {
        const c = document.createElement("canvas");
        c.width = 32 * scale; c.height = 32 * scale;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(im, 0, 64, 32, 32, 0, 0, c.width, c.height);
        frameCache[key] = c.toDataURL();
        imgEl.src = frameCache[key];
      } catch (e) {}
    };
    im.src = "assets/hgss/" + dex + ".png";
  }
  // DÉFAITE : retraite au dernier bain visité (ou à l'entrée) ;
  // l'équipe se relève à 25 % de ses HP max (règle VALIDÉE par le
  // joueur le 2026-12-07) ; l'ennemi garde les dégâts subis
  // (enemyHp déjà persisté).
  function applyRetreat() {
    const run = S.run; if (!run) return;
    run.pos = run.lastBain !== null ? run.lastBain : run.map.entry;
    run.pv = Math.max(1, Math.ceil(runPvMax() * 0.25));
    lightAround(run.pos);
    persist();
  }

  /* ── Fin d'épreuve et de saga ────────────────────────────────── */
  function finishRun() {
    const run = S.run, n = run.dojo;
    S.stats.epreuves++;
    if (S.boules.indexOf(n) < 0) S.boules.push(n);
    journalAdd("boule", BOULE_NAMES[n - 1] + " をコノヨザルのもとへ持って帰った！試練" + n + "の封印が道場の壁に置かれた。");
    addGalleryPhoto(n);
    S.run = null;
    persist();
    // Conclusion du maître au retour de la Boule ; celle de
    // l'épreuve 7 enchaîne directement sur la scène « Le vœu ».
    playScene(ASSETS + "scene-maitre.webp", courrousingeScene(CONCLUSIONS[n]), function () {
      if (n === 7) { startFinale(); return; }
      showCeremony(n);
    });
  }
  // Cérémonie de remise de la Boule (après la Conclusion du maître)
  function showCeremony(n) {
    const panel = $id("dj-scene");
    panel.classList.remove("hidden");
    panel.innerHTML =
      '<div class="dj-ceremony">' +
      '<img class="dj-ceremony-ball" src="' + ASSETS + "boule-" + n + '.webp" alt="' + BOULE_NAMES[n - 1] + '">' +
      '<div class="dj-ceremony-title">試練' + n + " クリア！</div>" +
      '<div class="dj-ceremony-text">チームは' + BOULE_NAMES[n - 1] + 'を刻まれた円の上に置く。触れられない師の前に。</div>' +
      '<img class="dj-ceremony-seal" src="' + ASSETS + "sceau-" + n + '.webp" alt="試練' + n + 'の封印">' +
      '<div class="dj-ceremony-text">試練' + n + 'の封印が道場の壁に加わった。思い出の写真がギャラリーに追加された。</div>' +
      '<button type="button" class="dj-btn dj-btn-main" id="dj-ceremony-ok">タイトル画面に戻る</button>' +
      "</div>";
    $id("dj-ceremony-ok").addEventListener("click", function () {
      panel.classList.add("hidden"); panel.innerHTML = "";
      renderTitle();
    });
  }
  // Photo souvenir : le plan de l'épreuve terminée, toutes pièces
  // allumées, rendu hors-écran puis versé dans la Galerie (patron
  // P.gallery de l'appli).
  function addGalleryPhoto(n) {
    try {
      const run = S.run;
      const savedLit = run.lit.slice(), savedVisited = run.visited.slice();
      run.lit = run.lit.map(function () { return true; });
      run.visited = run.visited.map(function () { return true; });
      const c = document.createElement("canvas");
      c.width = 560; c.height = 560;
      const ctx = c.getContext("2d");
      const cell = Math.floor(560 / run.map.size);
      drawMapInto(ctx, { size: run.map.size, cell: cell, ox: Math.floor((560 - cell * run.map.size) / 2), oy: Math.floor((560 - cell * run.map.size) / 2), W: 560, H: 560, t: 0 });
      run.lit = savedLit; run.visited = savedVisited;
      const id = "dojo-photo-" + n + "-" + Date.now();
      const entry = {
        id: id, missionId: null,
        title: "試練" + n + " クリア ― " + BOULE_NAMES[n - 1],
        team: teamResidents().map(function (r) { return r.name; }),
        lieu: "道場", date: new Date().toISOString().slice(0, 10),
        img: c.toDataURL("image/jpeg", 0.85)
      };
      if (typeof P !== "undefined" && P) {
        if (!Array.isArray(P.gallery)) P.gallery = [];
        P.gallery.unshift(entry);
      }
    } catch (e) {}
  }
  // Chaîne complète de fin de saga (spec §11) : 7e Boule → « Le
  // vœu » → Épilogue A « Le premier repas » → Épilogue B « Le
  // premier matin » → arrivée de コノヨザル comme résident.
  // L'arrivée effective (fiche residents) relève du guetteur : le
  // module émet l'input joueur dédié et clôt son état.
  function startFinale() {
    showScreenSafe("dojo-aventure");
    $id("dj-view-title").classList.add("hidden");
    $id("dj-view-game").classList.add("hidden");
    $id("dj-view-combat").classList.add("hidden");
    playScene(ASSETS + "scene-fin.webp", SCENE_VOEU, function () {
      playScene(ASSETS + "scene-epilogue-repas.webp", SCENE_EPILOGUE_A, function () {
        playScene(ASSETS + "scene-epilogue-matin.webp", SCENE_EPILOGUE_B, function () {
          S.sagaDone = true;
          S.courrousingeArrivalRequested = true;
          journalAdd("saga", "願いが唱えられた。コノヨザルは息をしている。村の仲間として加わる――道場は夜明けに開く。");
          if (typeof logInput === "function") {
            try {
              logInput("dojo_courrousinge_arrival", {
                dex: 979, name: "コノヨザル", species: "コノヨザル",
                axis: "combat", source: "aventure-dojo", saga: "boules-7"
              });
            } catch (e) {}
          }
          persist();
          say("コノヨザルが村に加わった！モジュールは完了。7つの封印は壁に残る。");
          renderTitle();
        });
      });
    });
  }

  /* ── Lecteur de scènes (illustration fixe + lignes) ──────────── */
  function playScene(imgSrc, lines, onDone) {
    const panel = $id("dj-scene");
    panel.classList.remove("hidden");
    let k = 0;
    function renderLine() {
      const line = lines[k];
      panel.innerHTML =
        '<div class="dj-scene-box">' +
        '<img class="dj-scene-img" src="' + imgSrc + '" alt="">' +
        '<div class="dj-scene-text"><div class="dj-scene-speaker">' + line[0] + "</div>" +
        '<div class="dj-scene-line">' + line[1] + "</div>" +
        '<div class="dj-scene-next">' + (k < lines.length - 1 ? "タップしてつづける ›" : "タップして終わる ›") + "</div></div>" +
        "</div>";
      panel.querySelector(".dj-scene-box").addEventListener("click", function () {
        k++;
        if (k < lines.length) renderLine();
        else { panel.classList.add("hidden"); panel.innerHTML = ""; if (onDone) onDone(); }
      });
    }
    renderLine();
  }

  /* ── Journal des expéditions & mur des sceaux ────────────────── */
  function openPanel(html) {
    const panel = $id("dj-panel");
    panel.innerHTML = '<div class="dj-panel-box">' + html + '<button type="button" class="dj-btn dj-btn-main" id="dj-panel-close">閉じる</button></div>';
    panel.classList.remove("hidden");
    $id("dj-panel-close").addEventListener("click", function () {
      panel.classList.add("hidden"); panel.innerHTML = "";
    });
  }
  function openJournal() {
    buildDOM();
    const frags = S.fragments.slice().sort();
    let h = '<div class="dj-panel-title">探検日誌</div>';
    h += '<button type="button" class="dj-btn" id="dj-journal-replay">オープニングシーンをもう一度見る</button>';
    if (frags.length) {
      h += '<div class="dj-panel-sub">コノヨザルの日記の断片</div>';
      frags.forEach(function (n) {
        const fr = FRAGMENTS[n];
        h += '<div class="dj-fragment"><div class="dj-fragment-title">' + fr.titre + '</div><div class="dj-fragment-text">' +
          fr.texte.split("\n").map(function (l) { return "<p>" + l + "</p>"; }).join("") + "</div></div>";
      });
    }
    h += '<div class="dj-panel-sub">試練の記録</div>';
    if (!S.journal.length) h += '<div class="dj-journal-empty">まだ何もない。最初の試練が最初のページを書く。</div>';
    h += S.journal.slice().reverse().map(function (e) {
      return '<div class="dj-journal-entry"><span class="dj-journal-tag">試練' + e.dojo + "</span> " + e.text + "</div>";
    }).join("");
    openPanel(h);
    $id("dj-journal-replay").addEventListener("click", function () {
      $id("dj-panel").classList.add("hidden"); $id("dj-panel").innerHTML = "";
      playScene(ASSETS + "scene-ouverture.webp", SCENE_OUVERTURE, null);
    });
  }
  function openSceaux() {
    buildDOM();
    const obtenus = S.sagaDone ? [1, 2, 3, 4, 5, 6, 7] : S.boules;
    let h = '<div class="dj-panel-title">封印の壁</div><div class="dj-sceaux-grid">';
    for (let n = 1; n <= 7; n++) {
      const got = obtenus.indexOf(n) >= 0;
      h += '<div class="dj-sceau' + (got ? "" : " off") + '"><img src="' + ASSETS + "sceau-" + n + '.webp" alt="封印' + n + '"><div>試練' + n + "</div></div>";
    }
    h += "</div><div class=\"dj-panel-note\">クリアした試練ごとに封印が一つ。7つの封印が物語のすべてを語る。</div>";
    openPanel(h);
  }

  /* ── Initialisation ──────────────────────────────────────────── */
  function init() {
    loadState();
    buildDOM();
    watchLieu();
    injectButton();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // Poignée d'accès (tests d'intégration + débogage console).
  window.DojoAventure = {
    open: openModule,
    state: function () { return S; },
    startRun: startRun,
    enterRoom: enterRoom,
    tapRoom: tapRoom,
    tryMove: tryMove,
    useBain: useBain
  };
})();
