// 나만의 테마곡 만들기 — 어휘와 예시 데이터
// 종이 버전(어휘 카드 0~10, 취향 워크북 W0~W5)과 같은 단어를 씁니다.

window.DATA = {
  links: {
    gemini: "https://gemini.google.com/app",
    flow: "https://flowmusic.app"
  },

  feels: ["벅찬", "따뜻한", "아련한", "신나는", "뭉클한", "평온한", "당당한", "쓸쓸한"],

  themes: [
    { id: "main", name: "메인 테마", en: "main theme", when: "주인공을 소개할 때", emo: "당당한 · 따뜻한", flow: "계단 · 보통 빠르기", inst: "피아노, 현악 합주" },
    { id: "everyday", name: "일상 테마", en: "everyday theme", when: "평범한 하루, 출근길", emo: "평온한 → 설레는", flow: "잔잔하게 · 보통 빠르기", inst: "어쿠스틱 기타, 손뼉" },
    { id: "comic", name: "코믹 테마", en: "comic theme", when: "엉뚱하고 허당스러운 순간", emo: "신나는 · 장난스러운", flow: "짧게 끊어서 · 빠르게", inst: "뜯는 현악, 클라리넷" },
    { id: "love", name: "러브 테마", en: "love theme", when: "마음이 싹트고 깊어질 때", emo: "설레는 → 따뜻한", flow: "파도 · 느리게", inst: "피아노, 첼로" },
    { id: "nostalgia", name: "회상 테마", en: "nostalgic theme", when: "지난날을 떠올릴 때", emo: "아련한 → 뭉클한", flow: "파도 · 느리게", inst: "피아노, 오르골" },
    { id: "crisis", name: "위기 테마", en: "crisis theme", when: "불안이 다가올 때", emo: "긴박한 · 어두운", flow: "계단 · 빠르게", inst: "떨리는 현악, 큰북" },
    { id: "resolve", name: "결의 테마", en: "resolve theme", when: "마음을 다시 다잡을 때", emo: "담담한 → 비장한", flow: "차오름 · 느리게", inst: "첼로, 호른" },
    { id: "awakening", name: "각성 테마", en: "awakening theme", when: "위기를 딛고 판을 뒤집을 때", emo: "간절한 → 벅찬", flow: "멈췄다 다시 · 빨라지게", inst: "피아노, 현악, 팀파니" },
    { id: "triumph", name: "승리 테마", en: "triumph theme", when: "목표를 이루고 마무리할 때", emo: "벅찬 · 당당한", flow: "크게 끝나기 · 빠르게", inst: "트럼펫, 호른, 합창" }
  ],

  // 감정 지도: x 0(어두움)~1(밝음), y 0(강렬함)~1(잔잔함)
  emotions: [
    { q: "어둡고 강렬한", words: [["비장한", "determined", "결전 앞에서"], ["간절한", "yearning", "꼭 이루고 싶을 때"], ["긴박한", "urgent", "쫓기는 순간"], ["장엄한", "majestic", "큰 산 앞에 선 듯"]] },
    { q: "밝고 강렬한", words: [["벅찬", "triumphant", "꿈을 이룬 순간"], ["당당한", "confident", "고개 들고 걸을 때"], ["희망찬", "hopeful", "새 아침"], ["신나는", "joyful", "축제, 출발"]] },
    { q: "어둡고 잔잔한", words: [["아련한", "nostalgic", "옛 사진을 볼 때"], ["쓸쓸한", "lonely", "혼자 남은 저녁"], ["뭉클한", "bittersweet", "고마운 사람 생각"], ["담담한", "restrained", "슬픔을 삼킬 때"]] },
    { q: "밝고 잔잔한", words: [["따뜻한", "warm", "가족이 모인 식탁"], ["평온한", "peaceful", "바람 부는 오후"], ["설레는", "tender", "첫 만남 앞두고"], ["홀가분한", "relieved", "짐을 내려놓은 뒤"]] }
  ],

  tonePairs: [
    { id: "warm", left: ["따뜻한", "warm", "첼로"], right: ["차가운", "cold", "전자음"] },
    { id: "heavy", left: ["묵직한", "heavy", "큰북"], right: ["가벼운", "light", "플루트"] },
    { id: "soft", left: ["부드러운", "soft", "허밍"], right: ["거친", "gritty", "일렉트릭 기타"] },
    { id: "clear", left: ["맑은", "clear", "종소리"], right: ["몽환적인", "dreamy", "신시사이저"] },
    { id: "near", left: ["가까운", "intimate", "악기 하나"], right: ["웅장한", "epic", "오케스트라"] },
    { id: "simple", left: ["소박한", "simple", "악기 1~2개"], right: ["풍성한", "lush", "여러 악기가 겹겹이"] }
  ],

  metaphors: [
    ["햇살 같은", "sunlit"], ["새벽 공기 같은", "crisp and airy"], ["오래된 라디오 같은", "vintage, lo-fi"],
    ["성당 안처럼 울리는", "cathedral-like reverb"], ["비 오는 창가 같은", "soft and hazy"], ["고분 위 달빛 같은", "ancient and moonlit"]
  ],

  flows: [
    { id: "build", name: "차오름", en: "a gradual build-up", scene: "각성 · 결의", path: "M5 52 C70 50 130 35 195 8" },
    { id: "burst", name: "폭발", en: "quiet, then a sudden burst", scene: "역전 · 반격", path: "M5 50 L118 47 L130 10 L195 12" },
    { id: "wave", name: "파도", en: "rising and falling like waves", scene: "회상 · 그리움", path: "M5 45 C25 15 45 15 65 45 C85 15 105 15 125 45 C145 15 165 15 185 45" },
    { id: "steps", name: "계단", en: "instruments added layer by layer", scene: "도전 · 성장", path: "M5 52 H55 V40 H105 V28 H155 V14 H195" },
    { id: "steady", name: "잔잔하게", en: "steady and calm throughout", scene: "일상 · 휴식", path: "M5 34 C50 30 100 38 150 32 S190 34 195 33" },
    { id: "pause", name: "멈췄다 다시", en: "a pause of silence before the final rise", scene: "위기 → 각성", path: "M5 50 C50 46 90 30 115 18 L115 52 M142 52 L142 8 L195 6" }
  ],

  endings: [
    ["크게 끝나기", "a big finish"], ["서서히 사라지기", "fading out"], ["한 음으로 끝나기", "ending on a single note"], ["첫 멜로디로 돌아오기", "returning to the opening melody"]
  ],

  tempos: [
    { id: "vslow", name: "매우 느리게", body: "깊은 숨", bpm: "50~60", en: "very slow", h: 20 },
    { id: "slow", name: "느리게", body: "심장 박동", bpm: "60~80", en: "slow", h: 40 },
    { id: "mid", name: "보통", body: "천천히 걷기", bpm: "90~110", en: "a walking pace", h: 60 },
    { id: "fast", name: "빠르게", body: "빠른 걸음", bpm: "120~135", en: "upbeat", h: 80 },
    { id: "vfast", name: "매우 빠르게", body: "달리기", bpm: "140 이상", en: "fast and driving", h: 100 }
  ],

  tempoChanges: [
    ["점점 빨라지게", "gradually speeds up"], ["점점 느려지게", "gradually slows down"], ["잠깐 느려졌다 다시", "with a slower bridge"], ["끝까지 같은 속도", "keeps a steady tempo"]
  ],

  instruments: [
    { group: "건반", items: [["피아노", "piano", "감성, 고백"], ["오르간", "organ", "장엄, 신성"], ["오르골", "music box", "추억, 순수"]] },
    { group: "현악", items: [["바이올린", "violin", "애절, 긴장"], ["첼로", "cello", "깊이, 따뜻함"], ["콘트라베이스", "double bass", "묵직함"], ["현악 합주", "strings", "감동, 영화"], ["하프", "harp", "꿈, 환상"]] },
    { group: "관악", items: [["플루트", "flute", "맑음, 자연"], ["클라리넷", "clarinet", "부드러운 이야기"], ["오보에", "oboe", "서정"], ["트럼펫", "trumpet", "승리, 자신감"], ["호른", "French horn", "웅장, 모험"], ["색소폰", "saxophone", "도시, 밤"]] },
    { group: "기타", items: [["어쿠스틱 기타", "acoustic guitar", "소박, 여행"], ["클래식 기타", "nylon guitar", "섬세함"], ["일렉트릭 기타", "electric guitar", "에너지"]] },
    { group: "국악기", items: [["가야금", "gayageum", "단아, 그리움"], ["대금", "daegeum", "바람, 깊은 울림"], ["해금", "haegeum", "애절함"]] },
    { group: "목소리", items: [["허밍", "humming", "따뜻함"], ["합창", "choir", "장엄, 큰 감동"], ["휘파람", "whistling", "여유"]] },
    { group: "전자음", items: [["신시사이저", "synth", "미래, 몽환"], ["앰비언트 패드", "ambient pad", "공간감"]] }
  ],

  rhythms: [["없음", ""], ["팀파니", "timpani"], ["큰북", "taiko drums"], ["드럼", "drum kit"], ["손뼉", "handclaps"], ["장구", "janggu"]],

  techniques: [
    ["뜯듯이", "pizzicato", "현을 손가락으로 톡톡"], ["잘게 떨며", "tremolo", "아주 빠르게 떨기"], ["펼쳐서", "arpeggios", "화음을 한 음씩"],
    ["짧게 끊어서", "staccato", "톡, 톡 끊기"], ["부드럽게 이어서", "legato", "끊김 없이"], ["북을 몰아치듯", "drum rolls", "빠르게 연달아"]
  ],

  genres: [
    { group: "영화 · 이야기", items: [["영화음악", "cinematic"], ["오케스트라", "orchestral"], ["에픽", "epic"], ["판타지", "fantasy"]] },
    { group: "잔잔 · 배경", items: [["피아노 솔로", "solo piano"], ["앰비언트", "ambient"], ["뉴에이지", "new age"], ["로파이", "lo-fi"]] },
    { group: "대중음악", items: [["발라드", "ballad"], ["팝", "pop"], ["포크", "folk"], ["록", "rock"]] },
    { group: "리듬 · 개성", items: [["재즈", "jazz"], ["펑크", "funk"], ["일렉트로닉", "electronic"], ["라틴", "latin"]] },
    { group: "우리 소리", items: [["국악 퓨전", "Korean traditional fusion"], ["사물놀이", "samulnori"], ["트로트", "trot"]] }
  ],

  voices: [["없음(연주곡)", "instrumental, no vocals"], ["허밍", "soft humming"], ["합창", "choir"], ["노래", "vocals"]],

  structure: [
    ["인트로", "intro", "분위기를 여는 처음 10~20초"], ["전개", "build-up", "이야기가 시작되고 쌓여요"],
    ["절정", "climax", "가장 크고 기억에 남아요"], ["브릿지", "bridge", "절정 사이에 분위기를 바꿔요"], ["아웃트로", "outro", "곡을 마무리해요"]
  ],

  edit: {
    where: [["처음 30초", "in the first 30 seconds"], ["1분부터", "from 1:00"], ["절정에서", "in the climax"], ["브릿지에서", "in the bridge"], ["마지막에", "at the end"], ["곡 전체", "throughout the song"]],
    what: [["피아노", "the piano"], ["현악", "the strings"], ["드럼", "the drums"], ["북", "the percussion"], ["합창", "the choir"], ["멜로디", "the melody"], ["베이스", "the bass"], ["인트로", "the intro"]],
    how: [
      { ko: "더 크게 해 줘", en: "Make {w} louder" }, { ko: "더 조용하게 해 줘", en: "Make {w} softer" },
      { ko: "더 밝게 해 줘", en: "Make {w} brighter" }, { ko: "더 어둡게 해 줘", en: "Make {w} darker" },
      { ko: "더 웅장하게 해 줘", en: "Make {w} more epic" }, { ko: "더 단순하게 해 줘", en: "Make {w} simpler" },
      { ko: "넣어 줘", en: "Add {w}", obj: true }, { ko: "빼 줘", en: "Remove {w}", obj: true },
      { ko: "만 남겨 줘", en: "Keep only {w}", only: true }, { ko: "더 짧게 해 줘", en: "Make {w} shorter" }
    ]
  }
};

// 가상 인물 '김경주'의 작성 예시 (종이 예시와 같은 내용)
window.SAMPLE = {
  name: "김경주",
  songs: [
    { title: "사랑으로", artist: "해바라기", link: "", when: "1990년쯤, 큰딸 돌잔치", story: "온 가족이 손잡고 다 같이 불렀다", feels: ["따뜻한", "뭉클한"], feelOther: "",
      ear: { tempo: "보통", tone: { warm: "따뜻한", heavy: "가벼운", soft: "부드러운" }, inst: ["기타", "목소리"], flow: "차오름", moment: "끝부분", momentSound: "다 같이 부르는 합창" },
      aiSummary: "기타와 합창이 어우러진 따뜻한 포크", aiMark: "○" },
    { title: "가브리엘의 오보에", artist: "엔니오 모리코네", link: "", when: "젊은 시절 친구와 본 영화 「미션」", story: "극장을 나와 한참 말없이 걸었다", feels: ["아련한", "평온한"], feelOther: "",
      ear: { tempo: "느림", tone: { warm: "따뜻한", heavy: "가벼운", soft: "부드러운" }, inst: ["현악", "관악"], flow: "파도", moment: "중간쯤", momentSound: "오보에가 다시 나올 때" },
      ai: { tempo: "느림, 약 60 BPM", tone: "맑고 부드러움", inst: "오보에, 현악 합주", flow: "잔잔히 시작해 커짐", mood: "경건하고 평화로움" },
      marks: { tempo: "○", tone: "△", inst: "○", flow: "○", mood: "△" },
      fix: { tempo: "", tone: "맑지만 따뜻하고 깊다", inst: "", flow: "", mood: "평화롭지만 벅차다" } },
    { title: "나 가거든", artist: "조수미", link: "", when: "2001년, 드라마 「명성황후」", story: "회사를 그만두고 힘들던 해, 매일 들음", feels: ["벅찬"], feelOther: "비장한",
      ear: { tempo: "느림", tone: { warm: "따뜻한", heavy: "묵직한", soft: "부드러운" }, inst: ["현악", "북", "목소리"], flow: "차오름", moment: "후반부", momentSound: "합창과 북이 터질 때" },
      aiSummary: "웅장한 오케스트라와 소프라노의 비장한 곡", aiMark: "○" }
  ],
  detail: 1,
  map: { 0: { x: 0.72, y: 0.7 }, 1: { x: 0.6, y: 0.78 }, 2: { x: 0.38, y: 0.3 } },
  common: { tempo: "느리게~보통, 서두르지 않는다", tone: "따뜻하고 부드럽다", inst: "현악, 사람 목소리(합창)", flow: "조용히 시작해 점점 차오른다" },
  dna: "조용히 시작해 현악과 합창이 점점 차오르는 따뜻한",
  oneSong: { common: { tempo: "느림, 천천히 숨 쉬듯", tone: "따뜻하고 가볍고 부드럽다", inst: "현악, 오보에(관악)", flow: "파도처럼 커졌다 작아진다" }, dna: "느리게 숨 쉬듯 흐르며 현악이 따뜻하게 감싸는" },
  partner: "잔잔한 포크 발라드를 좋아할 것 같다",
  theme: "awakening",
  scene: { when: "15년 전 겨울, 새벽 4시", where: "첫 출근 버스 창가, 혼자", what: "1년 쉬다가 다시 일을 시작한 첫날", sense: "버스 엔진 소리, 창밖 주황빛 가로등", body: "손은 떨렸지만 고개를 들었다", line: "다시 시작이다" },
  emotion: { start: "간절한", end: "벅찬" },
  tone: { warm: -2, heavy: -1, soft: 0, clear: 0, near: 0, simple: 0 },
  metaphor: "성당 안처럼 울리는",
  flow: "pause",
  ending: "한 음으로 끝나기",
  timeline: { a: "피아노만 조용히", b: "첼로가 살며시", c: "잠깐 멈췄다 현악과 합창이 터짐" },
  tempo: "mid",
  bpm: "104",
  tempoChange: "점점 빨라지게",
  lead: "피아노",
  support: ["첼로", "현악 합주"],
  rhythm: "팀파니",
  techniques: ["펼쳐서"],
  genres: ["오케스트라", "에픽"],
  voice: "합창",
  edits: [
    { text: "처음 30초 피아노만 남겨 줘", en: "Keep only the piano in the first 30 seconds.", mark: "○" },
    { text: "1분부터 합창을 넣어 줘", en: "Add the choir from 1:00.", mark: "△" },
    { text: "절정에서 합창을 더 크게 해 줘", en: "Make the choir louder in the climax.", mark: "○" }
  ]
};

// 두 번째 가상 인물 '박순덕'의 작성 예시 (트로트를 좋아하는 분의 코믹 테마)
window.SAMPLE2 = {
  name: "박순덕",
  songs: [
    { title: "어머나", artist: "장윤정", link: "", when: "2004년쯤, 동네 노래자랑", story: "처음 무대에 서서 불렀는데 인기상을 받았다", feels: ["신나는", "당당한"], feelOther: "",
      ear: { tempo: "빠름", tone: { warm: "따뜻한", heavy: "가벼운", soft: "부드러운" }, inst: ["북", "관악", "목소리"], flow: "계단", moment: "후렴 시작", momentSound: "다 같이 손뼉 치는 부분" },
      aiSummary: "경쾌한 리듬의 밝은 트로트", aiMark: "○" },
    { title: "네박자", artist: "송대관", link: "", when: "친구들과 떠난 관광버스 여행", story: "버스 안에서 다 같이 박자를 맞춰 불렀다", feels: ["신나는", "따뜻한"], feelOther: "",
      ear: { tempo: "보통", tone: { warm: "따뜻한", heavy: "가벼운", soft: "부드러운" }, inst: ["북", "기타", "목소리"], flow: "계단", moment: "중간쯤", momentSound: "박자를 세는 듯한 부분" },
      ai: { tempo: "보통, 걷기 좋은 속도", tone: "따뜻하고 가벼움", inst: "드럼, 전자 건반", flow: "잔잔하게 이어짐", mood: "흥겹고 정겨움" },
      marks: { tempo: "○", tone: "○", inst: "△", flow: "×", mood: "○" },
      fix: { tempo: "", tone: "", inst: "기타 소리도 들린다", flow: "점점 흥이 쌓인다", mood: "" } },
    { title: "빙고", artist: "거북이", link: "", when: "손주가 율동하며 따라 부를 때", story: "손주와 거실에서 같이 춤을 췄다", feels: ["신나는", "홀가분한"], feelOther: "",
      ear: { tempo: "빠름", tone: { warm: "따뜻한", heavy: "가벼운", soft: "거친" }, inst: ["전자음", "북", "목소리"], flow: "폭발", moment: "후렴", momentSound: "모두 같이 외치는 부분" },
      aiSummary: "밝고 신나는 전자음의 댄스곡", aiMark: "○" }
  ],
  detail: 1,
  map: { 0: { x: 0.76, y: 0.3 }, 1: { x: 0.66, y: 0.44 }, 2: { x: 0.86, y: 0.2 } },
  common: { tempo: "빠름, 몸이 들썩인다", tone: "따뜻하고 가볍다", inst: "북(드럼), 사람 목소리", flow: "흥이 점점 쌓인다" },
  dna: "손뼉이 절로 나는 가볍고 경쾌한",
  oneSong: { common: { tempo: "보통, 어깨가 들썩인다", tone: "따뜻하고 가볍다", inst: "북(드럼), 기타, 목소리", flow: "계단처럼 흥이 쌓인다" }, dna: "손뼉이 절로 나는 가볍고 경쾌한" },
  partner: "신나는 댄스곡을 좋아할 것 같다",
  theme: "comic",
  scene: { when: "지난봄, 처음 간 탁구 교실", where: "동네 탁구장, 회원들과 함께", what: "공을 엉뚱한 데로 날려 모두 웃음이 터진 순간", sense: "탁구공 통통 소리, 창으로 들어온 햇살", body: "얼굴이 빨개졌지만 같이 웃었다", line: "틀려도 괜찮아" },
  emotion: { start: "신나는", end: "홀가분한" },
  tone: { warm: -1, heavy: 2, soft: 0, clear: 0, near: 0, simple: 0 },
  metaphor: "햇살 같은",
  flow: "steps",
  ending: "크게 끝나기",
  timeline: { a: "클라리넷 혼자 톡톡", b: "손뼉과 드럼이 하나씩", c: "트럼펫이 빵 터짐" },
  tempo: "fast",
  bpm: "128",
  tempoChange: "잠깐 느려졌다 다시",
  lead: "클라리넷",
  support: ["트럼펫", "휘파람"],
  rhythm: "손뼉",
  techniques: ["짧게 끊어서"],
  genres: ["트로트", "재즈"],
  voice: "없음(연주곡)",
  edits: [
    { text: "처음 30초 클라리넷만 남겨 줘", en: "Keep only the clarinet in the first 30 seconds.", mark: "○" },
    { text: "곡 전체 더 밝게 해 줘", en: "Make it brighter throughout the song.", mark: "△" },
    { text: "마지막에 트럼펫을 더 크게 해 줘", en: "Make the trumpet louder at the end.", mark: "○" }
  ]
};
