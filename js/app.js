(function () {
  "use strict";
  var D = window.DATA;
  var KEY = "themesong.v1";
  var FONT_KEY = "themesong.font";

  /* ---------- 상태 ---------- */
  function blankSong() {
    return {
      title: "", artist: "", link: "", when: "", story: "", feels: [], feelOther: "",
      ear: { tempo: "", tone: { warm: "", heavy: "", soft: "" }, inst: [], flow: "", moment: "", momentSound: "" },
      ai: { tempo: "", tone: "", inst: "", flow: "", mood: "" }, marks: {}, fix: {},
      aiSummary: "", aiMark: ""
    };
  }
  function blank() {
    return {
      name: "", songs: [blankSong(), blankSong(), blankSong()], songCount: 1, detail: 0, mapSel: 0, map: {},
      common: { tempo: "", tone: "", inst: "", flow: "" }, dna: "", partner: "",
      theme: "", scene: { when: "", where: "", what: "", sense: "", body: "", line: "" },
      emotion: { start: "", end: "" }, emoMode: "start",
      tone: { warm: 0, heavy: 0, soft: 0, clear: 0, near: 0, simple: 0 }, metaphor: "",
      flow: "", ending: "", timeline: { a: "", b: "", c: "" },
      tempo: "", bpm: "", tempoChange: "",
      lead: "", support: [], rhythm: "", instMode: "lead", techniques: [],
      genres: [], voice: "", edits: [], editDraft: { where: "", what: "", how: "" }, reask: "", visited: {}
    };
  }
  function merge(base, extra) {
    if (!extra || typeof extra !== "object") return base;
    Object.keys(extra).forEach(function (k) {
      var v = extra[k];
      if (Array.isArray(v)) base[k] = v.map(function (x, i) {
        return (x && typeof x === "object" && !Array.isArray(x) && base[k] && base[k][i] && typeof base[k][i] === "object") ? merge(base[k][i], x) : x;
      });
      else if (v && typeof v === "object" && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) base[k] = merge(base[k], v);
      else base[k] = v;
    });
    return base;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw), st = merge(blank(), o);
        if (o.songCount == null) st.songCount = Math.max(1, st.songs.filter(function (x) { return x.title; }).length);
        return st;
      }
    } catch (e) {}
    return blank();
  }
  var mine = load();
  var samples = [window.SAMPLE, window.SAMPLE2].map(function (x) {
    var o = merge(blank(), JSON.parse(JSON.stringify(x)));
    var d = o.detail || 0;
    if (d) {
      var sg = o.songs.splice(d, 1)[0]; o.songs.unshift(sg);
      var mp = {}; [d].concat([0, 1, 2].filter(function (k) { return k !== d; })).forEach(function (old, nw) { if (o.map[old]) mp[nw] = o.map[old]; }); o.map = mp;
      o.detail = 0;
    }
    o.songCount = 1;
    if (x.oneSong) { o.common = x.oneSong.common; o.dna = x.oneSong.dna; }
    o.visited = {}; ["recipe", "make", "structure", "result"].forEach(function (k) { o.visited[k] = 1; });
    return o;
  });
  var SAMPLE_INFO = ["김경주 · 각성 테마", "박순덕 · 코믹 테마"];
  var sampleMode = false, sampleIdx = 0;
  function S() { return sampleMode ? samples[sampleIdx] : mine; }
  function save() { if (sampleMode) return; try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) {} }

  function get(path) {
    return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, S());
  }
  function set(path, val) {
    var keys = path.split("."), o = S();
    for (var i = 0; i < keys.length - 1; i++) { if (o[keys[i]] == null) o[keys[i]] = {}; o = o[keys[i]]; }
    o[keys[keys.length - 1]] = val;
  }

  /* ---------- 도우미 ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function jong(w) {
    if (!w) return 0;
    var c = w.trim().slice(-1).charCodeAt(0);
    if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28;
    return 0;
  }
  function iga(w) { return jong(w) ? "이" : "가"; }
  function euro(w) { var j = jong(w); return (!j || j === 8) ? "로" : "으로"; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function ro() { return sampleMode ? " disabled" : ""; }
  function find(list, key) { for (var i = 0; i < list.length; i++) if (list[i][0] === key) return list[i]; return null; }
  function nSongs() { return Math.min(3, Math.max(1, S().songCount || 1)); }
  function songIdx() { var a = []; for (var i = 0; i < nSongs(); i++) a.push(i); return a; }
  function songName(i) { var s = S().songs[i]; return s.title ? s.title : "곡 " + "①②③".charAt(i); }

  var COPY = {};
  var copySeq = 0;
  function copyBtn(text, label, cls, msg) {
    var k = "c" + (copySeq++);
    COPY[k] = text;
    return '<button type="button" class="btn ' + (cls === undefined ? "primary" : cls) + '" data-action="copy" data-copy="' + k + '"' + (msg ? ' data-msg="' + esc(msg) + '"' : "") + ">" + (label || "복사하기") + "</button>";
  }
  function openBtn(url, label) { return '<a class="btn" href="' + url + '" target="_blank" rel="noopener">' + label + "</a>"; }

  function chip(path, value, label, opt) {
    opt = opt || {};
    var cur = get(path);
    var on = opt.multi ? (cur || []).indexOf(value) >= 0 : cur === value;
    return '<button type="button" class="chip' + (on ? " on" : "") + '" data-chip="' + path + '" data-value="' + esc(value) + '"' +
      (opt.multi ? " data-multi" : "") + (opt.max ? ' data-max="' + opt.max + '"' : "") + (opt.num ? " data-num" : "") +
      ' aria-pressed="' + on + '"' + ro() + ">" + label + "</button>";
  }
  function chips(path, values, opt) {
    return '<div class="chips">' + values.map(function (v) {
      var val = Array.isArray(v) ? v[0] : v;
      var lab = Array.isArray(v) && v[1] ? esc(v[0]) + " <small>" + esc(v[1]) + "</small>" : esc(val);
      return chip(path, val, lab, opt);
    }).join("") + "</div>";
  }
  function field(path, label, ph, opt) {
    opt = opt || {};
    var v = esc(get(path) || "");
    var id = "f-" + path.replace(/\./g, "-");
    var ctrl = opt.area
      ? '<textarea id="' + id + '" data-bind="' + path + '" placeholder="' + esc(ph || "") + '"' + ro() + ">" + v + "</textarea>"
      : '<input id="' + id + '" type="' + (opt.type || "text") + '" data-bind="' + path + '" value="' + v + '" placeholder="' + esc(ph || "") + '"' + ro() + ">";
    return '<div class="field">' + (label ? '<label for="' + id + '">' + label + "</label>" : "") + ctrl + "</div>";
  }
  function head(eyebrow, title, lead, optional) {
    return '<span class="eyebrow">' + eyebrow.replace(/ · \d회차$/, "").replace(/^(\d)회차$/, "$1회차") + "</span>" + (optional ? '<span class="tag-optional">' + optional + "</span>" : "") +
      "<h1>" + title + "</h1>" + (lead ? '<p class="lead">' + lead + "</p>" : "");
  }
  function themeObj() { var id = S().theme; for (var i = 0; i < D.themes.length; i++) if (D.themes[i].id === id) return D.themes[i]; return null; }

  /* ---------- 프롬프트 만들기 ---------- */
  function emoEn(w) {
    for (var i = 0; i < D.emotions.length; i++) for (var j = 0; j < D.emotions[i].words.length; j++)
      if (D.emotions[i].words[j][0] === w) return D.emotions[i].words[j][1];
    return w;
  }
  function toneWords() {
    var s = S(), ko = [], en = [];
    D.tonePairs.forEach(function (p) {
      var v = s.tone[p.id] || 0;
      if (v < 0) { ko.push((v === -2 ? "아주 " : "") + p.left[0]); en.push((v === -2 ? "very " : "") + p.left[1]); }
      if (v > 0) { ko.push((v === 2 ? "아주 " : "") + p.right[0]); en.push((v === 2 ? "very " : "") + p.right[1]); }
    });
    return { ko: ko, en: en };
  }
  function instEn(name) {
    for (var g = 0; g < D.instruments.length; g++) { var f = find(D.instruments[g].items, name); if (f) return f[1]; }
    return name;
  }
  function tempoObj() { var id = S().tempo; for (var i = 0; i < D.tempos.length; i++) if (D.tempos[i].id === id) return D.tempos[i]; return null; }
  function flowObj() { var id = S().flow; for (var i = 0; i < D.flows.length; i++) if (D.flows[i].id === id) return D.flows[i]; return null; }
  function genreEn(name) {
    for (var g = 0; g < D.genres.length; g++) { var f = find(D.genres[g].items, name); if (f) return f[1]; }
    return name;
  }
  function sceneText() { var sc = S().scene; return [sc.where, sc.what].filter(Boolean).join(", "); }

  function buildKo() {
    var s = S(), out = [], th = themeObj(), t = toneWords(), tp = tempoObj(), fl = flowObj();
    var st = sceneText();
    out.push((st ? st + "의 " : "") + (th ? th.name : "테마") + " 음악" + (s.genres.length ? ", " + s.genres.join(" + ") + " 스타일" : "") + ".");
    if (s.emotion.start && s.emotion.end) out.push(s.emotion.start + " 느낌에서 시작해 " + s.emotion.end + " 느낌으로 끝난다.");
    else if (s.emotion.start || s.emotion.end) out.push((s.emotion.start || s.emotion.end) + " 느낌.");
    if (t.ko.length || s.metaphor) out.push((t.ko.length ? t.ko.join(", ") + " 소리" : "소리는") + (s.metaphor ? ", " + s.metaphor + " 느낌" : "") + ".");
    if (tp) out.push("빠르기는 " + tp.body + " 정도(약 " + (s.bpm || tp.bpm) + " BPM)" + (s.tempoChange ? ", " + s.tempoChange : "") + ".");
    if (fl) out.push("흐름은 '" + fl.name + "'" + (s.ending ? ", " + s.ending : "") + ".");
    var tl = s.timeline, tls = [];
    if (tl.a) tls.push("처음엔 " + tl.a); if (tl.b) tls.push("중간엔 " + tl.b); if (tl.c) tls.push("절정엔 " + tl.c);
    if (tls.length) out.push(tls.join(", ") + ".");
    var ins = [];
    if (s.lead) ins.push(s.lead + iga(s.lead) + " 주인공");
    if (s.support.length) ins.push(s.support.join(", ") + iga(s.support[s.support.length - 1]) + " 받쳐 주고");
    if (s.rhythm && s.rhythm !== "없음") ins.push(s.rhythm + iga(s.rhythm) + " 리듬을 맡는다");
    if (ins.length) out.push(ins.join(", ") + ".");
    if (s.techniques.length) out.push("연주 방법: " + s.techniques.join(", ") + ".");
    if (s.voice) out.push("목소리: " + s.voice + ".");
    return out.join("\n");
  }
  function buildEn() {
    var s = S(), out = [], th = themeObj(), t = toneWords(), tp = tempoObj(), fl = flowObj();
    var g = s.genres.map(genreEn), st = sceneText();
    var ph = (g.length ? g.join(" and ") + " " : "") + (th ? th.en : "theme song");
    out.push((/^[aeiou]/i.test(ph) ? "An " : "A ") + ph + (st ? ' for this moment: "' + st + '"' : "") + ".");
    if (s.emotion.start && s.emotion.end) out.push("Starts " + emoEn(s.emotion.start) + " and ends " + emoEn(s.emotion.end) + ".");
    else if (s.emotion.start || s.emotion.end) out.push("Feels " + emoEn(s.emotion.start || s.emotion.end) + ".");
    var met = find(D.metaphors, s.metaphor);
    if (t.en.length || met) out.push(cap((t.en.length ? t.en.join(", ") + " tone" : "Tone") + (met ? ", " + met[1] : "")) + ".");
    if (tp) { var ch = find(D.tempoChanges, s.tempoChange); out.push("Tempo: " + tp.en + ", about " + (s.bpm || tp.bpm.replace(" 이상", "+").replace("~", "-")) + " BPM" + (ch ? ", " + ch[1] : "") + "."); }
    if (fl) { var en = find(D.endings, s.ending); out.push("Structure: " + fl.en + (en ? ", " + en[1] : "") + "."); }
    if (s.lead) {
      var r = find(D.rhythms, s.rhythm);
      out.push(cap(instEn(s.lead)) + " leads" + (s.support.length ? ", supported by " + s.support.map(instEn).join(" and ") : "") + (r && r[1] ? ", with " + r[1] : "") + ".");
    }
    if (s.techniques.length) out.push("Playing style: " + s.techniques.map(function (x) { var f = find(D.techniques, x); return f ? f[1] : x; }).join(", ") + ".");
    var v = find(D.voices, s.voice); if (v) out.push("Vocals: " + v[1] + ".");
    return out.join(" ");
  }
  function w3Prompt(i) {
    var s = S().songs[i];
    return "너는 음악을 처음 배우는 50~60대에게 설명하는 친절한 음악 선생님이야.\n" +
      "아래 곡을 듣고 전문 용어 없이 아주 짧게 답해 줘. 항목마다 10자 안팎으로.\n\n" +
      "곡: " + (s.title || "(곡 제목)") + (s.artist ? " - " + s.artist : "") + "\n" +
      "링크: " + (s.link || "(유튜브 링크)") + "\n\n" +
      "1. 빠르기: 느림 / 보통 / 빠름 중 하나\n" +
      "2. 소리의 색: 따뜻한·차가운, 묵직한·가벼운, 부드러운·거친 중에서\n" +
      "3. 주로 들리는 악기 2~3개\n" +
      "4. 흐름: 차오름 / 폭발 / 파도 / 잔잔 중 하나\n" +
      "5. 분위기를 나타내는 단어 2개";
  }
  function summaryPrompt(i) {
    var s = S().songs[i];
    return "아래 곡의 분위기와 주요 악기를 한 줄(20자 안팎)로 쉽게 요약해 줘. 전문 용어는 쓰지 마.\n\n" +
      "곡: " + (s.title || "(곡 제목)") + (s.artist ? " - " + s.artist : "") + "\n링크: " + (s.link || "(유튜브 링크)");
  }

  /* ---------- 페이지 ---------- */
  var GROUPS = ["처음", "1회차 · 내 취향 찾기", "2회차 · 내 장면 그리기", "3회차 · 음악 만들기"];
  var ROUTES = [
    { id: "", label: "W0 시작하기", g: 0, r: pStart },
    { id: "w1", label: "W1 나의 인생 노래", g: 1, r: pW1, done: function (s) { return s.songs.some(function (x) { return x.title; }); } },
    { id: "w2", label: "W2 귀로 먼저 듣기", g: 1, r: pW2, done: function (s) { return s.songs.some(function (x) { return x.ear.tempo; }); } },
    { id: "w3", label: "W3 AI와 맞춰 보기", g: 1, r: pW3, done: function (s) { return s.songs.some(function (x) { return x.ai.tempo || x.aiSummary; }); } },
    { id: "w4", label: "W4 나의 취향 지도", g: 1, r: pW4, done: function (s) { return !!s.dna; } },
    { id: "theme", label: "카드 0 테마 고르기", g: 2, r: pTheme, done: function (s) { return !!s.theme; } },
    { id: "w5", label: "W5 장면 카드", g: 2, r: pW5, done: function (s) { return !!(s.scene.line || s.scene.what); } },
    { id: "emotion", label: "카드 1 감정", g: 2, r: pEmotion, done: function (s) { return !!(s.emotion.start && s.emotion.end); } },
    { id: "tone", label: "카드 2 소리의 색", g: 2, r: pTone, done: function (s) { return !!s.metaphor || Object.keys(s.tone).some(function (k) { return s.tone[k]; }); } },
    { id: "flow", label: "카드 3 흐름", g: 2, r: pFlow, done: function (s) { return !!s.flow; } },
    { id: "tempo", label: "카드 5 빠르기", g: 2, r: pTempo, done: function (s) { return !!s.tempo; } },
    { id: "instruments", label: "카드 6·7 악기", g: 2, r: pInstruments, done: function (s) { return !!s.lead; } },
    { id: "genre", label: "카드 8 장르와 목소리", g: 2, r: pGenre, done: function (s) { return s.genres.length > 0 || !!s.voice; } },
    { id: "recipe", label: "카드 9 한 문장 만들기", g: 2, r: pRecipe, done: function (s) { return !!(s.theme && s.emotion.start && s.flow && s.tempo && s.lead); } },
    { id: "make", label: "플로우 뮤직으로 만들기", g: 3, r: pMake },
    { id: "edit", label: "카드 10 말로 고치기", g: 3, r: pEdit, done: function (s) { return s.edits.length > 0; } },
    { id: "structure", label: "카드 4 곡의 구조 (참고)", g: 3, r: pStructure },
    { id: "result", label: "내 결과 저장하기", g: 3, r: pResult }
  ];
  function routeIndex(id) { for (var i = 0; i < ROUTES.length; i++) if (ROUTES[i].id === id) return i; return 0; }
  function link(id) { return "#/" + id; }

  function pStart() {
    var sessions = [[1, "내 취향 찾기", ["w1", "w2", "w3", "w4"]], [2, "내 장면 그리기", ["theme", "w5", "emotion", "recipe"]], [3, "음악 만들기", ["make", "edit", "result"]]];
    var short = { w1: "W1 내 노래 한 곡", w2: "W2 귀로 듣기", w3: "W3 AI와 비교", w4: "W4 취향 지도", theme: "카드 0 테마", w5: "W5 장면", emotion: "카드 1~8 단어 고르기", recipe: "카드 9 한 문장", make: "플로우 뮤직", edit: "카드 10 말로 고치기", result: "결과 저장" };
    var st = S(), started = ROUTES.some(function (r) { return r.g > 0 && isDone(r, st); });
    var todo = null; ROUTES.forEach(function (r) { if (!todo && r.g > 0 && !isDone(r, st)) todo = r; });
    var cta = started && todo
      ? '<div class="cta"><div><div class="cta-small">지난번에 여기까지 했어요</div><b>이어서 하기: ' + splitLabel(todo.label).name + '</b></div><a class="btn primary" href="' + link(todo.id) + '">이어서 하기 →</a></div>'
      : '<div class="cta"><div><div class="cta-small">처음이신가요?</div><b>1회차 첫 단계, 마음을 움직인 노래 한 곡부터 시작해요</b></div><a class="btn primary" href="' + link("w1") + '">시작하기 →</a></div>';
    return head("W0 · 길잡이", "내 취향을 찾아,<br>나만의 테마곡을 만들어요", "세 번에 걸쳐 진행해요. 오늘 할 일만 보면 돼요.") + cta +
      sessions.map(function (x) {
        return '<div class="session"><div class="when"><b>' + x[0] + '회차</b>' + x[1] + '</div><div class="steps">' +
          x[2].map(function (id, i) { return (i ? '<span class="arrow">→</span>' : "") + '<a href="' + link(id) + '">' + short[id] + "</a>"; }).join("") + "</div></div>";
      }).join("") +
      '<h2 style="font-size:1.15rem;margin:26px 0 10px">세 가지 약속</h2><div class="grid3">' +
      '<div class="promise"><b>정답은 없어요</b>내 느낌이 곧 답이에요</div>' +
      '<div class="promise"><b>모르면 비워요</b>한두 단어로 써도 돼요</div>' +
      '<div class="promise"><b>내 귀가 먼저</b>AI는 그다음이에요</div></div>' +
      '<div class="card" style="margin-top:18px"><h2>이렇게 써요</h2>' +
      "<p style=\"margin:0\">버튼을 누르면 고른 것이 <b style=\"color:var(--accent)\">주황색</b>으로 바뀌어요. 다시 누르면 취소돼요.<br>" +
      "쓴 내용은 <b>이 컴퓨터에 자동으로 저장</b>돼요. 창을 닫았다 열어도 그대로예요.<br>" +
      "막히면 오른쪽 위 <b>‘예시 보기’</b>를 눌러 가상 인물 두 분(김경주 님, 박순덕 님)의 예시를 보세요.<br>" +
      "영어는 몰라도 돼요. AI가 한국어를 잘 못 알아들을 때만 써요.</p></div>" +
      '<div class="card">' + field("name", "내 이름 (적지 않아도 돼요. 결과지에 들어가요)", "예: 김경주") + "</div>" +
      '<div class="btn-row"><button type="button" class="btn" data-action="reset">처음부터 다시 쓰기</button></div>';
  }

  function pW1() {
    var n = nSongs();
    var h = head("W1 · 1회차", "나의 인생 노래", "내 마음을 가장 크게 움직인 노래 <b>한 곡</b>을 떠올려 보세요. 트로트, 가요, 팝, 클래식 모두 좋아요.");
    for (var i = 0; i < n; i++) {
      var p = "songs." + i + ".";
      h += '<div class="card"><h2>' + (n > 1 ? "노래 " + "①②③".charAt(i) : "내 노래") + (i > 0 ? ' <span class="sub">더 해 보기</span>' : "") + "</h2>" +
        '<div class="grid2">' + field(p + "title", "곡 제목", "예: 사랑으로") + field(p + "artist", "가수", "예: 해바라기") + "</div>" +
        field(p + "link", "유튜브 링크 <span class=\"hint\">유튜브에서 ‘공유 → 복사’ 후 붙여 넣기</span>", "https://youtu.be/...", { type: "url" }) +
        field(p + "when", "처음 들은 때", "예: 1990년쯤, 큰딸 돌잔치") +
        field(p + "story", "이 노래와 얽힌 사연", "한두 줄이면 충분해요", { area: true }) +
        '<div class="chip-label">들으면 드는 느낌 <span class="hint">여러 개 골라도 돼요</span></div>' + chips(p + "feels", D.feels, { multi: true }) +
        field(p + "feelOther", "", "다른 느낌이 있으면 적어요") + "</div>";
    }
    h += '<div class="btn-row no-print" style="margin:0 0 18px">' +
      (n < 3 ? '<button type="button" class="btn" data-action="add-song"' + ro() + ">+ 한 곡 더 해 보기 (선택)</button>" : "") +
      (n > 1 ? '<button type="button" class="btn" data-action="remove-song"' + ro() + ">마지막 곡 빼기</button>" : "") + "</div>" +
      '<p class="hint" style="margin:-8px 0 18px">한 곡으로 끝까지 가도 충분해요. 시간이 남으면 한 곡을 더해 보세요. 곡이 늘수록 내 취향의 공통점이 또렷해져요.</p>';
    return h + '<div class="note"><b>함께 해 보기 · 1분 노래 소개</b><br>짝꿍에게 이 노래와 얽힌 사연을 1분 동안 들려주세요. 듣는 사람은 어떤 느낌일지 먼저 맞혀 봐요.</div>';
  }

  function pW2() {
    var h = head("W2 · 1회차", "귀로 먼저 듣기", "AI에게 묻기 전에, 내 귀로 먼저 들어요. 들리는 대로 고르세요. 정답은 없어요.");
    h += '<div class="note">눈을 감고 한 번, 화면을 보며 한 번 들어요. 잘 모르겠으면 비워 두세요.</div>';
    for (var i = 0; i < nSongs(); i++) {
      var p = "songs." + i + ".ear.", s = S().songs[i];
      h += '<div class="card"><h2>' + esc(songName(i)) + (s.artist ? '<span class="sub">' + esc(s.artist) + "</span>" : "") + "</h2>" +
        (s.link ? '<div class="btn-row" style="margin:0 0 12px">' + openBtn(s.link, "유튜브에서 듣기") + "</div>" : "") +
        '<div class="chip-label">빠르기</div>' + chips(p + "tempo", ["느림", "보통", "빠름"]) +
        '<div class="chip-label">소리의 색 <span class="hint">줄마다 하나씩</span></div>' +
        chips(p + "tone.warm", ["따뜻한", "차가운"]) + '<div style="height:6px"></div>' +
        chips(p + "tone.heavy", ["묵직한", "가벼운"]) + '<div style="height:6px"></div>' +
        chips(p + "tone.soft", ["부드러운", "거친"]) +
        '<div class="chip-label">들리는 악기 <span class="hint">여러 개</span></div>' + chips(p + "inst", ["피아노", "기타", "현악", "관악", "북", "목소리", "국악기", "전자음"], { multi: true }) +
        '<div class="chip-label">흐름</div>' + chips(p + "flow", ["차오름", "폭발", "파도", "잔잔"]) +
        '<div class="grid2" style="margin-top:14px">' + field(p + "moment", "가장 좋은 순간", "예: 2분쯤, 끝부분") + field(p + "momentSound", "그때 나오는 소리", "예: 다 같이 부르는 합창") + "</div></div>";
    }
    return h;
  }

  function pW3() {
    var s = S(), n = nSongs(), d = Math.min(s.detail || 0, n - 1), h = head("W3 · 1회차", "AI와 맞춰 보기", "AI의 분석과 내 귀를 비교해요. AI도 틀릴 수 있어요. <b>기준은 내 귀</b>예요.");
    var num = n > 1 ? ["①", "②", "③", "④"] : ["", "①", "②", ""];
    if (n > 1) h += '<div class="card"><h2>① 자세히 볼 곡 하나 고르기</h2>' + '<div class="chips">' +
      songIdx().map(function (i) { return chip("detail", i, esc(songName(i)), { num: true }); }).join("") + "</div></div>";
    var miss = !s.songs[d].title ? '<div class="warn">W1에서 이 곡의 제목을 아직 적지 않았어요. <a href="' + link("w1") + '">W1로 가서 적기</a></div>' : "";
    var noLink = s.songs[d].title && !s.songs[d].link ? '<p class="hint">유튜브 링크가 없어도 괜찮아요. 제목과 가수만으로도 물어볼 수 있어요.</p>' : "";
    h += '<div class="card"><h2>' + num[1] + ' 제미나이에게 물어보기 <span class="sub">' + esc(songName(d)) + "</span></h2>" + miss +
      '<ol class="howto"><li><b>질문 복사하기</b>를 눌러요</li><li><b>제미나이 열기</b>를 눌러요</li><li>입력창을 누르고 <b>Ctrl+V</b>로 붙여 넣은 뒤 보내요</li></ol>' +
      '<div class="btn-row">' + copyBtn(w3Prompt(d), "1. 질문 복사하기", "primary", "복사했어요. 이제 ‘제미나이 열기’를 누르세요") + openBtn(D.links.gemini, "2. 제미나이 열기") + "</div>" + noLink +
      '<details class="peek"><summary>복사되는 질문 내용 보기</summary><pre class="prompt">' + esc(w3Prompt(d)) + "</pre></details></div>";
    var rows = [["tempo", "빠르기"], ["tone", "소리의 색"], ["inst", "악기"], ["flow", "흐름"], ["mood", "분위기"]];
    var p = "songs." + d + ".";
    h += '<div class="card"><h2>' + num[2] + ' AI 답과 내 귀 비교하기 <span class="sub">' + esc(songName(d)) + "</span></h2>" +
      '<p class="hint" style="margin-top:0">○ 같아요 · △ 조금 달라요 · × 달라요</p>' +
      '<table class="table stack"><thead><tr><th style="width:90px">항목</th><th>AI가 말한 것</th><th style="width:170px">내 귀와 같나요</th><th>내 말로 고치면</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return "<tr><td><b>" + r[1] + "</b></td>" +
          '<td data-label="AI가 말한 것"><input data-bind="' + p + "ai." + r[0] + '" value="' + esc(s.songs[d].ai[r[0]] || "") + '" aria-label="AI가 말한 ' + r[1] + '"' + ro() + "></td>" +
          '<td data-label="내 귀와 같나요"><div class="marks">' + ["○", "△", "×"].map(function (m) { return chip(p + "marks." + r[0], m, m); }).join("") + "</div></td>" +
          '<td data-label="내 말로 고치면"><input data-bind="' + p + "fix." + r[0] + '" value="' + esc(s.songs[d].fix[r[0]] || "") + '" aria-label="내 말로 고친 ' + r[1] + '"' + ro() + "></td></tr>";
      }).join("") + "</tbody></table></div>";
    var others = songIdx().filter(function (i) { return i !== d; });
    if (others.length) h += '<div class="card"><h2>④ 나머지 곡은 한 줄로</h2>' + others.map(function (i) {
      var q = "songs." + i + ".";
      return '<div style="border-top:1px solid var(--line);padding-top:12px;margin-top:12px"><b>' + esc(songName(i)) + "</b>" +
        '<div class="btn-row" style="margin:8px 0">' + copyBtn(summaryPrompt(i), "한 줄 요약 질문 복사", "") + "</div>" +
        field(q + "aiSummary", "AI 한 줄 요약", "AI 답을 짧게 옮겨 적어요") +
        '<div class="marks">' + ["○", "△", "×"].map(function (m) { return chip(q + "aiMark", m, m); }).join("") + "</div></div>";
    }).join("") + "</div>";
    var re = "나는 이 곡이 " + (s.reask || "____") + "하게 들려. 다시 들어 보고 확인해 줄래?";
    h += '<div class="note"><b>AI가 다르게 말하면 이렇게 되물어요</b>' + field("reask", "", "예: 평화로우면서도 벅차") +
      '<pre class="prompt light">' + esc(re) + '</pre><div class="btn-row">' + copyBtn(re, "되묻는 말 복사", "") + "</div>" +
      '<p class="hint">다른 AI에게 같은 질문을 해서 답을 비교해 봐도 좋아요.</p></div>';
    return h;
  }

  function computeCommon() {
    var songs = S().songs.slice(0, nSongs()), need = songs.length > 1 ? 2 : 1, res = { tempo: [], tone: [], inst: [], flow: [] };
    function count(vals) { var c = {}; vals.forEach(function (v) { if (v) c[v] = (c[v] || 0) + 1; }); return Object.keys(c).filter(function (k) { return c[k] >= need; }); }
    res.tempo = count(songs.map(function (x) { return x.ear.tempo; }));
    ["warm", "heavy", "soft"].forEach(function (k) { res.tone = res.tone.concat(count(songs.map(function (x) { return x.ear.tone[k]; }))); });
    var all = []; songs.forEach(function (x) { all = all.concat(x.ear.inst || []); });
    res.inst = count(all);
    res.flow = count(songs.map(function (x) { return x.ear.flow; }));
    return res;
  }
  function pW4() {
    var s = S(), c = computeCommon(), n = nSongs();
    var h = head("W4 · 1회차", "나의 취향 지도", n > 1 ? "곡들은 지도의 어디쯤 있나요? 곡 번호를 고르고 지도를 눌러 점을 찍어요." : "내 노래는 지도의 어디쯤 있나요? 지도를 눌러 점을 찍어요.");
    h += '<div class="card">' + (n > 1 ? '<div class="chips" style="margin-bottom:12px">' +
      songIdx().map(function (i) { return chip("mapSel", i, "①②③".charAt(i) + " " + esc(songName(i)), { num: true }); }).join("") + "</div>" : "") +
      '<div class="map-legend"><span><b>세로축 = 에너지</b> · 위로 갈수록 강렬하게</span><span><b>가로축 = 분위기</b> · 오른쪽으로 갈수록 밝게</span></div>' +
      '<div class="map" data-map role="application" aria-label="취향 지도. 누른 곳에 점이 찍혀요">' +
      '<div class="axis-v"></div><div class="axis-h"></div>' +
      '<div class="q" style="left:12px;top:8px">어둡고 강렬한<br>비장한 · 간절한</div><div class="q" style="right:12px;top:8px;text-align:right">밝고 강렬한<br>벅찬 · 당당한</div>' +
      '<div class="q" style="left:12px;bottom:8px">아련한 · 쓸쓸한<br>어둡고 잔잔한</div><div class="q" style="right:12px;bottom:8px;text-align:right">따뜻한 · 평온한<br>밝고 잔잔한</div>' +
      '<div class="lab" style="left:50%;top:6px;transform:translateX(-50%)">▲ 강렬함</div><div class="lab" style="left:50%;bottom:6px;transform:translateX(-50%)">잔잔함 ▼</div>' +
      '<div class="lab" style="left:4px;top:50%;transform:translateY(-50%)">◀ 어두움</div><div class="lab" style="right:4px;top:50%;transform:translateY(-50%)">밝음 ▶</div>' +
      songIdx().map(function (i) { var m = s.map[i]; return m ? '<div class="pin" style="left:' + (m.x * 100) + "%;top:" + (m.y * 100) + '%">' + (n > 1 ? "①②③".charAt(i) : "♪") + "</div>" : ""; }).join("") +
      "</div></div>";
    var sug = [];
    if (c.tempo.length) sug.push("빠르기: " + c.tempo.join(", "));
    if (c.tone.length) sug.push("소리의 색: " + c.tone.join(", "));
    if (c.inst.length) sug.push("악기: " + c.inst.join(", "));
    if (c.flow.length) sug.push("흐름: " + c.flow.join(", "));
    h += '<div class="card"><h2>' + (n > 1 ? '곡들의 공통점 <span class="sub">W2에서 두 곡 이상 고른 것</span>' : '이 노래에서 내 마음에 드는 점 <span class="sub">W2에서 고른 것</span>') + "</h2>" +
      (sug.length ? '<div class="note" style="margin-bottom:12px"><b>W2에서 ' + (n > 1 ? "찾은 공통점" : "고른 것") + "</b><br>" + esc(sug.join(" · ")) + '<div class="btn-row" style="margin-top:8px"><button type="button" class="btn" data-action="fill-common"' + ro() + ">아래 칸에 옮기기</button></div></div>"
        : '<p class="hint" style="margin-top:0">W2에서 고른 것이 아직 없어요. 직접 적어도 돼요.</p>') +
      '<div class="grid2">' + field("common.tempo", "빠르기", "") + field("common.tone", "소리의 색", "") + field("common.inst", "악기", "") + field("common.flow", "흐름", "") + "</div></div>";
    h += '<div class="card"><h2>나의 취향 DNA</h2>' +
      '<div class="field"><label for="f-dna">나는 [ ] 음악에서 힘을 얻는 사람이다.</label><input id="f-dna" data-bind="dna" value="' + esc(s.dna) + '" placeholder="예: 조용히 시작해 현악이 차오르는 따뜻한"' + ro() + "></div>" +
      '<div class="btn-row" style="margin-top:0"><button type="button" class="btn" data-action="dna-draft"' + ro() + ">" + (n > 1 ? "공통점으로" : "고른 것으로") + " 초안 만들기</button></div>" +
      (s.dna ? '<pre class="prompt light" style="margin-top:14px">나는 ' + esc(s.dna) + " 음악에서 힘을 얻는 사람이다.</pre>" : "") + "</div>";
    h += '<div class="note"><b>함께 해 보기 · 취향 맞히기</b><br>짝꿍과 화면을 바꿔 보고, 짝꿍이 좋아할 노래를 맞혀 보세요.' + field("partner", "", "내 짐작") + "</div>";
    return h;
  }

  function pTheme() {
    var h = head("카드 0 · 2회차", "테마 고르기", "내 인생 드라마의 어떤 장면에 흐를 음악인가요? 테마를 <b>1개</b> 고르면 방향이 정해져요.");
    h += '<div class="grid3">' + D.themes.map(function (t) {
      var on = S().theme === t.id;
      return '<button type="button" class="option-card' + (on ? " on" : "") + '" data-chip="theme" data-value="' + t.id + '" aria-pressed="' + on + '"' + ro() + ">" +
        "<b>" + t.name + '</b><span class="en">' + t.en.replace(" theme", "") + '</span><div class="meta">' + t.when + "<br>감정 " + t.emo + "<br>흐름 " + t.flow + "<br>악기 " + t.inst + "</div></button>";
    }).join("") + "</div>";
    h += '<div class="note" style="margin-top:18px"><b>이야기로 이어 보면</b> 일상 → 위기 → 결의 → <b>각성</b> → 승리. 테마를 여러 개 만들면 나의 OST 앨범이 돼요.</div>';
    return h;
  }

  function pW5() {
    var s = S(), th = themeObj();
    var h = head("W5 · 2회차", "장면 카드", "내 테마곡이 흐를 장면을 그려요. 실제 있었던 일일수록 좋아요. 소리, 빛, 몸의 느낌을 떠올려 보세요.");
    h += '<div class="note">내 테마: <b>' + (th ? th.name : "아직 안 골랐어요") + "</b> " + (th ? "" : '<a href="' + link("theme") + '">카드 0에서 고르기</a>') + "</div>";
    h += '<div class="card">' + field("scene.when", "언제", "예: 15년 전 겨울, 새벽 4시") + field("scene.where", "어디서 · 누구와", "예: 첫 출근 버스 창가, 혼자") +
      field("scene.what", "무슨 일이", "예: 1년 쉬다가 다시 일을 시작한 첫날") + field("scene.sense", "들린 소리 · 보인 빛", "예: 버스 엔진 소리, 창밖 가로등") +
      field("scene.body", "몸의 느낌", "예: 손은 떨렸지만 고개를 들었다") + field("scene.line", "그 순간을 한 문장으로", "예: 다시 시작이다") + "</div>";
    h += '<div class="note"><b>함께 해 보기</b> · 짝꿍에게 장면을 읽어 주고, 어울리는 악기 하나를 추천받아요.</div>';
    h += '<div class="card"><h2>모아 보기</h2><dl class="summary" style="margin:0"><dt>취향 DNA (W4)</dt><dd>' + (s.dna ? "나는 " + esc(s.dna) + " 음악에서 힘을 얻는 사람이다." : "아직 비어 있어요") +
      "</dd><dt>테마 · 장면</dt><dd>" + (th ? th.name : "—") + " · " + esc(sceneText() || "—") + "</dd></dl></div>";
    return h;
  }

  function preview() {
    var ko = buildKo();
    if (ko === "테마 음악.") return '<p class="hint">단어를 고르면 여기에 내 테마곡 문장이 만들어져요.</p>';
    return '<div class="prompt-label">지금까지 고른 것으로 만든 문장</div><pre class="prompt light">' + esc(ko) + "</pre>";
  }

  function pEmotion() {
    var s = S(), th = themeObj();
    var h = head("카드 1 · 2회차", "감정", "어떤 마음이 드는 음악인가요? <b>시작 감정</b>과 <b>끝 감정</b>을 하나씩 골라요.");
    if (th) h += '<div class="note">' + th.name + " 추천: " + th.emo + "</div>";
    h += '<div class="chips" style="margin-bottom:12px">' +
      '<button type="button" class="chip' + (s.emoMode === "start" ? " on" : "") + '" data-action="emo-mode" data-value="start"' + ro() + ">시작 감정 고르기: <b>" + (s.emotion.start || "?") + "</b></button>" +
      '<button type="button" class="chip' + (s.emoMode === "end" ? " on" : "") + '" data-action="emo-mode" data-value="end"' + ro() + ">끝 감정 고르기: <b>" + (s.emotion.end || "?") + "</b></button></div>";
    h += '<div class="map-legend"><span><b>세로축 = 에너지</b> · 위로 갈수록 강렬하게</span><span><b>가로축 = 분위기</b> · 오른쪽으로 갈수록 밝게</span></div>' +
      '<div class="emo-map"><div class="map" style="position:absolute;inset:0;aspect-ratio:auto;border:none;background:none;cursor:default;pointer-events:none"><div class="axis-v"></div><div class="axis-h"></div>' +
      '<div class="lab" style="left:50%;top:8px;transform:translateX(-50%)">▲ 강렬함</div><div class="lab" style="left:50%;bottom:8px;transform:translateX(-50%)">잔잔함 ▼</div>' +
      '<div class="lab" style="left:4px;top:50%;transform:translateY(-50%)">◀ 어두움</div><div class="lab" style="right:4px;top:50%;transform:translateY(-50%)">밝음 ▶</div></div>' +
      '<div class="grid2">' + D.emotions.map(function (q) {
        return '<div><span class="qname">' + q.q + "</span>" + q.words.map(function (w) {
          var tag = s.emotion.start === w[0] ? " · 시작" : s.emotion.end === w[0] ? " · 끝" : "";
          var on = !!tag;
          return '<div class="emo-word"><button type="button" class="chip' + (on ? " on" : "") + '" data-action="emo-pick" data-value="' + w[0] + '" aria-pressed="' + on + '"' + ro() + ">" + w[0] + tag + '</button><span class="desc">' + w[1] + " · " + w[2] + "</span></div>";
        }).join("") + "</div>";
      }).join("") + "</div></div>";
    return h + preview();
  }

  function pTone() {
    var s = S();
    var h = head("카드 2 · 2회차", "소리의 색", "소리를 만진다면 어떤 느낌일까요? 확실한 <b>2줄</b>만 골라 가까운 쪽 점을 누르세요. 가운데는 ‘상관없음’이에요.");
    h += '<div class="card">' + D.tonePairs.map(function (p) {
      var v = s.tone[p.id] || 0;
      return '<div class="slider-row"><div><b>' + p.left[0] + "</b> <small>" + p.left[1] + " · 예: " + p.left[2] + "</small></div>" +
        '<div class="dots">' + [-2, -1, 0, 1, 2].map(function (n) {
          var size = [22, 16, 10, 16, 22][n + 2];
          return '<button type="button" class="dot' + (v === n ? " on" : "") + '" data-chip="tone.' + p.id + '" data-value="' + n + '" data-num aria-label="' + p.left[0] + " " + p.right[0] + " 사이 " + (n + 3) + '번째"' + ro() + '><span style="width:' + size + "px;height:" + size + 'px"></span></button>';
        }).join("") + "</div>" +
        '<div class="r"><b>' + p.right[0] + "</b> <small>" + p.right[1] + " · 예: " + p.right[2] + "</small></div></div>";
    }).join("") + "</div>";
    h += '<div class="card"><h2>비유로 말해도 돼요</h2>' + chips("metaphor", D.metaphors) + "</div>";
    return h + preview();
  }

  function pFlow() {
    var s = S();
    var h = head("카드 3 · 2회차", "흐름", "시간에 따라 어떻게 변하는 음악인가요? 선은 소리의 크기예요. 내 장면과 닮은 모양을 <b>1개</b> 고르세요.");
    h += '<div class="grid3">' + D.flows.map(function (f) {
      var on = s.flow === f.id;
      return '<button type="button" class="option-card' + (on ? " on" : "") + '" data-chip="flow" data-value="' + f.id + '" aria-pressed="' + on + '"' + ro() + ">" +
        '<svg viewBox="0 0 200 60" aria-hidden="true"><line x1="5" y1="56" x2="195" y2="56" stroke="#D9D2C7" stroke-width="1.5"></line><path d="' + f.path + '" fill="none" stroke="' + (on ? "#B4441C" : "#1C1B19") + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path></svg>' +
        "<b>" + f.name + '</b><div class="meta">' + f.scene + "</div></button>";
    }).join("") + "</div>";
    h += '<div class="card" style="margin-top:18px"><h2>시간표로 그려 보기 <span class="sub">비워 둬도 돼요</span></h2><div class="grid3">' +
      field("timeline.a", "시작 (0~30초)", "예: 피아노만 조용히") + field("timeline.b", "중간 (30초~1분)", "예: 현악이 하나씩") + field("timeline.c", "절정 · 끝 (1분 이후)", "예: 북과 합창이 터짐") + "</div></div>";
    h += '<div class="card"><h2>끝맺음</h2>' + chips("ending", D.endings) + "</div>";
    return h + preview();
  }

  function pTempo() {
    var s = S();
    var h = head("카드 5 · 2회차", "빠르기", "몸을 움직인다면 어떤 속도일까요? 숫자를 몰라도 괜찮아요. <b>몸의 움직임</b>으로 고르세요.");
    h += '<div class="tempo-bars">' + D.tempos.map(function (t) {
      var on = s.tempo === t.id;
      return '<button type="button" class="option-card' + (on ? " on" : "") + '" data-chip="tempo" data-value="' + t.id + '" aria-pressed="' + on + '"' + ro() + ">" +
        '<div class="bar" style="height:' + t.h + 'px"></div><b>' + t.name + '</b><div class="meta">' + t.body + "<br>약 " + t.bpm + " BPM</div></button>";
    }).join("") + "</div>";
    h += '<div class="card" style="margin-top:18px"><h2>좋아하는 곡의 빠르기 재 보기 <span class="sub">선택</span></h2>' +
      '<p style="margin:0 0 10px">박자에 맞춰 <b>15초 동안 손뼉</b>을 치고, 친 횟수에 <b>× 4</b>를 하세요. 예: 25번 × 4 = 약 100 BPM</p>' +
      field("bpm", "내가 잰 BPM", "예: 104", { type: "number" }) + "</div>";
    h += '<div class="card"><h2>빠르기가 변하게 하려면</h2>' + chips("tempoChange", D.tempoChanges) +
      '<p class="hint">느리다고 슬픈 건 아니에요. 빠르기와 감정은 따로 고르세요.</p></div>';
    return h + preview();
  }

  function pInstruments() {
    var s = S(), th = themeObj();
    var h = head("카드 6·7 · 2회차", "악기", "누가 연주하면 좋을까요? 많이 고르면 흐려져요. <b>드라마 배역</b>처럼 나눠 고르세요.");
    if (th) h += '<div class="note">' + th.name + " 추천: " + th.inst + "</div>";
    h += '<div class="chips" style="margin-bottom:14px">' +
      '<button type="button" class="chip' + (s.instMode === "lead" ? " on" : "") + '" data-action="inst-mode" data-value="lead"' + ro() + ">주연 1개 고르기: <b>" + (s.lead || "?") + "</b></button>" +
      '<button type="button" class="chip' + (s.instMode === "support" ? " on" : "") + '" data-action="inst-mode" data-value="support"' + ro() + ">조연 2개까지: <b>" + (s.support.join(", ") || "?") + "</b></button></div>";
    h += '<div class="card">' + D.instruments.map(function (g) {
      return '<div class="chip-label">' + g.group + '</div><div class="chips">' + g.items.map(function (it) {
        var role = s.lead === it[0] ? "주연" : s.support.indexOf(it[0]) >= 0 ? "조연" : "";
        return '<button type="button" class="chip' + (role ? " on" : "") + '" data-action="inst-pick" data-value="' + it[0] + '" aria-pressed="' + !!role + '"' + ro() + ">" + it[0] + (role ? " · " + role : "") + " <small>" + it[2] + "</small></button>";
      }).join("") + "</div>";
    }).join("") + "</div>";
    h += '<div class="card"><h2>리듬 <span class="sub">심장 박동 같은 악기, 0~1개</span></h2>' + chips("rhythm", D.rhythms.map(function (r) { return r[0]; })) + "</div>";
    h += '<div class="card"><h2>연주하는 방법 <span class="tag-optional">선택</span></h2>' + chips("techniques", D.techniques.map(function (t) { return [t[0], t[2]]; }), { multi: true, max: 2 }) +
      '<p class="hint">혼자 연주하면 가깝고 애틋하게, 여럿이 연주하면 크고 웅장하게 들려요.</p></div>';
    return h + preview();
  }

  var THEME_GENRE = { awakening: "에픽 오케스트라", nostalgia: "피아노 솔로 + 앰비언트", resolve: "영화음악", everyday: "포크", triumph: "오케스트라 + 합창", love: "발라드", main: "영화음악", crisis: "영화음악", comic: "재즈" };
  function pGenre() {
    var th = themeObj();
    var h = head("카드 8 · 2회차", "장르와 목소리", "장르는 음악 전체의 옷이에요. <b>1개</b>를 고르고, 필요하면 하나만 더 섞으세요.");
    if (th) h += '<div class="note">' + th.name + " 추천 장르: " + THEME_GENRE[th.id] + "</div>";
    h += '<div class="card">' + D.genres.map(function (g) {
      return '<div class="chip-label">' + g.group + "</div>" + chips("genres", g.items.map(function (x) { return x[0]; }), { multi: true, max: 2 });
    }).join("") + "</div>";
    h += '<div class="card"><h2>목소리</h2>' + chips("voice", D.voices.map(function (v) { return v[0]; })) +
      '<p class="hint">테마곡은 연주곡이 많아요. 처음엔 ‘없음’이나 ‘허밍’으로 시작해 보세요.</p></div>';
    return h + preview();
  }

  function checklist() {
    var s = S(), th = themeObj(), tp = tempoObj(), fl = flowObj(), t = toneWords();
    var items = [
      ["theme", "테마", th ? th.name : ""], ["w5", "장면", sceneText()], ["emotion", "감정", s.emotion.start && s.emotion.end ? s.emotion.start + " → " + s.emotion.end : ""],
      ["tone", "소리의 색", t.ko.concat(s.metaphor ? [s.metaphor] : []).join(", ")], ["flow", "흐름", fl ? fl.name + (s.ending ? " · " + s.ending : "") : ""],
      ["tempo", "빠르기", tp ? tp.name + (s.tempoChange ? " · " + s.tempoChange : "") : ""],
      ["instruments", "악기", s.lead ? s.lead + (s.support.length ? " / " + s.support.join(", ") : "") + (s.rhythm && s.rhythm !== "없음" ? " / " + s.rhythm : "") : ""],
      ["genre", "장르 · 목소리", s.genres.join(" + ") + (s.voice ? " · " + s.voice : "")]
    ];
    return '<table class="table"><tbody>' + items.map(function (x) {
      return "<tr><td style=\"width:120px\"><b>" + x[1] + "</b></td><td>" + (x[2] ? esc(x[2]) : '<span class="hint">아직 비어 있어요</span>') + '</td><td style="width:90px;text-align:right"><a href="' + link(x[0]) + '">' + (x[2] ? "바꾸기" : "고르기") + "</a></td></tr>";
    }).join("") + "</tbody></table>";
  }
  function polishPrompt() {
    return "아래 내용을 음악 생성 AI(구글 플로우 뮤직)에 넣을 프롬프트로 다듬어 줘.\n영어로 3~4문장, 원래 느낌은 그대로 살려 줘.\n\n" + buildKo();
  }
  function pRecipe() {
    var h = head("카드 9 · 2회차", "한 문장 만들기", "카드 1~8에서 고른 단어가 자동으로 한 문장이 됐어요. 빈 곳은 ‘고르기’를 눌러 채우세요.");
    h += '<div class="card"><h2>고른 것 확인하기</h2>' + checklist() + "</div>";
    h += '<div class="card"><h2>완성된 문장 <span class="sub">플로우 뮤직 오른쪽 Compose → Sound 칸에 넣어요</span></h2><div class="prompt-label">한국어</div>' +
      '<div class="btn-row" style="margin:0 0 10px">' + copyBtn(buildKo(), "한국어 문장 복사", "primary", "복사했어요. 플로우 뮤직 Compose의 Sound 칸에 붙여 넣으세요") + openBtn(D.links.flow, "플로우 뮤직 열기") + "</div>" +
      '<pre class="prompt">' + esc(buildKo()) + "</pre>" +
      '<div class="prompt-label">영어 <span class="hint">플로우 뮤직이 한국어를 잘 못 알아들을 때</span></div>' +
      '<div class="btn-row" style="margin:0 0 10px">' + copyBtn(buildEn(), "영어 문장 복사", "", "복사했어요. 플로우 뮤직 Compose의 Sound 칸에 붙여 넣으세요") + "</div>" +
      '<pre class="prompt">' + esc(buildEn()) + "</pre>" +
      '<div class="btn-row"><a class="btn primary" href="' + link("make") + '">플로우 뮤직에 넣는 방법 보기 →</a></div></div>';
    h += '<div class="card"><h2>제미나이에게 다듬어 달라고 하기 <span class="tag-optional">선택</span></h2><pre class="prompt light">' + esc(polishPrompt()) + "</pre>" +
      '<div class="btn-row">' + copyBtn(polishPrompt(), "다듬기 질문 복사", "") + openBtn(D.links.gemini, "제미나이 열기") + "</div></div>";
    return h;
  }

  function flowMock(hl) {
    function c(n) { return '<span class="fm-num">' + n + "</span>"; }
    return '<div class="fm" aria-hidden="true">' +
      '<div class="fm-left"><div class="fm-logo">Flow Music</div><div class="fm-new">New session +</div><div class="fm-line"></div><div class="fm-line"></div><div class="fm-line short"></div></div>' +
      '<div class="fm-center"><div class="fm-q">What do you want to create?</div><div class="fm-ask' + (hl === "ask" ? " hl" : "") + '">' + (hl === "ask" ? c("!") : "") + "Ask Producer…</div></div>" +
      '<div class="fm-right' + (hl === "compose" ? " on" : "") + '"><div class="fm-title">Compose</div>' +
      '<div class="fm-lab">Lyrics</div><div class="fm-box">' + (hl === "compose" ? c(2) : "") + 'Add lyrics…<span class="fm-switch">Instrumental ●</span></div>' +
      '<div class="fm-lab">Sound</div><div class="fm-box big' + (hl === "compose" ? " hl" : "") + '">' + (hl === "compose" ? c(1) : "") + "Describe the sound…</div>" +
      '<div class="fm-lab">Details ›</div><div class="fm-gen' + (hl === "compose" ? " hl" : "") + '">' + (hl === "compose" ? c(3) : "") + "Generate</div></div></div>";
  }
  function lyricsPrompt() {
    var sc = S().scene, th = themeObj();
    return "아래 장면으로 노래 가사를 써 줘. 쉬운 우리말로, 4줄짜리 후렴 하나만.\n\n" +
      "테마: " + (th ? th.name : "") + "\n장면: " + (sceneText() || "") + "\n그 순간의 한 문장: " + (sc.line || "");
  }
  function pMake() {
    var s = S(), v = s.voice || "";
    var h = head("3회차", "플로우 뮤직으로 만들기", "플로우 뮤직 화면은 영어로 되어 있어요. 오른쪽 <b>Compose</b>에서 만들고, 아래쪽 <b>Ask Producer</b>에서 고쳐요.");
    h += '<div class="card"><h2>플로우 뮤직 화면 미리 보기</h2>' + flowMock("compose") +
      '<p class="hint">① Sound 칸에 내 문장 붙여 넣기 · ② 연주곡이면 Instrumental 켜기 · ③ Generate 누르기</p></div>';
    h += '<div class="card"><h2>1. 플로우 뮤직 열기</h2><p style="margin:0">구글 계정으로 로그인한 뒤, 왼쪽 위 <b>New session</b>을 눌러요. 오른쪽에 <b>Compose</b>가 안 보이면 오른쪽 위 아이콘을 눌러 열어요.</p>' +
      '<div class="btn-row">' + openBtn(D.links.flow, "플로우 뮤직 열기") + "</div></div>";
    h += '<div class="card"><h2>2. Sound 칸에 내 문장 붙여 넣기</h2><p style="margin:0"><b>Describe the sound…</b>라고 쓰인 칸을 누르고 붙여 넣어요(Ctrl+V). 한국어로 먼저 해 보고, 결과가 엉뚱하면 영어로 바꿔요.</p>' +
      '<div class="btn-row">' + copyBtn(buildKo(), "한국어 문장 복사", "primary", "복사했어요. Sound 칸에 붙여 넣으세요") + copyBtn(buildEn(), "영어 문장 복사", "", "복사했어요. Sound 칸에 붙여 넣으세요") + "</div>" +
      (buildKo() === "테마 음악." ? '<div class="warn" style="margin-top:12px">아직 고른 단어가 없어요. <a href="' + link("recipe") + '">카드 9에서 확인하기</a></div>' : "") +
      '<p class="hint">Advanced와 Details는 처음엔 건드리지 않아요.</p></div>';
    var lyr;
    if (v === "노래") lyr = '<p style="margin:0">가사가 필요해요. 제미나이에게 짧은 가사를 부탁해서 <b>Add lyrics…</b> 칸에 붙여 넣어요. <b>Instrumental</b>은 꺼 둬요.</p>' +
      '<div class="btn-row">' + copyBtn(lyricsPrompt(), "가사 부탁 질문 복사", "primary", "복사했어요. 제미나이에 붙여 넣으세요") + openBtn(D.links.gemini, "제미나이 열기") + "</div>";
    else if (v === "허밍" || v === "합창") lyr = '<p style="margin:0">' + v + '은 Sound 문장에 이미 들어 있어요. 가사 칸은 비워 둬요.</p><p class="hint">Instrumental을 켜면 목소리가 빠질 수 있어요. 켠 것과 끈 것을 한 번씩 만들어 비교해 보세요.</p>';
    else lyr = '<p style="margin:0">' + (v ? "연주곡을 골랐어요. " : "목소리를 아직 안 골랐다면 연주곡으로 시작해요. ") + '가사 칸은 비워 두고, <b>Instrumental</b> 스위치를 켜요.</p>';
    h += '<div class="card"><h2>3. 가사와 Instrumental <span class="sub">내 선택: ' + (v || "안 고름") + "</span></h2>" + lyr + "</div>";
    h += '<div class="card"><h2>4. Generate 누르고 고르기</h2><p style="margin:0">오른쪽 아래 <b>Generate</b>를 눌러요. 나온 곡을 끝까지 들어 보고, 완벽한 곡 말고 <b>가장 가까운 곡</b> 하나를 골라요. 이 곡이 첫 번째 버전(v1)이에요.</p></div>';
    h += '<div class="card"><h2>5. 말로 고치기</h2>' + flowMock("ask") + '<p style="margin:12px 0 0">고칠 때는 가운데 아래 <b>Ask Producer…</b> 칸에 고치는 문장을 넣어요.</p><div class="btn-row"><a class="btn primary" href="' + link("edit") + '">카드 10 말로 고치기로 가기</a></div></div>';
    h += '<div class="note">좋아하는 원곡 파일은 올리지 마세요. 분석한 느낌만 말로 전해요.</div>';
    return h;
  }

  function editSentence() {
    var d = S().editDraft;
    if (!d.how) return null;
    var how = null; D.edit.how.forEach(function (x) { if (x.ko === d.how) how = x; });
    var w = find(D.edit.where, d.where), t = find(D.edit.what, d.what);
    var obj = d.what || "";
    var ko = (d.where ? d.where + " " : "") + (obj ? obj + (how.only ? "" : (jong(obj) ? "을 " : "를 ")) : "") + how.ko;
    var en = how.en.replace("{w}", t ? t[1] : "it") + (w ? " " + w[1] : "") + ".";
    return { ko: ko.replace(/\s+/g, " ").trim(), en: cap(en) };
  }
  function pEdit() {
    var s = S(), es = editSentence();
    var h = head("카드 10 · 3회차", "말로 고치기", "바이브 코딩처럼 <b>한 번에 한 가지</b>씩만 바꿔 달라고 하세요.");
    h += '<div class="note"><b>어디에 넣나요?</b> 플로우 뮤직 가운데 아래 <b>Ask Producer…</b> 칸이에요. 고칠 곡이 열려 있는 상태에서 붙여 넣고 보내요. 새 곡이 나오면 들어 보고 아래 기록표에 ○△×를 표시해요.</div>';
    h += '<div class="card"><h2>고치는 문장 만들기 <span class="sub">어디를 + 무엇을 + 어떻게</span></h2>' +
      '<div class="chip-label">어디를</div>' + chips("editDraft.where", D.edit.where.map(function (x) { return x[0]; })) +
      '<div class="chip-label">무엇을</div>' + chips("editDraft.what", D.edit.what.map(function (x) { return x[0]; })) +
      '<div class="chip-label">어떻게</div>' + chips("editDraft.how", D.edit.how.map(function (x) { return x.ko; })) +
      (es ? '<div class="prompt-label">만든 문장</div><pre class="prompt">' + esc(es.ko) + "\n" + esc(es.en) + "</pre>" +
        '<div class="btn-row">' + copyBtn(es.ko, "한국어 복사", "primary", "복사했어요. Ask Producer 칸에 붙여 넣으세요") + copyBtn(es.en, "영어 복사", "", "복사했어요. Ask Producer 칸에 붙여 넣으세요") + '<button type="button" class="btn dark" data-action="add-edit"' + ro() + ">기록에 추가</button></div>"
        : '<p class="hint">‘어떻게’를 고르면 문장이 만들어져요.</p>') + "</div>";
    h += '<div class="card"><h2>수정 기록</h2><p class="hint" style="margin-top:0">○ 좋아졌다 · △ 비슷하다 · × 나빠졌다. 좋아지면 그 버전에서 계속, 나빠지면 이전 버전으로 돌아가요.</p>' +
      '<table class="table stack"><thead><tr><th style="width:60px">버전</th><th>바꾼 것</th><th style="width:170px">결과</th><th style="width:60px"></th></tr></thead><tbody>' +
      "<tr><td><b>v1</b></td><td>첫 생성</td><td>—</td><td></td></tr>" +
      s.edits.map(function (e, i) {
        return "<tr><td><b>v" + (i + 2) + "</b></td><td>" + esc(e.text) + '<div class="hint" style="margin:0">' + esc(e.en || "") + "</div></td>" +
          '<td><div class="marks">' + ["○", "△", "×"].map(function (m) { return chip("edits." + i + ".mark", m, m); }).join("") + "</div></td>" +
          '<td><button type="button" class="chip" data-action="del-edit" data-i="' + i + '" aria-label="v' + (i + 2) + ' 지우기"' + ro() + ">지우기</button></td></tr>";
      }).join("") + "</tbody></table></div>";
    return h;
  }

  function pStructure() {
    var h = head("카드 4 · 참고", "곡의 구조", "부분 이름을 알면 ‘그 부분만’ 골라서 고칠 수 있어요.", "3회차에 봐요");
    h += '<div class="card"><table class="table"><thead><tr><th>부분</th><th>하는 일</th></tr></thead><tbody>' +
      D.structure.map(function (x) { return "<tr><td><b>" + x[0] + '</b> <span class="hint">' + x[1] + "</span></td><td>" + x[2] + "</td></tr>"; }).join("") + "</tbody></table></div>";
    h += '<div class="card"><h2>소리는 네 겹으로 쌓여요</h2><div class="grid2">' +
      [["멜로디", "흥얼거릴 수 있는 가락"], ["화음·반주", "멜로디를 감싸는 소리"], ["베이스", "가장 낮은 바닥 소리"], ["리듬", "박자를 만드는 소리"]].map(function (x) {
        return '<div class="promise"><b>' + x[0] + "</b>" + x[1] + "</div>";
      }).join("") + "</div></div>";
    return h;
  }

  function resultText() {
    var s = S(), th = themeObj(), L = [];
    L.push("[나만의 테마곡] " + (s.name || ""));
    L.push("");
    L.push("■ 나의 인생 노래");
    s.songs.slice(0, nSongs()).forEach(function (x, i) { if (x.title) L.push((i + 1) + ". " + x.title + (x.artist ? " - " + x.artist : "") + (x.story ? " (" + x.story + ")" : "")); });
    if (s.dna) { L.push(""); L.push("■ 나의 취향 DNA"); L.push("나는 " + s.dna + " 음악에서 힘을 얻는 사람이다."); }
    L.push(""); L.push("■ 테마와 장면"); L.push((th ? th.name : "") + " · " + sceneText() + (s.scene.line ? " · \"" + s.scene.line + "\"" : ""));
    L.push(""); L.push("■ 내 테마곡 문장"); L.push(buildKo());
    L.push(""); L.push("■ 영어 문장"); L.push(buildEn());
    if (s.edits.length) { L.push(""); L.push("■ 수정 기록"); s.edits.forEach(function (e, i) { L.push("v" + (i + 2) + " " + e.text + " " + (e.mark || "")); }); }
    return L.join("\n");
  }
  function pResult() {
    var s = S(), th = themeObj();
    var h = head("3회차", "내 결과 저장하기", "지금까지 만든 것을 PDF로 저장하거나, 카카오톡에 붙여 넣어 간직하세요.");
    h += '<div class="btn-row no-print" style="margin:0 0 18px"><button type="button" class="btn primary" data-action="print">PDF로 저장 (인쇄)</button>' + copyBtn(resultText(), "카톡용 글 복사", "") + "</div>";
    h += '<div class="card"><h2>나의 인생 노래</h2><dl class="summary" style="margin:0">' + s.songs.slice(0, nSongs()).map(function (x, i) {
      return x.title ? "<dt>" + (i + 1) + ". " + esc(x.title) + (x.artist ? " - " + esc(x.artist) : "") + "</dt><dd>" + esc([x.when, x.story].filter(Boolean).join(" · ")) + "</dd>" : "";
    }).join("") + "</dl></div>";
    h += '<div class="card"><h2>나의 취향 DNA</h2><p style="margin:0">' + (s.dna ? "나는 " + esc(s.dna) + " 음악에서 힘을 얻는 사람이다." : "—") + "</p></div>";
    h += '<div class="card"><h2>테마와 장면</h2><p style="margin:0"><b>' + (th ? th.name : "—") + "</b> · " + esc(sceneText() || "—") + (s.scene.line ? "<br>“" + esc(s.scene.line) + "”" : "") + "</p></div>";
    h += '<div class="card"><h2>내 테마곡 문장</h2><pre class="prompt">' + esc(buildKo()) + '</pre><div class="prompt-label">영어</div><pre class="prompt">' + esc(buildEn()) + "</pre></div>";
    if (s.edits.length) h += '<div class="card"><h2>수정 기록</h2><table class="table"><tbody>' + s.edits.map(function (e, i) { return "<tr><td style=\"width:60px\"><b>v" + (i + 2) + "</b></td><td>" + esc(e.text) + "</td><td style=\"width:50px\">" + (e.mark || "") + "</td></tr>"; }).join("") + "</tbody></table></div>";
    h += '<div class="btn-row no-print"><button type="button" class="btn" data-action="reset">처음부터 다시 쓰기</button></div>';
    return h;
  }

  /* ---------- 그리기 ---------- */
  var app = document.getElementById("app");
  var nav = document.getElementById("sidenav");
  function currentId() { return (location.hash.replace(/^#\/?/, "") || "").split("?")[0]; }

  var GTITLE = ["시작", "내 취향 찾기", "내 장면 그리기", "음악 만들기"];
  var openGroups = {};
  function splitLabel(label) {
    var m = label.match(/^(W\d|카드 [\d·]+)\s+(.*)$/);
    return m ? { code: m[1], name: m[2] } : { code: "", name: label };
  }
  function isDone(r, st) { return r.done ? r.done(st) : !!(st.visited && st.visited[r.id]); }
  function groupRoutes(g) { return ROUTES.filter(function (r) { return r.g === g; }); }
  function renderNav() {
    var id = currentId(), s = S(), cur = ROUTES[routeIndex(id)], html = "";
    html += '<a class="nav-start' + (id === "" ? " active" : "") + '" href="#/"' + (id === "" ? ' aria-current="page"' : "") + '><span class="nav-badge">시작</span>길잡이 · 진행 순서</a>';
    [1, 2, 3].forEach(function (g) {
      var rs = groupRoutes(g), countable = rs;
      var done = rs.filter(function (r) { return isDone(r, s); }).length;
      var isCur = cur.g === g, open = isCur || openGroups[g];
      html += '<section class="nav-sec' + (isCur ? " cur" : "") + '"><button type="button" class="nav-head" data-action="nav-toggle" data-g="' + g + '" aria-expanded="' + !!open + '">' +
        '<span class="nav-badge">' + g + '회차</span><span class="nav-title">' + GTITLE[g] + '</span><span class="nav-prog">' + done + "/" + countable.length + '</span><span class="nav-caret" aria-hidden="true">' + (open ? "▾" : "▸") + "</span></button>";
      if (open) {
        html += '<ol class="nav-steps">' + rs.map(function (r, j) {
          var sl = splitLabel(r.label), d = isDone(r, s), active = r.id === id;
          return '<li><a href="' + link(r.id) + '" class="' + (active ? "active" : "") + (d ? " done" : "") + '"' + (active ? ' aria-current="page"' : "") + ">" +
            '<span class="step-dot">' + (d ? "✓" : j + 1) + '</span><span class="step-name">' + sl.name + "</span>" + (sl.code ? '<span class="step-code">' + sl.code + "</span>" : "") + "</a></li>";
        }).join("") + "</ol>";
      }
      html += "</section>";
    });
    nav.innerHTML = html;
    var a = nav.querySelector("a.active"); if (a && a.scrollIntoView) a.scrollIntoView({ block: "nearest" });
  }
  function stepper(i) {
    var r = ROUTES[i]; if (!r.g) return "";
    var rs = groupRoutes(r.g), pos = rs.indexOf(r) + 1, s = S();
    return '<div class="stepper"><div class="stepper-top"><b>' + r.g + "회차 · " + GTITLE[r.g] + "</b><span>" + pos + " / " + rs.length + "단계</span></div>" +
      '<div class="stepper-bar">' + rs.map(function (x) {
        var c = x === r ? "cur" : isDone(x, s) ? "done" : "";
        return '<a href="' + link(x.id) + '" class="seg ' + c + '" title="' + splitLabel(x.label).name + '" aria-label="' + splitLabel(x.label).name + '"></a>';
      }).join("") + "</div></div>";
  }
  function render() {
    COPY = {}; copySeq = 0;
    var i = routeIndex(currentId()), r = ROUTES[i];
    if (!sampleMode && r.id && !(mine.visited && mine.visited[r.id])) { mine.visited = mine.visited || {}; mine.visited[r.id] = 1; save(); }
    var banner = sampleMode ? '<div class="sample-banner"><div><b>예시 보는 중</b> · 가상 인물의 예시예요. 따라 쓰지 말고 참고만 해요. 내 내용은 그대로 있어요.' +
      '<div class="sample-pick">' + SAMPLE_INFO.map(function (t, k) { return '<button type="button" class="sp' + (k === sampleIdx ? " on" : "") + '" data-action="pick-sample" data-value="' + k + '" aria-pressed="' + (k === sampleIdx) + '">예시 ' + "①②".charAt(k) + " " + t + "</button>"; }).join("") + "</div></div>" +
      '<button type="button" class="btn" data-action="toggle-sample">내 작성으로 돌아가기</button></div>' : "";
    var prev = ROUTES[i - 1], next = ROUTES[i + 1];
    var pager = '<div class="pager">' + (prev ? '<a class="btn" href="' + link(prev.id) + '"><span class="pg-small">이전</span>← ' + splitLabel(prev.label).name + "</a>" : "<span></span>") +
      (next ? '<a class="btn primary" href="' + link(next.id) + '"><span class="pg-small">다음</span>' + splitLabel(next.label).name + " →</a>" : "<span></span>") + "</div>";
    app.innerHTML = '<div class="page">' + banner + stepper(i) + r.r() + pager + "</div>";
    renderNav();
    document.title = r.label + " · 나만의 테마곡 만들기";
    var sb = document.querySelector(".sample-btn");
    sb.classList.toggle("on", sampleMode); sb.textContent = sampleMode ? "예시 닫기" : "예시 보기";
  }
  var rendering = false;
  function softRender() {
    if (rendering) return;
    rendering = true;
    var y = window.scrollY, ae = document.activeElement, bind = ae && ae.getAttribute && ae.getAttribute("data-bind"), pos = null;
    try { if (bind && ae.selectionStart != null) pos = ae.selectionStart; } catch (e) {}
    try { render(); } finally { rendering = false; }
    window.scrollTo(0, y);
    if (bind) {
      var el = app.querySelector('[data-bind="' + bind + '"]');
      if (el) { el.focus({ preventScroll: true }); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (e) {} }
    }
  }

  /* ---------- 사용자 동작 ---------- */
  var savedTimer;
  function flashSaved() { var e = document.getElementById("saved"); if (!e) return; e.classList.add("show"); clearTimeout(savedTimer); savedTimer = setTimeout(function () { e.classList.remove("show"); }, 1500); }
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }
  function copyText(text, msg) {
    var ok = msg || "복사했어요. 붙여 넣기는 Ctrl+V";
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast(ok); } catch (e) { toast("복사가 안 됐어요. 글자를 직접 선택해 복사하세요"); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast(ok); }, fallback);
    else fallback();
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-chip],[data-action],[data-map]");
    if (!el) return;
    if (el.hasAttribute("data-map") && !el.hasAttribute("data-action") && !el.hasAttribute("data-chip")) {
      if (sampleMode) return;
      var rect = el.getBoundingClientRect();
      var x = Math.min(0.97, Math.max(0.03, (e.clientX - rect.left) / rect.width));
      var y = Math.min(0.95, Math.max(0.05, (e.clientY - rect.top) / rect.height));
      var s = S(); s.map[s.mapSel] = { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
      if (s.mapSel < nSongs() - 1 && !s.map[s.mapSel + 1]) s.mapSel++;
      if (s.mapSel > nSongs() - 1) s.mapSel = 0;
      save(); softRender(); return;
    }
    if (el.hasAttribute("data-chip")) {
      if (sampleMode) return;
      var path = el.getAttribute("data-chip"), val = el.getAttribute("data-value");
      if (el.hasAttribute("data-num")) val = Number(val);
      if (el.hasAttribute("data-multi")) {
        var arr = (get(path) || []).slice(), k = arr.indexOf(val), max = Number(el.getAttribute("data-max") || 0);
        if (k >= 0) arr.splice(k, 1);
        else { if (max && arr.length >= max) { toast(max + "개까지 고를 수 있어요"); return; } arr.push(val); }
        set(path, arr);
      } else {
        set(path, get(path) === val ? (typeof val === "number" ? (path === "detail" || path === "mapSel" ? val : 0) : "") : val);
      }
      save(); flashSaved(); softRender(); return;
    }
    var a = el.getAttribute("data-action"), s2 = S(), v = el.getAttribute("data-value");
    switch (a) {
      case "copy": copyText(COPY[el.getAttribute("data-copy")] || "", el.getAttribute("data-msg")); break;
      case "toggle-menu": nav.classList.toggle("open"); break;
      case "nav-toggle": var gg = el.getAttribute("data-g"); openGroups[gg] = !(openGroups[gg] || ROUTES[routeIndex(currentId())].g === Number(gg)); renderNav(); break;
      case "toggle-sample": sampleMode = !sampleMode; softRender(); toast(sampleMode ? "예시를 보고 있어요" : "내 작성으로 돌아왔어요"); break;
      case "pick-sample": sampleIdx = Number(v); softRender(); break;
      case "font-up": setFont(1); break;
      case "font-down": setFont(-1); break;
      case "print": window.print(); break;
      case "reset":
        if (confirm("지금까지 쓴 내용을 모두 지울까요? 지우면 되돌릴 수 없어요.")) { mine = blank(); sampleMode = false; save(); location.hash = "#/"; render(); toast("처음부터 다시 시작해요"); }
        break;
      default:
        if (sampleMode) return;
        if (a === "emo-mode") s2.emoMode = v;
        else if (a === "emo-pick") {
          var m = s2.emoMode;
          var other = m === "start" ? "end" : "start";
          if (s2.emotion[m] === v) s2.emotion[m] = "";
          else { if (s2.emotion[other] === v) s2.emotion[other] = ""; s2.emotion[m] = v; if (m === "start" && !s2.emotion.end) s2.emoMode = "end"; }
        } else if (a === "inst-mode") s2.instMode = v;
        else if (a === "inst-pick") {
          if (s2.instMode === "lead") {
            s2.lead = s2.lead === v ? "" : v;
            s2.support = s2.support.filter(function (x) { return x !== v; });
            if (s2.lead) s2.instMode = "support";
          } else {
            var i2 = s2.support.indexOf(v);
            if (i2 >= 0) s2.support.splice(i2, 1);
            else { if (s2.support.length >= 2) { toast("조연은 2개까지 고를 수 있어요"); return; } if (s2.lead === v) s2.lead = ""; s2.support.push(v); }
          }
        } else if (a === "add-song") {
          s2.songCount = Math.min(3, nSongs() + 1); toast("한 곡을 더했어요");
        } else if (a === "remove-song") {
          s2.songCount = Math.max(1, nSongs() - 1); if (s2.detail >= s2.songCount) s2.detail = 0; if (s2.mapSel >= s2.songCount) s2.mapSel = 0;
        } else if (a === "fill-common") {
          var c = computeCommon();
          s2.common = { tempo: c.tempo.join(", "), tone: c.tone.join(", "), inst: c.inst.join(", "), flow: c.flow.join(", ") };
        } else if (a === "dna-draft") {
          var cc = computeCommon(), parts = [];
          var fmap = { "차오름": "점점 차오르는", "폭발": "한순간 터지는", "파도": "커졌다 작아지는", "잔잔": "잔잔하게 흐르는" };
          if (cc.inst.length) parts.push(cc.inst.join("과 ") + iga(cc.inst[cc.inst.length - 1]) + " 들리는");
          if (cc.flow.length) parts.push(fmap[cc.flow[0]] || cc.flow[0]);
          if (cc.tone.length) parts.push(cc.tone[cc.tone.length - 1]);
          if (!parts.length) { toast(nSongs() > 1 ? "W2에서 두 곡 이상 고른 것이 있어야 초안을 만들 수 있어요" : "W2에서 고른 것이 있어야 초안을 만들 수 있어요"); return; }
          s2.dna = parts.join(" ");
          toast("초안을 만들었어요. 내 말로 고쳐 보세요");
        } else if (a === "add-edit") {
          var es = editSentence(); if (!es) return;
          s2.edits.push({ text: es.ko, en: es.en, mark: "" });
          s2.editDraft = { where: "", what: "", how: "" };
          toast("v" + (s2.edits.length + 1) + "으로 기록했어요");
        } else if (a === "del-edit") {
          s2.edits.splice(Number(el.getAttribute("data-i")), 1);
        } else return;
        save(); softRender();
    }
  });

  document.addEventListener("input", function (e) {
    var el = e.target, path = el.getAttribute && el.getAttribute("data-bind");
    if (!path || sampleMode) return;
    set(path, el.value);
    save(); flashSaved();
    clearTimeout(navTimer); navTimer = setTimeout(renderNav, 400);
  });
  var navTimer;
  // 미리보기가 있는 칸은 입력을 마치면 다시 그림
  document.addEventListener("change", function (e) {
    if (rendering || sampleMode || !(e.target.getAttribute && e.target.getAttribute("data-bind"))) return;
    if (!app.querySelector(".prompt, .summary")) return; // 미리보기가 없는 화면은 다시 그리지 않음
    setTimeout(softRender, 0);
  });

  function setFont(dir) {
    var cur = Number(localStorage.getItem(FONT_KEY) || 18);
    cur = Math.min(24, Math.max(16, cur + dir * 2));
    try { localStorage.setItem(FONT_KEY, String(cur)); } catch (e) {}
    document.documentElement.style.fontSize = cur + "px";
    toast("글씨 크기 " + cur);
  }
  (function initFont() { var f = Number(localStorage.getItem(FONT_KEY) || 0); if (f) document.documentElement.style.fontSize = f + "px"; })();

  window.addEventListener("hashchange", function () { nav.classList.remove("open"); render(); window.scrollTo(0, 0); app.focus({ preventScroll: true }); });
  render();
})();
