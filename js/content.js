/*
  EVERY WORD ON THE PAGE LIVES HERE.
  Edit freely. Use \n for a new line.
  "pen" lines are handwritten notes, like notes in a margin.
  After editing, run:  python3 tools/build_single.py
*/
window.STORY = {
  name: "Ushno",

  /* 01 — the dark room, one switch */
  switch: {
    hello: "Dear crush, Ushno,",
    ask: "please press this button.",
  },

  /* 02 — lights on */
  hi: {
    big: "Hi, Ushno.",
    line: "Lights on. Good.",
    pen: "(this whole place was dark as hell.\nlike my future.\none tap from you, and it's all lit up.\nyou do that in real life too.\nwherever you are, it gets brighter.)",
  },

  /* 03 — her name, in the dictionary */
  dictionary: {
    kicker: "Bangla dictionary, page উ",
    word: "উষ্ণ",
    latin: "ushno",
    pos: "adjective",
    senses: [
      "warm.",
      "a person who is kind to everyone and acts like it's nothing.",
    ],
    pen: "whoever named you got it perfectly right.\nfull marks to them.",
    grade: "10/10",
  },

  /* 04 — the movie poster (red sari, sunglasses) */
  poster: {
    title: "USHNO",
    tagline: "Ae entry te Arnob er ei music ta jay na.",
    taglinePen: "(tobu dilam.)",
    reaction: "Kosom, ae chobita dekhar por 2 a 2 a 5 milaye felsilam 😭",
    secret: "ok fine. coolest person I know.\nit's official.",
  },

  /* 05 — if Ammu ever saw this photo */
  ammu: {
    kicker: "Ammu jodi kokhono ei chobi ta dekhe…",
    contact: "Ammu",
    // "me" = my message, "ammu" = hers. They appear one by one.
    chat: [
      ["ammu", "এই পরীর মতো মাইয়া কে?✨"],
      ["me", "Guess koren to?"],
      ["ammu", "গেস-টেস লাগবে না, যৌতুক দিয়ে হইলেও এই মেয়েরে তোর বিয়ে করা লাগবে"],
      ["ammu", "প্রিপারেশন নে Baap"],
    ],
  },

  /* 06 — measuring her hair */
  hair: {
    kicker: "Scientific attempt #1",
    title: "Measuring Ushno's hair.",
    error: "ERROR: tape shesh.\nchul shesh hoy nai.",
    pen: "the tape measure has resigned.\nthe hair remains undefeated.",
  },

  /* 07 — a roll of film */
  roll: {
    label: "ROLL 01 · USHNO · 3 FRAMES",
    notes: ["the wind did its job.", "eyes closed, still winning.", "salwar kameez ae aapni prettiest."],
  },

  /* 08 — serious for twenty seconds (black & white close-up) */
  serious: {
    kicker: "Okay. Serious for twenty seconds.",
    lines: [
      "You're kind to people who will never find out you were kind.",
      "You're soft-hearted, and you don't hide it.",
      "You keep everything simple. Clothes, words, plans. It suits you.",
    ],
    overtime: "(ok, I went over. sorry.)",
  },

  /* 09 — that Instagram reel */
  insta: {
    kicker: "Once, on Instagram:",
    name: "Jannat Ushno",
    handle: "__ushno__",
    // the reel I sent her (its caption, line by line, as it appears on the video)
    reel: "Ek Aurat aakhir kya\nChahti hai ??\nKyu na aaj ye ek\nAurat se hi puch liya\njaye,\nToh bataye kya\nChahti hai aap ?",
    replied: "Replied to you",
    // her replies; "react" is the reaction under a message
    replies: [
      { text: "4/5 ta gari\n3 ta bari\nProchur taka\nDesh bdesh ghurbo\nLoving man\nVodro polapan\nShustho baba ma bhai", react: "❤️" },
      { text: "Sounds gold digger?", react: "😂" },
      { text: "Actually, I was just kidding." },
      { text: "I don't want any of that. I just want Abbu and Ammu to stay well. That's all I want." },
    ],
    placeholder: "Message...",
  },

  /* 10 — the gold digger test */
  verdict: {
    kicker: "Let's check. Scientifically.",
    title: "GOLD DIGGER TEST",
    candidate: "Candidate: Ushno",
    // the last item is the one that survives
    items: ["char-panchta gari", "tinta bari", "prochur taka", "desh-bidesh ghurbo", "loving man", "bhodro polapan", "shustho baba-ma-bhai"],
    stamp: "FAILED",
    after: "Worst gold digger ever.\nBest daughter ever.",
  },

  /* 11 — numerology, explained */
  numbers: {
    kicker: "Numerology, in 10 seconds",
    intro: "Take a birthday. Add up its digits until only one digit is left. Numerology says that digit shows what kind of person you are.",
    her: { who: "Ushno", date: "28 August", digits: "2808", meaning: "the kind one. Cares about everyone, gives more than she takes.", pen: "✓ 100% accurate" },
    me: { who: "Me", date: "14 December", digits: "1412", meaning: "the achiever. Works hard to make things happen.", pen: "(trying my best)" },
  },

  /* 12 — the match */
  match: {
    kicker: "So, 9 and 8.",
    explain: "Some numerology charts say 9 and 8 are a great match. Some say they're not. I went with the ones that agree with me.",
    label: "MATCH",
    percent: 98,
    rest: "The other 2%: pending approval from Abbu & Ammu.",
    fine: "math: real. numerology: questionable.",
  },

  /* 13 — the confession. no jokes here. */
  confession: {
    lines: [
      "You already know you're my crush.",
      "But knowing it and hearing it are different things, so:",
    ],
    big: "I like you,\nUshno.",
    after: "And I don't expect anything from you.",
  },

  /* 14 — the last switch, and the stars */
  finale: {
    lead: "Last switch.",
    song: "তোমার জন্য নীলচে তারা",
    songLatin: "a bluish star, for you.",
    sign: "for Ushno",
    hint: "tap anywhere to add a star",
    again: "from the start",
  },

  /* MUSIC: plays from her first switch press, fades in slowly, loops. */
  music: { src: "audio/song.mp3", volume: 0.85, fadeIn: 6 },
};
