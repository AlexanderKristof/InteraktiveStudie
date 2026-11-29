/* English card texts for the explorer tales (data/mesek.js) and the projects/camps (data/projektek.js).
 * The tales themselves and the project tasks are not yet translated (the tale is shown with lang="hu").
 * Applied only when English is selected (js/i18n.js: STUDIE.addTr(lang, 'patch', …)). */
STUDIE.addTr('en', 'patch', 'mesek-projektek', function (S) {
  var M = {
    vizcsepp: ['Drippy the water drop’s big journey', 'Travel with a little water drop from the sea to the clouds, the mountains and back!', 'Nature – the water cycle', 'Water drop sticker'],
    lovagvar: ['A day in the knight’s castle', 'Be the helper of Bence, the little page, in a medieval castle!', 'History – life in a medieval castle', 'Knight’s shield sticker'],
    verkeringes: ['A journey through the body – Piri the red blood cell', 'Go with Piri the red blood cell to the lungs, the heart and the legs of a football player!', 'The body – circulation and breathing', 'Heart sticker'],
    mehecske: ['Where has the little bee gone?', 'Buzzy the little bee did not come home. Look for her with Lili and Grandpa!', 'Nature – bees and pollination', 'Bee sticker'],
    biztonsag: ['Safe at home and on the street', 'Walk Peti and Bodri the dog to school and back – and stay safe on the way!', 'Safety – traffic, strangers, 112', 'Safety champion sticker'],
    feltalalo: ['The little inventor', 'Fanni’s flower would be thirsty during the holidays. Invent a self-watering machine with her!', 'Science – how is an invention born?', 'Inventor sticker']
  };
  (S.MESEK || []).forEach(function (m) {
    var t = M[m.id];
    if (!t) return;
    m.title = t[0]; m.summary = t[1]; m.topic = t[2]; if (m.stickerName) m.stickerName = t[3]; m._trt = true;
  });
  var P = {
    'idojaras-allomas': ['Build a weather station', 'A rain gauge, a windsock, a thermometer log and a cloud diary – a month of your own measurements, with charts.', 'Measure the weather for a month with simple tools you can make at home, and make a forecast from your own data.', 'Science', '8–14 years (younger children with an adult)', '2–3 times a week, 20–40 minutes + 5 minutes of measuring a day'],
    'kis-vallalkozas': ['Start a small business', 'Idea, market research, budget, pricing, advertising – and a trial sale at the end.', 'You take your own product or service idea from the idea through budgeting and pricing all the way to trying it out at a real school or family market.', 'Money and economics', '11–18 years', 'twice a week, 45 minutes'],
    'noveny-kiserlet': ['Grow a plant with an experiment', 'Variables, a control group, daily measuring and a chart – with beans or cress.', 'You carry out a real scientific experiment: you find out how one single thing (e.g. light or the amount of water) affects how plants grow.', 'Science', '7–14 years', '5 minutes of observation a day, one longer session a week'],
    tarsasjatek: ['Make your own board game', 'Theme, rules, board, pieces – and lots and lots of test games until it is really good.', 'You design, make and get others to try out your own board game, one that other people enjoy playing too.', 'Creativity and logic', '7–16 years', '2–3 times a week, 30–60 minutes'],
    ujsag: ['Write and publish a small newspaper', 'News, reports, interviews, photos, layout – and publishing it in print or online.', 'You set up an editorial team (even on your own or with your family) and publish a 4–8-page newspaper about your neighbourhood, your school or your family.', 'Language and media', '10–18 years', 'twice a week, 45 minutes (in a team too)'],
    'jatek-programozas': ['Program a game', 'You start with the Programming through play tasks, then design and build your own game.', 'You learn the basics of programming (instructions, loops, conditions, variables) and make your own simple game that you get others to try.', 'Computing', '9–16 years', '2–3 times a week, 45 minutes, with a computer or tablet'],
    csaladfa: ['Family history research', 'Interviews with grandparents, old photos, documents, a big family tree and a collection of family stories.', 'You draw your family tree going back at least 3–4 generations, interview your older relatives and preserve the family’s stories.', 'History and family', 'from age 10 to adults (best done together with grandparents)', 'once or twice a week, 45–60 minutes'],
    csillagnaplo: ['Astronomy observation diary', 'Moon phases, constellations, planets, the International Space Station – a month of your own sky diary.', 'You watch the sky for a full cycle of the Moon’s phases with the naked eye (and with binoculars, if you have them), and keep a regular observation diary.', 'Astronomy', 'from age 8 to adults (younger children with an adult)', '2–3 evening observations a week, 15–30 minutes (on clear nights)']
  };
  (S.PROJEKTEK || []).forEach(function (p) {
    var t = P[p.id];
    if (!t) return;
    p.title = t[0]; p.summary = t[1]; p.goal = t[2]; p.topic = t[3]; p.ageText = t[4]; p.rhythm = t[5]; p._trt = true;
  });
});
