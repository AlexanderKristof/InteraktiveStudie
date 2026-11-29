/* English career guidance (data/palyak.js, js/palya.js): career names, one-line descriptions and fields.
 * The full career descriptions are not yet translated (they are Hungarian-specific in part: school types, training).
 * Applied only when English is selected (js/i18n.js: STUDIE.addTr(lang, 'patch', …)). */
STUDIE.addTr('en', 'patch', 'palyak', function (S) {
  var FIELDS = {
    'Műszaki szakma': 'Technical trade', 'Vendéglátás': 'Hospitality', 'Építőipar': 'Construction', 'Informatika': 'IT', 'Mérnöki pálya': 'Engineering', 'Egészségügy': 'Healthcare',
    'Tudomány': 'Science', 'Oktatás': 'Education', 'Sport': 'Sport', 'Közszolgálat': 'Public service', 'Gazdaság': 'Business and finance', 'Jog': 'Law', 'Média': 'Media',
    'Művészet': 'Arts', 'Nyelvek': 'Languages', 'Közlekedés': 'Transport', 'Agrár': 'Agriculture'
  };
  var P = {
    villanyszerelo: ['Electrician', 'Brings power into homes: runs cables, connects things up, finds faults – safely.'],
    autoszerelo: ['Car mechanic', 'Services, repairs and diagnoses vehicles – with spanners and a diagnostic computer.'],
    'ev-szerelo': ['Electric vehicle technician', 'Safely services the high-voltage systems of electric cars.'],
    'motorsport-szerelo': ['Motorsport mechanic', 'Prepares, sets up and repairs racing cars – to the minute, in the pit lane.'],
    'napelemes-szerelo': ['Solar PV installer', 'Installs solar panels on roofs and connects them to the home’s electrical system.'],
    klimaszerelo: ['Refrigeration, air-conditioning and heat pump technician', 'Installs and repairs air conditioners, refrigerators and heat pumps.'],
    vizgazfutes: ['Plumbing, gas and heating engineer', 'Building services: pipes, boilers, radiators, bathrooms.'],
    asztalos: ['Joiner (carpenter)', 'Makes furniture, doors, windows and kitchens from wood – from design to finishing.'],
    hegeszto: ['Welder', 'Joins metals with strong, flawless welds – from bridges to pipelines.'],
    szakacs: ['Chef (cook)', 'Creates flavours at a fast pace, following strict hygiene rules.'],
    komuves: ['Bricklayer', 'Builds walls and houses – from the foundations to the plaster.'],
    rendszergazda: ['System administrator (IT operations)', 'Makes sure that computers, the network and the servers always work.'],
    programozo: ['Programmer (software developer)', 'Writes apps, websites, games and systems in code.'],
    adatelemzo: ['Data analyst (data scientist)', 'Turns data into answers and forecasts – with statistics and programming.'],
    kiberbiztonsag: ['Cybersecurity specialist', 'Protects systems from attackers – and sometimes “attacks” them, with permission.'],
    villamosmernok: ['Electrical engineer', 'Designs circuits, electronics, power systems and control systems.'],
    gepeszmernok: ['Mechanical engineer', 'Designs machines, vehicles and structures and has them manufactured.'],
    epiteszmernok: ['Architect', 'Designs buildings: beautiful, practical and safe.'],
    orvos: ['Doctor', 'Diagnoses and treats illnesses – knowledge, responsibility, humanity.'],
    apolo: ['Nurse', 'Is there for patients day and night: cares, observes, treats.'],
    gyogyszeresz: ['Pharmacist', 'The expert on medicines: dispenses, advises, develops, checks.'],
    biologus: ['Biologist', 'Studies the living world: from cells and genes to ecosystems.'],
    vegyesz: ['Chemist', 'Analyses substances, makes and develops new compounds.'],
    fizikus: ['Physicist', 'Studies the fundamental laws of the world – and uses that knowledge in technology too.'],
    matematikus: ['Mathematician', 'Looks for patterns, proofs and models – a master of clear thinking.'],
    tanar: ['Teacher', 'Passes on knowledge and helps students grow up – every day is different.'],
    ovodapedagogus: ['Nursery teacher', 'Supports the development of 3–7-year-olds through play, stories and music.'],
    edzo: ['Coach', 'Develops athletes: plans training, motivates, prepares for competition.'],
    sportpszichologus: ['Sport psychologist', 'Helps athletes to be strong in their heads too.'],
    pszichologus: ['Psychologist', 'Understands human thinking and behaviour – and helps when things go wrong.'],
    'szocialis-munkas': ['Social worker', 'Helps people and families in difficult situations get back on their feet.'],
    konyvelo: ['Bookkeeper (accountant)', 'Keeps companies’ finances in order: invoices, tax returns, balance sheets.'],
    konyvvizsgalo: ['Auditor', 'Checks whether a company’s financial statements are reliable and true.'],
    'penzugyi-elemzo': ['Financial analyst', 'Analyses the numbers of companies, investments and markets, and prepares decisions.'],
    kozgazdasz: ['Economist', 'Studies how the economy works – markets, prices, work, decisions.'],
    jogasz: ['Lawyer', 'Attorney, judge, prosecutor or in-house lawyer: an expert on rules and justice.'],
    ujsagiro: ['Journalist', 'Investigates, asks, checks – and explains clearly what happened.'],
    grafikus: ['Graphic designer', 'Designs logos, posters, websites and app interfaces.'],
    zenesz: ['Musician', 'Plays, sings, composes – on stage, in the studio, teaching.'],
    fordito: ['Translator, interpreter', 'Builds bridges between languages and cultures – in writing or live.'],
    pilota: ['Pilot', 'Flies aircraft safely, with passengers or cargo.'],
    rendor: ['Police officer', 'Looks after public safety, helps people in trouble and fights crime.'],
    tuzolto: ['Firefighter', 'Puts out fires and rescues people – in accidents, floods and storms.'],
    mezogazdasz: ['Farmer (agricultural specialist)', 'Grows crops and keeps animals – with more and more technology.'],
    logisztikus: ['Logistics specialist', 'Organises for products to arrive at the right place, on time and cheaply.'],
    vallalkozo: ['Entrepreneur', 'Builds their own company from their own idea – and takes the risk.']
  };
  (S.palyak || []).forEach(function (p) {
    var t = P[p.id];
    if (FIELDS[p.terulet]) p.terulet = FIELDS[p.terulet];
    if (!t) return;
    p.title = t[0]; p.short = t[1]; p._trt = true;
  });
});
