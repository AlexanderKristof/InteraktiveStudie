/* English titles and short descriptions (js/i18n.js: STUDIE.addTr(lang, 'titles', …)).
 * Only names are translated here – subjects, lessons, models and their parts, university courses, learning paths,
 * picture books. The full content of these items stays Hungarian (marked lang="hu", “not yet translated”) until a
 * complete translation is added under data/en/tantargyak/ or data/en/modellek/ (that one then takes precedence). */
STUDIE.addTr('en', 'titles', 'tantargyak-1', { subjects: {
  villanyszereles: ['Electrical installation', 'Voltage, current, cables and protective devices: the basics of building wiring, done safely.', {
    biztonsag: ['The first rule: safety', 'Why electricity is dangerous, and the five safety rules every electrician follows.'],
    alapfogalmak: ['Voltage, current, resistance', 'The three basic quantities and Ohm’s law, with a circuit you can try out.'],
    kapcsolasok: ['Series and parallel circuits', 'Why the appliances in a home are connected in parallel, and what happens in a series connection.'],
    vezetekek: ['Cables, colours, cross-section', 'What each wire colour means, and how to choose a cable of the right size.'],
    vedelmek: ['Circuit breakers and RCDs', 'What protects against fire and what protects against electric shock: the heart of the home’s consumer unit.']
  }],
  autoszereles: ['Car mechanics', 'Engine, lubrication, cooling, drivetrain, brakes and diagnostics: how a car works and how it is repaired.', {
    biztonsag: ['Workshop safety and lifting', 'The typical hazards of a workshop, protective equipment, and how to lift a car safely.'],
    'negyutemu-motor': ['The four-stroke engine', 'What an internal combustion engine is made of, what the four strokes are, and how a diesel differs.'],
    'kenes-hutes': ['Lubrication and cooling', 'Why an engine needs oil, what 5W-30 means, and how the cooling system keeps the engine at about 90 °C.'],
    eroatvitel: ['Drivetrain: clutch, gearbox, gear ratio', 'How the engine’s rotation reaches the wheels, and why a gearbox is needed.'],
    fekrendszer: ['The braking system: hydraulics and ABS', 'How hydraulics multiplies the force of your foot, and why the wheels do not lock with ABS.'],
    diagnosztika: ['Diagnostics: OBD-II and fault codes', 'How a mechanic talks to the car’s computer, and what a P0301 fault code reveals.']
  }],
  'elektromos-auto': ['Electric vehicle technology', 'Battery, BMS, electric motor, inverter and charging: how an electric car works and how to handle high voltage safely.', {
    mukodes: ['How does an electric car work?', 'The main parts of an electric car, and why it is more efficient than a petrol car.'],
    'hv-biztonsag': ['High-voltage safety', 'What makes the HV system dangerous, what the orange cables mean, and how a technician makes it dead.'],
    'akkumulator-bms': ['The battery and the BMS', 'From cell to module, from module to pack: how the HV battery is built and what the battery management system does.'],
    'motor-inverter': ['Electric motor, inverter, regenerative braking', 'How the magnetic field turns the motor, what the inverter switches, and how braking recharges the battery.'],
    toltes: ['Charging: AC, DC, Type 2, CCS', 'The difference between kW and kWh, how long charging takes, and which connector is for what.']
  }],
  tortenelem: ['History', 'From antiquity to the end of communism: turning points of Hungarian and world history, with timelines.'],
  'mat-alap': ['Mathematics (ages 10–14)', 'Integers, divisibility, fractions, percentages, units, geometry and equations – the basics of lower secondary maths, made clear.', {
    'egesz-szamok': ['Natural numbers and integers', 'Place value, rounding, negative numbers on the number line and the sign rules of operations.'],
    oszthatosag: ['Divisibility, primes, GCD and LCM', 'Divisibility rules, prime factorisation, greatest common divisor and least common multiple.'],
    'tortek-alapok': ['Fractions and decimals', 'What a fraction means, how to expand and simplify, and how to calculate with fractions and decimals.'],
    'aranyossag-szazalek': ['Proportion and percentages', 'Direct and inverse proportion, dividing in a given ratio, base, percentage rate and percentage value.'],
    'meres-geometria': ['Units, plane shapes and solids', 'Converting units, perimeter and area, surface area and volume of solids, and Pythagoras’ theorem.'],
    egyenletek: ['Equations and word problems', 'The balance method, solving equations step by step, checking, and how to write an equation from a word problem.']
  }],
  magyar: ['Hungarian language and literature', 'Phonetics, parts of speech, syntax, spelling, literary genres and figures of speech, plus Petőfi and Arany.'],
  termeszet: ['Science (ages 10–12)', 'Materials, living things, plants, animals, the human body and the Earth’s place in the Solar System.', {
    anyagok: ['Materials and states of matter', 'Solid, liquid, gas: how substances change into one another, and how we separate mixtures.'],
    'eloleny-sejt': ['Living things and the cell', 'What makes something alive? The signs of life, and the cell, the building block of every living thing.'],
    novenyek: ['How plants live', 'The parts of a plant and what they do, and the basics of photosynthesis and respiration.'],
    allatok: ['Classifying animals', 'Invertebrates and vertebrates: how we organise the animal kingdom, and how to recognise the groups.'],
    'emberi-test': ['The human body and health', 'How our organ systems work in a nutshell: movement, circulation, breathing, digestion, and what you can do for your health.'],
    'fold-naprendszer': ['The Earth and the Solar System', 'Rotation and orbit, day and night, the seasons, the phases of the Moon and the planets of the Solar System.']
  }],
  foldrajz: ['Geography', 'Maps, the Earth’s interior, the atmosphere and water, the landscapes of Hungary, population and a sustainable economy.', {
    terkep: ['Maps and time zones', 'Scale, the grid of latitude and longitude, time zones: how to read a map.'],
    'fold-szerkezete': ['The structure of the Earth and plate tectonics', 'The Earth’s layers, the movement of tectonic plates, volcanoes and earthquakes, and the great events of Earth’s history.'],
    legkor: ['Atmosphere, weather, climate', 'The composition and layers of the atmosphere, the elements of weather, and the climate zones.'],
    vizburok: ['The hydrosphere: oceans, rivers, lakes', 'The water cycle, the oceans, the work of rivers, the Danube and the Tisza, and Hungary’s lakes.'],
    magyarorszag: ['The geography of Hungary', 'Location, major regions, climate, waters and mineral resources: in the heart of the Carpathian Basin.'],
    'nepesseg-gazdasag': ['Population, cities, economy and sustainability', 'How many of us there are and where we live, how the economy works, and what sustainable development means.']
  }],
  informatika: ['Computer science', 'How a computer works, what a bit is, how an algorithm thinks, and how to stay safe online.', {
    szamitogep: ['How does a computer work?', 'Hardware and software, the main parts of the machine, the von Neumann principles and the instruction cycle.'],
    szamrendszerek: ['Bits, bytes, number systems', 'How all data becomes 0s and 1s: binary and hexadecimal, character encoding, the pixels of an image.'],
    algoritmusok: ['Algorithms: step by step', 'What an algorithm is, the three basic structures (sequence, selection, iteration), flowcharts, pseudocode, searching and sorting.'],
    programozas: ['Programming basics in Python', 'Variables, data types, conditions, loops, lists and functions, with short Python examples.'],
    halozatok: ['Networks and the internet', 'How a web page reaches you: IP address, router, DNS, packet switching, HTTP and HTTPS.'],
    adatbiztonsag: ['Data security and digital citizenship', 'Strong passwords, two-factor authentication, spotting phishing, backups, GDPR and copyright.']
  }],
  napelem: ['Solar PV systems', 'The photovoltaic effect, inverters, design, DC-side protection and safe installation: home solar systems in practice.', {
    mukodes: ['How does a solar panel work?', 'The photovoltaic effect, the cell–module–string structure and what Wp means.'],
    rendszerek: ['System types and the inverter', 'Grid-tied, off-grid and hybrid systems; the inverter, MPPT and battery storage.'],
    tervezes: ['Design: orientation, yield, payback', 'Which way and at what angle the modules should face, how much they produce in Hungary, and when they pay back.'],
    bekotes: ['Electrical connection and protection', 'Why the DC side is dangerous, what the DC isolator and surge protection are for, and why string voltage must be sized for the cold.'],
    szereles: ['Installation and safety at work', 'Working on roofs, fall protection, mounting, lightning and fire protection.'],
    karbantartas: ['Maintenance and troubleshooting', 'Monitoring, cleaning, measurements, and the most common faults, from inverter error messages to hot spots.']
  }],
  hoszivattyu: ['Heat pumps and air conditioning', 'The refrigeration cycle, COP, types of heat pump, refrigerants and professional installation: how air conditioners and heat pumps work.', {
    hutokor: ['The refrigeration cycle: how it moves heat', 'Compressor, condenser, expansion valve, evaporator: the change of state that carries heat.'],
    cop: ['COP, SCOP and efficiency', 'What it means that 1 kWh of electricity becomes 4 kWh of heat, and what a heat pump’s efficiency depends on.'],
    tipusok: ['Types and heating systems', 'Air-to-air, air-to-water, ground-to-water and water-to-water heat pumps; underfloor heating and low-temperature systems.'],
    hutokozegek: ['Refrigerants and the environment', 'R32, R290, GWP, CO₂ equivalent, and why only F-gas certified technicians may work on the refrigerant circuit.'],
    telepites: ['Installation step by step', 'Placing the indoor and outdoor units, pipework, pressure testing, evacuation, condensate and electrical connection.'],
    karbantartas: ['Maintenance and troubleshooting', 'Filter cleaning, disinfection, care of the outdoor unit, defrosting and the most common faults.']
  }],
  vizszereles: ['Plumbing, gas and heating', 'Water meter, pipes, drains, radiators and gas safety: how the “veins” of a house work.', {
    'viz-a-hazban': ['Water in the house', 'Where the water comes from, what the water meter and the main stopcock do, and how much pressure a tap needs.'],
    'csovek-kotesek': ['Pipes and fittings', 'Copper, galvanised steel, plastic and multilayer pipe: what is used where, and how they are joined.'],
    szennyviz: ['Waste water and drains', 'Fall, traps, venting and pipe diameters: why a well-built bathroom does not smell.'],
    futes: ['Central heating', 'Boiler, radiators, underfloor heating, expansion vessel, bleeding and balancing.'],
    'gaz-alapok': ['Gas fitting basics (theory)', 'Who may work on gas, how to recognise a leak, what to do if you smell gas, and why carbon monoxide is deadly.'],
    'munkavedelem-hibakereses': ['Safety at work and troubleshooting', 'Working safely and the most common faults: dripping tap, running toilet cistern, blockage, leak.']
  }],
  penzugy: ['Personal finance', 'Budgeting, banking, interest, loans, saving and payments: the money you will deal with every day.', {
    koltsegvetes: ['Budgeting and managing money', 'Income, spending, saving: how to make a monthly budget, and what the 50/30/20 rule means.'],
    bank: ['Bank account, card, transfers, security', 'How a bank account and a card work, what an instant transfer is, and how to protect yourself from fraudsters.'],
    'kamat-inflacio': ['Interest, compound interest and inflation', 'How money grows with interest, why compound interest is powerful, what APR and AER mean, and what inflation eats away.'],
    hitel: ['Loans and debt', 'Types of loan, repayments, and how to avoid getting into too much debt.'],
    befektetes: ['Saving and investing basics', 'Risk and return, diversification, government bonds, shares and investment funds. Not investment advice!']
  }],
  angol: ['English language (basics, for Hungarian speakers)', 'Greetings and introductions, numbers and time, “to be”, present and past tenses, articles, plurals, questions, negation and useful vocabulary.', {
    koszones: ['Greetings, introductions, numbers, time', 'How to say hello, introduce yourself and ask someone’s name; numbers from 0 to 1000; telling the time, days and months.'],
    'to-be': ['“To be” and personal pronouns', 'I am, you are, he is…: the verb “to be” in the present, its negative and question forms, and personal and possessive pronouns.'],
    'jelen-ido': ['Present Simple and Present Continuous', 'The two present tenses: habits and facts (Present Simple) and actions happening right now (Present Continuous). The -s ending and the -ing form.'],
    'mult-ido': ['Past Simple – the past tense', 'Finished past events: regular verbs ending in -ed, the most common irregular verbs, negatives and questions with “did”.'],
    nevelok: ['Articles, plurals, some/any, much/many', 'Using a/an/the, plural nouns (including irregular ones), countable and uncountable nouns, some/any and much/many.'],
    kerdesek: ['Questions, negation, question words', 'Yes/no and wh- questions, word order, question words (who, what, where…) and negation in every tense.'],
    szokincs: ['Useful vocabulary by topic', 'The most common words and phrases: family, school, food and drink, travel, technology and jobs – with example sentences and matching games.']
  }],
  'fiz-alap': ['Physics (ages 12–14)', 'Motion, force, pressure, energy, heat, electricity and light – lower secondary physics made clear, with everyday examples.', {
    mozgas: ['How objects move', 'Distance, time, speed and average speed: how we describe how fast something moves.'],
    'ero-tomeg': ['Force, mass and density', 'What force is and how we measure it, the difference between mass and weight, gravity and friction.'],
    nyomas: ['Pressure in solids, liquids and gases', 'What pressure depends on, why water pressure increases with depth, what air pressure is, and why a ship floats.'],
    'energia-munka': ['Work, energy, power and simple machines', 'What work means in physics, the forms of energy, how they change into one another, and how simple machines help.'],
    hotan: ['Heat: temperature, thermal expansion, states of matter', 'What a thermometer measures, why objects expand when heated, the changes of state, and how heat travels.'],
    'elektromossag-feny': ['Basics of electricity, magnetism and light', 'The parts of a simple circuit, conductors and insulators, magnets, and the reflection and refraction of light and colours.']
  }],
  'kem-alap': ['Chemistry (ages 12–14)', 'Substances and mixtures, chemical changes, the atom and the periodic table, formulas, acids and alkalis – the basics of chemistry from the kitchen to environmental protection.', {
    anyagok: ['Substances and their properties, mixtures, solutions', 'Pure substances and mixtures, solutions and solubility, and how mixtures can be separated.'],
    'kemiai-valtozasok': ['Physical and chemical changes, combustion', 'How a physical change differs from a chemical one, what burning needs, what oxidation is, and how we put out a fire.'],
    'atom-periodusos': ['The structure of the atom and the periodic table', 'Proton, neutron, electron, atomic number and mass number, electron shells, and how to read the periodic table.'],
    'molekulak-kepletek': ['Molecules, formulas and equations', 'How to read chemical symbols and formulas, the difference between a subscript and a coefficient, and how to balance a simple equation.'],
    'savak-lugok': ['Acids, alkalis, indicators and neutralisation', 'What makes a solution acidic or alkaline, what pH shows, how indicators work, what happens in neutralisation – and how to work safely.'],
    mindennapok: ['Chemistry in everyday life and the environment', 'The composition and purity of water and air, metals and corrosion, plastics, and separate collection and recycling.']
  }],
  allampolgari: ['Civics', 'The state, democracy, constitutional institutions, elections, rights and duties, the European Union and media literacy.'],
  asztalos: ['Joinery and woodworking', 'Wood as a material, boards, hand tools, machines, joints and finishing: the basics of furniture making.', {
    'fa-anyag': ['Wood as a material', 'Structure, growth rings, grain direction, hardwood and softwood, moisture content, warping and defects in timber.'],
    faanyagok: ['Timber and boards', 'Sawn timber, plywood, chipboard, MDF, OSB and furniture board, and calculating the material needed in m² and m³.'],
    keziszerszamok: ['Hand tools and measuring', 'Saws, planes, chisels, the tools of accurate measuring and marking, and how to sharpen.'],
    gepek: ['Machines and safety at work', 'Circular saw, planers, router: how they work, what kickback is, and how guards, push sticks, dust extraction and ear defenders protect you.'],
    kotesek: ['Joints and gluing', 'Mortise and tenon, dovetail, biscuit, dowel and screw joints, and wood glues and the rules of good gluing.'],
    feluletkezeles: ['Finishing and assembly', 'Sanding, staining, varnishing, oiling, and assembling furniture with fittings.']
  }],
  hegesztes: ['Welding and metalworking', 'Metals, machining, welding processes, machine settings, weld defects and welders’ safety.', {
    femek: ['Metals and alloys', 'Steel, cast iron, stainless steel and aluminium; strength, hardness, thermal conductivity and weldability.'],
    megmunkalas: ['Metalworking', 'Drilling, turning, milling, grinding and thread cutting, and the basics of cutting speed.'],
    eljarasok: ['The principle and processes of welding', 'What welding is, and how stick (MMA), MIG/MAG, TIG and gas welding work; what the shielding gas is for.'],
    parameterek: ['The welding machine and its settings', 'Welding current, arc voltage, arc length, polarity and duty cycle: what you set on the machine, and what happens if you get it wrong.'],
    varratok: ['Welds and defects', 'Butt and fillet welds, edge preparation, welding positions, typical weld defects and inspection methods.'],
    munkavedelem: ['Welders’ safety', 'UV radiation and the welding helmet, fumes and extraction, fire safety, handling gas cylinders and electric shock.']
  }],
  rendszeruzem: ['IT systems and network administration', 'Building PCs, operating systems, networks, servers and IT security: the daily life of a system administrator.', {
    hardver: ['Building and troubleshooting a PC', 'The parts of a PC, ESD protection, the order of assembly, POST, BIOS/UEFI and drives.'],
    'operacios-rendszerek': ['Operating systems: Windows and Linux', 'What an operating system does, file systems, users and permissions, basic command-line commands.'],
    halozatok: ['Networks: layers, IP addresses, subnets', 'The OSI and TCP/IP models, IPv4 addresses, subnet masks, CIDR, default gateway, DHCP, DNS and NAT.'],
    'halozati-eszkozok': ['Network devices and cabling', 'Switch, router, access point, UTP cable categories, RJ45 wiring to the T568B standard, Wi-Fi bands.'],
    szerverek: ['Servers and services', 'Virtualisation, file and web servers, backups with the 3-2-1 rule, RAID 0/1/5, cloud services.'],
    biztonsag: ['IT security', 'Firewalls, updates, password policy, multi-factor authentication, VPN, phishing, ransomware, logging.']
  }],
  'tori-alap': ['History (ages 10–14)', 'From cave paintings to the end of communism: pyramids, knights, explorers and the great figures of Hungarian history, with timelines and matching games.'],
  'bio-alap': ['Biology (ages 12–14)', 'Classification, plants and animals, ecosystems and conservation, how the human body works and a healthy lifestyle.', {
    rendszerezes: ['Classifying living things', 'The kingdoms of life, the concept of species, taxonomic ranks and Linnaeus’s binomial nomenclature.'],
    novenyek: ['The structure and functions of plants', 'Root, stem, leaf and flower: how a plant takes up water, how it makes food from light, and how a flower becomes a fruit.'],
    allatok: ['Groups of animals', 'Invertebrates and vertebrates: from jellyfish to birds. What makes an animal a fish, amphibian, reptile, bird or mammal, and how animals adapt.'],
    okologia: ['Ecosystems and conservation', 'Producers, consumers and decomposers; food chains; habitats of forest, meadow and waterside in Hungary; protected species and national parks.'],
    'emberi-test-1': ['The human body I: movement, circulation, breathing, digestion', 'Bones and muscles, the heart and blood circulation, the path of breathing, the stages of digestion, and what you can do for your health.'],
    'emberi-test-2': ['The human body II: nervous system, senses, health', 'The brain and nerves, sight and hearing, the changes of puberty, the dangers of addiction and the basics of first aid.']
  }],
  szakacs: ['Cookery and hospitality', 'Food safety, temperatures, allergens, cooking techniques, kitchen safety and the basics of table service.', {
    higienia: ['Food safety and hygiene', 'The principles of HACCP, critical control points, cross-contamination, correct handwashing and personal hygiene.'],
    homerseklet: ['Temperatures and storage', 'The danger zone, chilling, freezing, thawing, core temperature, FIFO and labelling.'],
    allergenek: ['Allergens', 'The 14 major allergens in the EU, informing guests, labelling rules and avoiding cross-contact.'],
    technologia: ['Cooking techniques and recipe calculations', 'Knife cuts, cooking methods (boiling, steaming, roasting, grilling, poaching), units, ingredient quantities and yield.'],
    munkavedelem: ['Kitchen safety', 'Knives, burns, oil fires, slips, kitchen machines, fire blankets and first aid for burns.'],
    felszolgalas: ['Basics of hospitality and table service', 'Table setting, the order of courses, the steps of serving a guest, communication and the basics of pricing.']
  }],
  epitoipar: ['Construction and bricklaying', 'Building materials, foundations and masonry, concrete and reinforced concrete, insulation and waterproofing, site safety and reading plans.', {
    anyagok: ['Building materials', 'Bricks, masonry blocks, concrete, reinforced concrete, mortar; binders (cement, lime, gypsum) and insulation materials.'],
    falazas: ['Foundations and masonry', 'Strip and raft foundations, frost depth; bonding pattern, mortar joints, plastering; measuring with a spirit level, laser and string line.'],
    beton: ['Concrete and reinforced concrete', 'Mix ratio, water–cement ratio, placing, curing, striking the formwork, and calculating the material needed in m³.'],
    szigeteles: ['Thermal insulation and waterproofing', 'Thermal bridges, U-value, external wall insulation, damp-proofing, condensation and mould.'],
    munkavedelem: ['Safety on the building site', 'Working at height, scaffolding, fall protection, hard hats, dust and silicosis, lifting, and the dangers of trenches and demolition.'],
    tervrajz: ['Reading plans and surveying', 'Floor plan, section, elevation, scale, symbols, levels, and the basics of quantity take-off.']
  }],
  'enek-zene': ['Music', 'Sound, rhythm, notation and solfège, intervals and scales, instruments and the great figures of music history, with a piano you can play.', {
    'hang-alapjai': ['The basics of sound and music', 'What is sound physically? Pitch, loudness, timbre, rhythm and tempo, and the 440 Hz concert A.'],
    kottaolvasas: ['Reading music', 'The staff, treble and bass clefs, note and rest values, time signatures, the Hungarian note names and accidentals.'],
    szolmizacio: ['Solfège and the Kodály method', 'Do-re-mi and hand signs: relative solfège, rhythm names, the pentatonic scale in Hungarian folk music, and what the world learned from Kodály.'],
    'hangkozok-skalak': ['Intervals, scales, chords', 'From unison to octave: the names and sizes of intervals, how major and minor scales are built from whole and half steps, the triad.'],
    hangszerek: ['Instruments and ensembles', 'How do a string, an air column and a drumhead sound? Instrument families, the symphony orchestra, the voices of a choir and Hungarian folk instruments.'],
    zenetortenet: ['Music history from Bach to Bartók', 'Baroque, Classical, Romantic and the 20th century: Bach, Haydn, Mozart, Beethoven, Liszt, Erkel, Bartók and Kodály, with a brief look at popular music.']
  }],
  vizualis: ['Visual arts', 'Colours and colour mixing, composition, perspective, art history from cave paintings to Vasarely, and the world of digital images.', {
    szinek: ['Colours and colour mixing', 'Primary and secondary colours, mixing light and paint, the colour wheel, complementary colours, warm and cool colours.'],
    kompozicio: ['Composition', 'How do we arrange the elements of a picture? Balance, the golden ratio, the rule of thirds, rhythm and emphasis.'],
    perspektiva: ['Perspective and depicting space', 'How does a flat sheet of paper become space? Overlapping, diminishing size, the horizon, one- and two-point perspective, aerial perspective.'],
    'muveszettortenet-1': ['Art history I: from the caves to the Renaissance', 'Cave paintings, Egyptian, Greek and Roman art, Romanesque and Gothic churches, the great masters of the Renaissance: Leonardo and Michelangelo.'],
    'muveszettortenet-2': ['Art history II: from Baroque to modern art', 'Baroque splendour, Impressionist light, the avant-garde revolution and the great Hungarian painters: Munkácsy, Szinyei, Csontváry, Rippl-Rónai and Vasarely.'],
    'digitalis-kep': ['Digital images and design', 'Pixels and resolution, raster and vector graphics, the basics of typography, poster and logo design, and copyright in brief.']
  }],
  sport: ['Sport and science', 'The science of football, Formula 1, basketball, swimming and athletics: physics, physiology, training, nutrition, sport psychology and the history of the Olympics.', {
    'foci-fizika': ['The physics of football', 'Kicking, curving, the Magnus force, air resistance and the split seconds of a penalty – the physics behind football.'],
    forma1: ['Formula 1: technology and physics', 'Downforce, g-forces, brakes, tyres, the hybrid power unit and the driver’s body – how does the world’s fastest racing car work?'],
    kosarlabda: ['The science of basketball', 'The arc and angle of the shot, spin, the “hanging” jump and the mathematics of the three-pointer.'],
    'test-edzes': ['What happens in the body during exercise?', 'ATP, creatine phosphate, glycolysis and oxidation; heart, lungs, VO₂max, lactate, muscle fibre types and thermoregulation.'],
    edzeselmelet: ['Training theory, recovery, sleep', 'Supercompensation, progression, periodisation, warming up, rest and sleep – this is how you really get better.'],
    taplalkozas: ['Nutrition and hydration for athletes', 'Carbohydrate in g/kg, protein, fat, iron and calcium; hydration, sweating and the 2% rule. Supplements and the risk of doping.'],
    rekordok: ['The science of records: swimming, athletics and more', 'Sprint, long jump, high jump, pole vault, marathon and swimming: the physics and technique behind world records.'],
    sportpszichologia: ['Sport psychology: motivation, focus, failure', 'Intrinsic motivation, goal setting, arousal level, routines, visualisation, reaction time, growth mindset – and how to deal with failure.'],
    olimpia: ['The history of the Olympics and Hungarian sport', 'From ancient Olympia to Paris: Coubertin, Alfréd Hajós, Hungarian Olympic successes and legends.']
  }],
  haztartas: ['Independent living and running a home', 'Cooking and food safety, laundry and cleaning, small repairs, first aid, saving energy, learning and mental health: what you will need in your first own flat.', {
    'fozes-alapok': ['Cooking basics and food safety', 'Shopping lists, cheap and filling meals, the logic of basic recipes, chilling, cooking through, cross-contamination and use-by dates.'],
    'mosas-takaritas': ['Laundry, cleaning and cleaning products', 'Care labels, sorting, temperature, stain removal, a cleaning routine and using cleaning products safely: never mix bleach with acid or ammonia!'],
    javitasok: ['Small repairs: what you can do yourself, and what you cannot', 'A blocked drain, hanging a picture while watching out for hidden cables, a tripped circuit breaker, the RCD test button, and the limit: mains electricity and gas are for professionals only.'],
    elsosegely: ['First aid: what everyone should know', 'Calling 112, an unconscious casualty, the recovery position, CPR (30:2, 100–120/min), AED, choking, bleeding, burns, severe allergy.'],
    energiatakarekossag: ['Saving energy and water', 'How to read your electricity bill, how to calculate kWh (`P · t`), how much standby uses, why one degree less heating is worth a lot, and how to save water.'],
    'idobeosztas-tanulas': ['Time management and learning how to learn', 'Proven learning methods (active recall, spaced practice, interleaving), Pomodoro, planning, sleep and memory, and what to do about procrastination.'],
    'mentalis-egeszseg': ['Mental health and asking for help', 'What stress is, how sleep, exercise and screen time affect your mood, when and where to ask for help, and how to help a friend.']
  }],
  'felnott-elet': ['Official matters and the world of work', 'Documents, online administration, doctors and out-of-hours care, job hunting, employment contracts, starting a business, contracts and the driving licence – step by step.'],
  'penz-mindennap': ['Money in everyday life', 'VAT and invoices, personal income tax returns, payslips, student jobs, bank accounts, saving, insurance, renting and bills, consumer rights – with practical examples and 2026 figures.']
} });
STUDIE.addTr('en', 'titles', 'tantargyak-2', { subjects: {
  edzo: ['Coaching', 'Training planning and periodisation, youth development, load monitoring, injury prevention, communication and teaching technique – how a good coach works.', {
    'edzo-szerepe': ['The coach’s role, ethics and safeguarding', 'What a coach’s job and responsibilities are, which ethical principles apply, and how to protect the children in your care from abuse.'],
    periodizacio: ['Training planning and periodisation', 'Macro-, meso- and microcycles, load and rest, supercompensation, progression and tapering before competition.'],
    gyerekedzes: ['Coaching children and young athletes', 'Long-term athlete development (LTAD), biological and chronological age, the risks of early specialisation and the power of play.'],
    terhelesmonitor: ['Load monitoring: RPE, heart rate, ACWR, wellness', 'How to measure the load your athletes get: perceived exertion (RPE, sRPE), heart-rate zones, the acute:chronic ratio and its limits, sleep and wellness questionnaires.'],
    serulesmegelozes: ['Injury prevention, warm-up, concussion, heat', 'Warm-up and injury-prevention programmes (FIFA 11+ type), targeted strengthening, recognising concussion – “if in doubt, sit them out” – and the dangers of heat.'],
    'erosites-allokepesseg': ['Strength, speed, endurance, mobility', 'The principles of developing physical capacities, and how young people can do strength training safely.'],
    'kommunikacio-motivacio': ['Coach communication and motivation', 'How to give effective feedback, how to ask questions, how to build a team, and how to work with parents.'],
    'taplalkozas-regeneracio': ['Nutrition, hydration, sleep and recovery', 'The role of energy, carbohydrate and protein, hydration, sleep and the basics of recovery – and the danger of RED-S. We do not recommend supplements or doping!'],
    'technika-taktika': ['Teaching technique and tactics', 'The stages of motor learning, external focus of attention, varied practice, how much feedback to give, video analysis and developing tactical thinking.']
  }],
  motorsport: ['Motorsport mechanic and race engineer', 'Race weekend, tyres, suspension geometry, springs and damping, aerodynamics, brakes, set-up, telemetry and pit safety: how a race team works behind the scenes.', {
    alapok: ['The race team and the race weekend', 'Who does what in a race team, how a race weekend runs, what paperwork is needed, and what scrutineering checks.'],
    gumik: ['Racing tyres: compound, operating window, pressure, wear', 'Why racing tyres grip, what the operating window is, how to read tyre temperatures and pressures, and why tyres are worn out by the end of the race.'],
    geometria: ['Suspension geometry: camber, toe, caster, Ackermann', 'The angles of the wheels decide how much the tyre grips: camber, toe, caster, Ackermann and scrub radius.'],
    rugozas: ['Springs, damping and corner weights', 'Spring rate and motion ratio, anti-roll bar, dampers, ride height, weight distribution and setting corner weights on scales.'],
    aero: ['Aerodynamics: downforce, drag, balance', 'How a racing car produces downforce, what it costs in drag, what aero balance means, and why the floor is sensitive to ride height.'],
    'fekek-hajtas': ['Brakes and drivetrain: brake bias, heat, differential, gear ratios', 'Why the front wheels need more braking force, how much heat a brake disc absorbs, how the differential is tuned, and how gear ratios are chosen.'],
    setup: ['Set-up engineering: diagnosis, one change at a time, set-up sheet', 'Recognising understeer and oversteer by corner phase, the “change one thing at a time” principle, the set-up sheet, and trying a set-up simulator.'],
    telemetria: ['Data acquisition and telemetry', 'What sensors a racing car has, what a channel and a math channel are, how to compare two laps, and how to connect the data with what the driver says.'],
    'box-biztonsag': ['Pit stops, safety at work and regulations', 'The choreography of a pit stop, fire and fuel safety, the driver’s safety equipment, high voltage in hybrid racing cars, flag signals.']
  }],
  tanari: ['Teaching methods and pedagogy', 'Lesson planning, the science of learning, assessment, differentiation, motivation, classroom management, digital tools, communication and teacher well-being – based on research.', {
    oratervezes: ['Lesson planning: objectives, Bloom’s taxonomy, lesson plan', 'Backward design, measurable learning objectives, the levels of Bloom’s taxonomy, the structure of a 45-minute lesson and realistic timing.'],
    'tanulas-tudomanya': ['The science of learning for teachers', 'Working memory and long-term memory, retrieval practice, spaced and interleaved practice, cognitive load, dual coding – and the most stubborn neuromyths.'],
    ertekeles: ['Assessment: formative, summative, feedback, rubrics', 'The difference between formative and summative assessment, gathering evidence in class, effective feedback, marking rubrics and good multiple-choice questions.'],
    differencialas: ['Differentiation and inclusion', 'How do you teach a class with huge differences? Scaffolding, tiered tasks, students who are behind and gifted students, basic SEN concepts, universal design.'],
    motivacio: ['Motivation and classroom climate', 'The three basic needs of self-determination theory, the hidden cost of rewards, good praise, growth mindset – realistically – and a safe but demanding climate.'],
    osztalyvezetes: ['Classroom management: rules, routines, conflicts', 'The power of prevention, few but well-taught rules, routines, the principle of least intervention, de-escalation and restorative practice.'],
    digitalis: ['Digital tools in teaching', 'Pedagogy first, tools second. How to use this app in class (Test centre, Question builder, class test link, printable worksheets, scheme of work, Learning assistant), how to use AI tools responsibly, and how to protect students’ data.'],
    kommunikacio: ['Communicating with parents and colleagues', 'Partnership with parents, written messages, consultations and parents’ evenings, difficult conversations step by step, working with colleagues and safeguarding referrals.'],
    jollet: ['Teacher well-being and preventing burnout', 'What burnout is and how to recognise it, how to manage your workload wisely (marking, planning, boundaries), what helps recovery, and when to ask for help.']
  }],
  fodrasz: ['Hairdressing and beauty therapy', 'Hair structure, the chemistry of hair colouring, cutting techniques, skin types, allergy tests, hygiene, client care and the salon as a business.', {
    hajszerkezet: ['The structure and growth of hair', 'Cuticle, cortex and medulla; keratin and the bonds that hold hair together; the growth cycle and the pH of hair.'],
    festes: ['The chemistry of hair colouring', 'Melanin, depth and tone; permanent oxidation dyes, developer strengths, bleaching and colour neutralisation.'],
    allergia: ['Allergy tests and skin sensitivity', 'Contact dermatitis, the danger of PPD and black henna, how a skin test is done, and what to do if there is a reaction.'],
    bortipusok: ['The structure of the skin and skin types', 'Epidermis, dermis, subcutis; the acid mantle; normal, dry, oily, combination and sensitive skin; the Fitzpatrick skin types.'],
    vagas: ['Cutting techniques', 'Sections, guide lines, elevation; blunt, graduated and layered cuts, thinning, clipper cutting and the steps of a haircut.'],
    higienia: ['Hygiene and disinfection in the salon', 'Cleaning, disinfection, sterilisation; pathogens in the salon, contact time, handling tools, cuts, head lice.'],
    vendeg: ['Client care and consultation', 'The steps of a good consultation, questioning techniques, managing expectations, handling complaints and data protection of client records.'],
    vallalkozas: ['The salon as a business', 'Employee, chair renter or own salon; pricing, scheduling, stock management, reputation and the required paperwork.']
  }],
  apolas: ['Nursing and healthcare basics', 'Vital signs, hand hygiene and infection prevention, moving patients, medication, wound care, communication, ethics and elderly care.', {
    vitalis: ['Measuring vital signs', 'Pulse, respiratory rate, blood pressure, body temperature, oxygen saturation and level of consciousness: how to measure them, the adult reference values, and when to report.'],
    higienia: ['Hand hygiene and infection prevention', 'The WHO five moments, hand rubbing and handwashing, putting on and taking off personal protective equipment, isolation, sharps and needlestick injuries.'],
    betegmozgatas: ['Moving patients and ergonomics', 'Working in a back-friendly way, aids, involving the patient, positioning, preventing pressure ulcers and falls.'],
    gyogyszereles: ['Basics of medication', 'Who prescribes, who administers; the “five rights” rule, patient identification, routes of administration, storage, common errors and the basics of dose calculation.'],
    sebkezeles: ['Wounds and wound care', 'Types of wound, the stages of wound healing, signs of infection, asepsis, the stages of pressure injuries and first aid for minor wounds.'],
    kommunikacio: ['Communicating with patients and in the team', 'Active listening, questioning techniques, non-verbal cues, pain assessment, communication difficulties and structured handover (SBAR).'],
    etika: ['Ethics, patients’ rights and confidentiality', 'The basic principles of healthcare ethics, patients’ rights under the Hungarian Health Act, informed consent and the protection of health data.'],
    idosgondozas: ['Caring for older people', 'The changes of ageing, fluids and nutrition, dementia and delirium, incontinence and skin care, dignity, signs of abuse and the carer’s own burdens.']
  }],
  logisztika: ['Logistics and warehousing', 'Supply chain, inventory management, warehouse processes, forklift safety, barcodes and RFID, modes of transport and the basics of Incoterms.', {
    'ellatasi-lanc': ['The supply chain', 'Participants and flows, pull and push systems, just-in-time and kanban, the bullwhip effect and reverse logistics.'],
    keszlet: ['Inventory management', 'Why we hold stock, what it costs, ABC analysis, reorder point, safety stock, economic order quantity, FIFO/FEFO and stocktaking.'],
    raktar: ['Warehouse processes', 'Goods receipt, put-away, storage methods, order picking, packing and dispatch; pallets, cross-docking and the warehouse management system.'],
    targonca: ['Forklift safety', 'Licensing, daily checks, stability and the load chart, safe travelling and loading, pedestrians, battery charging.'],
    azonositas: ['Barcodes, QR codes and RFID', 'The structure of EAN-13/GTIN and the check digit, the SSCC pallet code, 2D codes and how RFID works, its advantages and limits.'],
    szallitas: ['Modes of transport', 'Comparing road, rail, water, air and pipeline transport, containers and intermodal transport, load securing, driving hours and transport documents.'],
    incoterms: ['Incoterms basics', 'What Incoterms rules are for, what they do and do not cover; the two groups of the 11 rules, from EXW to DDP, and how to cite them correctly.'],
    biztonsag: ['Warehouse safety and manual handling', 'The hazards of a warehouse, manual lifting, racking safety, traffic routes, ladders, fire safety and storing hazardous substances.']
  }],
  pek: ['Baking and pastry', 'Flour and gluten, the chemistry of baking (Maillard), yeast and sourdough, doughs, creams, sugar boiling, HACCP and allergens.', {
    alapanyagok: ['Flour, gluten and ingredients', 'Wheat and rye flour, flour grades, how gluten forms, and the role of water, salt, sugar, fat and eggs.'],
    'sutes-kemia': ['The chemistry of baking', 'What happens in the oven: oven spring, starch gelatinisation, protein coagulation, the Maillard reaction, caramelisation, acrylamide and staling.'],
    'eleszto-kovasz': ['Yeast and sourdough', 'Yeast fermentation, dough temperature, fresh and dried yeast; the wild yeasts and lactic acid bacteria of sourdough, rye sourdough and looking after a starter.'],
    tesztak: ['Doughs and pastries', 'Yeast dough, puff pastry, shortcrust, sponge, choux and strudel pastry; the three ways of leavening, kneading and the logic of laminating.'],
    kremek: ['Creams and foams', 'Whipped cream, pastry cream, crème anglaise, buttercreams, meringues, ganache, gelatine and tempering chocolate.'],
    cukorfozes: ['The stages of sugar boiling', 'Why the boiling point of syrup rises, the temperatures of the thread, ball and crack stages and their uses, preventing crystallisation and the dangers of hot sugar.'],
    haccp: ['HACCP in the bakery and patisserie', 'The seven principles of HACCP, types of hazard, critical points in bakeries and patisseries, pests, raw flour and eating raw dough, traceability.'],
    allergenek: ['Allergens and special diets', 'The 14 allergens that must be declared in bakery and pastry products, gluten-free, lactose intolerance, cross-contamination and baker’s asthma.']
  }],
  tulelotudas: ['Everyday survival skills', 'Recognising illness and injury, emergencies at home, a dripping tap, drilling and painting, renting and moving in practice, making complaints, scams, after a car accident, clothes care and paperwork.', {
    rosszullet: ['Recognising medical emergencies: heart attack, stroke, seizure, fainting', 'How to recognise a heart attack, a stroke, an epileptic seizure, low blood sugar in a diabetic and an asthma attack, and what you can do until the ambulance arrives.'],
    serulesek: ['Everyday injuries: sprains, fractures, nosebleeds, head injuries, poisoning', 'Treating sprains and fractures, nosebleeds done right, when a head injury is dangerous, ticks and wasp stings, poisoning and the poison helpline, heatstroke and hypothermia, electric shock.'],
    'otthoni-veszhelyzet': ['Emergencies at home: fire, gas, carbon monoxide, burst pipes, power cuts', 'Where the main valves and switches are, and what to do in a kitchen oil fire, a carbon monoxide alarm, a burst pipe, a leak and a longer power cut.'],
    'csap-wc': ['Dripping tap, running toilet, resealing with silicone', 'Most small water problems can be fixed with a few tools in 30 minutes: descaling the aerator, replacing a tap cartridge, adjusting a running cistern, replacing mouldy silicone.'],
    'furas-polc': ['Drilling, wall plugs, putting up shelves, assembling furniture', 'What the wall is made of (brick, concrete, plasterboard, aerated concrete), which wall plug and drill bit to choose, how to put up a level shelf or TV bracket, and how to assemble flat-pack furniture.'],
    festes: ['Painting walls and filling step by step', 'How much paint you need, how to mask, repair holes, when you need primer, how to paint without streaks, and what to do with a mouldy wall.'],
    ruhaapolas: ['Clothes care: sewing, ironing, drying, storage', 'Sewing on a button, simple stitches, a quick hem, the dots on the iron, steaming, drying without shrinking, storage and moth protection, shoe care.'],
    alberlet: ['Renting in practice: searching, viewing, handover', 'How to find a rental without scammers, what to check at a viewing, what to ask, what should be in the contract, how to make a handover inventory, and how to get your deposit back when you move out.'],
    koltozes: ['Moving house: logistics and admin', 'A moving timetable from 4 weeks before to the days after moving in: packing, transport, registering your address, meters, utility providers, post, bank, employer, school, GP.'],
    panasz: ['Making a complaint: shop, webshop, service provider, flight', 'How to write an effective complaint, which deadlines the business must meet, what you can do if a provider (phone, internet, utilities) does not reply, and your rights when a flight is delayed or cancelled.'],
    csalasok: ['Recognising scams and frauds', 'How scammers’ psychological tricks work, and how to recognise a phishing message, a fake bank call, the “grandchild” scam, investment and romance scams, and the marketplace “courier” trick.'],
    atvertek: ['If you have been scammed: what to do in the first hours', 'What to do immediately if you gave away your card details, sent money to a fraudster or your account was hacked: blocking, the bank, changing passwords, reporting to the police, and what the bank will cover.'],
    autobaleset: ['After a car accident: the scene, the accident report, the insurer', 'What to do after a minor bump or an accident: securing the scene, the injured, when to call the police, filling in the European Accident Statement, and making a claim with the insurer.'],
    papirmunka: ['Paperwork and deadlines: what to keep for how long, how not to forget anything', 'A personal filing system on paper and digitally, what is worth keeping for how long (tax, pay, invoices, guarantees), a yearly deadline calendar, and simple time-management methods for everyday tasks.']
  }],
  klima: ['Environment and climate', 'The greenhouse effect, the carbon cycle, measurements, impacts (in Hungary too), energy, solutions, adaptation, biodiversity, the circular economy and what you can do – with numbers, without anxiety.', {
    uveghazhatas: ['The physics of the greenhouse effect', 'Why is the Earth not at −18 °C? Sunlight in, heat radiation out, and the gases that hold the heat back.'],
    szenkorforgas: ['The carbon cycle', 'Where does carbon come from and where does it go? The fast and slow cycles, the ocean, forests, fossil fuels.'],
    bizonyitekok: ['Measurements and evidence', 'Temperature records, the Keeling curve, ice cores and satellites: how do we know it is warming, and that we are causing it?'],
    hatasok: ['The impacts of climate change – worldwide and in Hungary', 'Heatwaves, drought, extreme rainfall, sea level – and what this means in Hungary: agriculture, Lake Balaton, health.'],
    energia: ['Energy production and emissions', 'Where Hungary’s electricity comes from, how much CO₂ a kilowatt-hour involves, and why evenings and winters are hard.'],
    megoldasok: ['Solutions: renewables, efficiency, transport, food', 'Which tool is worth how much? Clean electricity, electrification, efficiency, transport, food and protecting carbon stores.'],
    alkalmazkodas: ['Adaptation: preparing for change', 'What is already unavoidable must be prepared for: heat, water, cities, agriculture.'],
    biodiverzitas: ['Biodiversity: the variety of life', 'Why are species disappearing, what does climate have to do with it, and why do we need nature too?'],
    hulladek: ['Waste and the circular economy', 'Reduce, reuse, recycle – and why the recycling bin is not the first step.'],
    'mit-tehetsz': ['What can you do? Orders of magnitude without anxiety', 'A footprint calculator, the real weight of each step, and why collective action matters too.']
  }],
  mi: ['Artificial intelligence', 'How a machine learns from examples, what goes on in a chatbot’s “head”, why it is sometimes confidently wrong, and how to use it wisely, honestly and safely.', {
    'mi-az-mi': ['What is AI, and what is it not?', 'What we call artificial intelligence, how it differs from a traditional program, and what it can only do in films.'],
    'hogyan-tanul': ['How does a machine learn?', 'Data, labels, guessing, error and correction: this is how a dumb program becomes a skilled recogniser. Teach it yourself!'],
    'neuralis-halok': ['Neural networks made simple', 'Tiny calculating units that, arranged in layers, recognise complex patterns. Build your own network!'],
    'nyelvi-modellek': ['Large language models: how does a machine “talk”?', 'Next-word prediction, tokens, “temperature” – and why a chatbot can confidently say things that are not true.'],
    kepek: ['Image recognition and image generation', 'How a machine “sees”, how noise becomes an image, and where the limits are.'],
    mindennapok: ['AI in everyday life', 'Recommender systems, navigation, translation, spam filters, voice assistants: where AI works quietly, and what it knows about you.'],
    'felelos-hasznalat': ['Responsible use: data, rights, fakes', 'Data protection, copyright, biased machines, spotting deepfakes and the most important habit: checking.'],
    'mi-a-tanulasban': ['AI in learning: help or cheating?', 'What AI is good for when learning and what it is not, what school rules say, and where the line is between help and cheating.'],
    'munka-vilaga': ['AI and the world of work', 'Which tasks machines will take over, which will stay human, what new jobs are coming, and what is worth preparing for.'],
    tortenet: ['A short history of AI', 'From Turing’s question through the perceptron and the “AI winters” to deep learning and language models.']
  }],
  digitalis: ['Digital skills', 'Smartphones, files and the cloud, strong passwords, e-mail, video calls, safe online shopping, Hungarian e-government logins, Word and Excel basics – simply, step by step, for older people too.', {
    okostelefon: ['Smartphone basics: settings, updates, easier use', 'How to set up your phone so it is comfortable and secure: screen lock, larger text, updates, installing apps, emergency calls and accessibility options for older people.'],
    'fajlok-felho': ['Files, folders, the cloud and backups', 'What files and folders are, what an extension means, how to keep things tidy, how the cloud works (Google Drive, iCloud, OneDrive), and how to back up so family photos are never lost.'],
    jelszavak: ['Passwords and two-step verification', 'What makes a good password, how to remember many (passphrases, password managers), what two-step verification and passkeys are, and what to do if your account is hacked.'],
    email: ['E-mail: recipient, CC, attachment, polite messages', 'How to write and send an e-mail: To, CC and BCC, a clear subject, attaching files, a polite formal letter, replying and forwarding, and what to do with unwanted mail (spam).'],
    videohivas: ['Video calls with family and officials', 'How to start and answer a video call (WhatsApp, Messenger, FaceTime, Teams, Google Meet, Zoom), what to watch out for with the camera, microphone and light, and how to join a meeting from an invitation link.'],
    'online-vasarlas': ['Online shopping and banking security', 'How to recognise a trustworthy webshop, how to pay safely by card, what approving a purchase in your banking app means, and how to spot phishing e-mails and texts – with 14 practice situations.'],
    'ugyfelkapu-dap': ['Hungarian e-government login (Ügyfélkapu+ and DÁP) in practice', 'Step by step: how to log in to Hungarian government sites with Ügyfélkapu+ or the DÁP mobile app, how to get help, and how to avoid fraudsters posing as officials (as of 2026).'],
    szovegszerkesztes: ['Word processing: styles, table of contents, tables, PDF', 'How to write a well-organised document in Word or another word processor: formatting, heading styles, an automatic table of contents, tables, images, page numbers, spell check and saving as PDF.'],
    'tablazat-alapok': ['Spreadsheets 1: cells, formulas, SUM and AVERAGE', 'What cells, rows and columns are, how to write a formula, how SUM, AVERAGE, MAX, MIN and COUNT work, and what “fill down” means – in a working practice spreadsheet with 6 checked tasks.'],
    'tablazat-halado': ['Spreadsheets 2: IF, the $ sign, filters, charts', 'Decisions with IF, absolute references ($), COUNTIF and ROUND, sorting and filtering, making a chart and common error messages – with 6 advanced, checked tasks.']
  }],
  pszichologia: ['Psychology and mental health', 'Learning and memory, attention and phones, stress, sleep, emotions, procrastination, self-esteem, relationships and boundaries, thinking traps – and when and where to ask for help.', {
    'tanulas-emlekezet': ['How do learning and memory work?', 'Working memory and long-term memory, forgetting, recall, spaced repetition – and why you learn while you sleep too.'],
    'figyelem-telefon': ['Attention, phones and social media', 'How attention works, what “multitasking” costs, what we know (and do not know) about the effects of social media – and how you can shape your own habits.'],
    stressz: ['Stress: what happens in the body, and what can you do about it?', 'The “fight or flight” response, adrenaline and cortisol, when stress helps and when it harms – and three proven methods: breathing, exercise, problem solving.'],
    alvas: ['Sleep: why it is not a luxury', 'How much sleep you need, why your body clock shifts in adolescence, what happens during sleep – and what helps you fall asleep.'],
    erzelmek: ['Emotions: recognising and regulating them', 'What emotions are for, how to name them precisely, why suppression does not work – and which regulation strategies research supports.'],
    'motivacio-halogatas': ['Motivation and procrastination', 'Why we procrastinate (hint: it is not laziness), what feeds intrinsic motivation, and how to break a daunting task into small 10-minute steps.'],
    'onertekeles-testkep': ['Self-esteem, comparison, body image', 'Why we compare ourselves with others, what filters and curated images do, how body image develops – and what helps towards more stable self-esteem.'],
    'kapcsolatok-hatarok': ['Relationships, conflicts, boundaries – recognising abuse and harassment', 'What makes a relationship good, how to argue without ruining everything, how to set boundaries – and how to recognise abuse, harassment and online blackmail.'],
    'gondolkodasi-csapdak': ['Thinking traps and manipulation', 'Thinking distortions that spoil your mood (“catastrophising”, “mind reading”), cognitive biases that influence our decisions – and the typical tricks of manipulation.'],
    segitsegkeres: ['When and where to ask for help?', 'How to tell it is no longer “just a bad week”, who you can turn to (free of charge too), the difference between a psychologist and a psychiatrist – and how to help a friend.']
  }],
  karrier: ['Career and soft skills', 'Communication and active listening, presentations, negotiation, conflict management, teamwork and leadership, time management, feedback, networking, salary negotiation and career planning – with an interview simulator and role-plays.', {
    kommunikacio: ['Communication and active listening', 'How to listen so the other person really feels understood – and how to say what you mean clearly, in writing too.'],
    prezentacio: ['Presentations and public speaking', 'Structure, slides, practising with a stopwatch and handling stage fright – with a presentation timer.'],
    targyalas: ['Negotiation: interests, positions, BATNA', 'The difference between what someone asks for and what they really need – and why the person with a good alternative is stronger.'],
    konfliktus: ['Conflict management at work', 'Five conflict-handling styles, the steps of a difficult conversation, and when to escalate a dispute.'],
    'csapat-vezetes': ['Teamwork and the basics of leadership', 'How a team develops, what makes it work well (psychological safety), and what a good leader does – even without the title of “boss”.'],
    idogazdalkodas: ['Time management and priorities', 'The Eisenhower matrix (urgent or important?), time blocks, Pomodoro and the traps of procrastination – with draggable tasks.'],
    visszajelzes: ['Giving and receiving feedback', 'How to give constructive feedback (the SBI model), how to take criticism without getting defensive, and how to ask for feedback.'],
    networking: ['Networking and LinkedIn', 'Why friends of friends help in job hunting, how to make contact without being pushy, and what makes a good professional profile.'],
    bertargyalas: ['Pay rises and salary negotiation', 'How to prepare, when and how to ask, what to say to “How much would you like to earn?” – and what else you can negotiate besides pay.'],
    karriertervezes: ['Career planning, retraining and interview practice', 'How to plan ahead while staying flexible, how to change careers, and practising job interviews with the simulator.']
  }],
  kritikus: ['Critical thinking', 'Evaluating sources, fake news and fact-checking, logical fallacies, statistical traps, advertising tricks, the scientific method, conspiracy theories, our own biases, good questions and the culture of debate.', {
    forraskritika: ['Evaluating sources: who, when, why, how do they know?', 'Four questions to quickly assess any piece of information – and the reliability “ladder” of sources, from gossip to a scientific review.'],
    'alhirek-tenyellenorzes': ['Spotting fake news and the steps of fact-checking', 'Stop – investigate the source – find better coverage – trace back to the original. Lateral reading, reverse image search and a 16-example fake-news detector.'],
    'ervelesi-hibak': ['Logical fallacies', 'Straw man, ad hominem, slippery slope, false dilemma, circular reasoning, appeal to authority, post hoc and friends – recognise them in 22 examples.'],
    'statisztikai-csapdak': ['Statistical traps', 'Correlation or causation? Mean or median? Truncated axes, small samples, selection bias, relative and absolute risk – and a chart you can fix.'],
    reklamtrukkok: ['Advertising tricks', 'Bait prices, struck-through prices, the word “up to”, small print, false urgency, social proof, unlabelled influencer ads – and what the rules say.'],
    'tudomanyos-modszer': ['The scientific method and levels of evidence', 'Hypothesis, experiment, control group, placebo, blinding – why a meta-analysis is worth more than an anecdote, and why no single study decides.'],
    'osszeeskuves-elmeletek': ['Conspiracy theories', 'What makes an explanation a conspiracy theory, why it is attractive, how it differs from justified suspicion – and how to talk respectfully with someone who believes one.'],
    'sajat-torzitasaink': ['Our own biases', 'Confirmation bias, motivated reasoning, the bias blind spot, the Dunning–Kruger effect (with nuance), hindsight bias, overconfidence – and what we can do about them.'],
    'jo-kerdesek': ['Asking good questions', 'Clarifying questions, questions about evidence, alternatives and consequences; leading and trick questions – and how to question an AI chatbot.'],
    vitakultura: ['The culture of debate', 'Fact, opinion, argument; the purpose of a debate; how to build an argument, how to rebut fairly, and when to stop an online argument.']
  }],
  szuloknek: ['For parents', 'Evidence-based parenting: developmental stages, sleep, screen time, learning at home, emotions and boundaries, adolescence, online safety, exercise and eating, nursery to school, and where you can turn for help.', {
    'fejlodesi-szakaszok': ['Developmental stages from 0 to 18', 'What children can usually do at each age, how wide the “normal” range is, and what developmental milestones mean.'],
    'alvas-korosztaly': ['Sleep by age group', 'How much sleep babies, preschoolers, schoolchildren and teenagers need; safe infant sleep; bedtime routines; the teenage body clock.'],
    kepernyoido: ['Screen time – with nuance', 'What the WHO and the American Academy of Pediatrics (AAP) recommend, what we know for sure about the effects, and how to make a family media plan.'],
    'tanulas-otthon': ['Supporting learning at home', 'Homework, praise, motivation, reading aloud and effective learning methods – what research says about parental help.'],
    'erzelmi-neveles': ['Emotional upbringing and boundaries', 'Warmth and consistency together: parenting styles, naming emotions, handling tantrums, rules and consequences, physical punishment.'],
    kamaszkor: ['Adolescence: a changing brain, a changing relationship', 'Puberty, the development of the teenage brain, peers, risk-taking, communication and the warning signs of mental health problems.'],
    'online-biztonsag': ['Children’s online safety', 'Age limits, privacy, grooming, sextortion, cyberbullying – prevention, settings, and what to do if something goes wrong.'],
    'mozgas-taplalkozas': ['Exercise and nutrition', 'The WHO’s physical activity guidelines by age, balanced eating, sugar, picky eating, and why tension around body weight does not help.'],
    'ovoda-iskola': ['From nursery to school and choosing a school', 'Compulsory nursery, starting school and deferral, enrolment, types of school, 6- and 8-year grammar schools, secondary school admission – the Hungarian system.'],
    segitseg: ['Where can we turn for help?', 'Health visitor, paediatrician, educational support services, school psychologist, family and child welfare services, helplines – who helps with what.']
  }],
  csillagaszat: ['Astronomy and space', 'The Solar System, the life of stars, the expanding universe, observing the sky, rockets, space probes, exoplanets and the Hungarian astronauts.', {
    naprendszer: ['The Solar System', 'The Sun, the eight planets, dwarf planets, asteroids and comets – and why a true-to-scale Solar System does not fit on a screen.'],
    'nap-csillagok': ['The Sun and the life of stars', 'How the Sun produces energy, what a star’s colour and lifetime depend on, and what stars become at the end: a white dwarf, a neutron star or a black hole.'],
    galaxisok: ['Galaxies and the expanding universe', 'The Milky Way, other galaxies, redshift, the Hubble–Lemaître law and the Big Bang: how do we know the universe is about 13.8 billion years old?'],
    hold: ['The Moon: phases and eclipses', 'Why the Moon changes shape, why we always see the same side of it, and when solar and lunar eclipses can happen.'],
    egbolt: ['Observing the sky', 'Constellations and finding your way around the sky, how to find the planets, which telescope is good for beginners, and why Hungary’s dark-sky parks matter.'],
    'gravitacio-palyak': ['Gravity and orbits', 'Newton’s cannonball, circular and elliptical orbits, Kepler’s three laws, the first and second cosmic velocities – and why astronauts float.'],
    raketak: ['Rockets and spaceflight', 'How a rocket works, why it has several stages, what propellant is, and how a returning first stage lands vertically.'],
    'szondak-tavcsovek': ['Space probes and space telescopes', 'Voyager, New Horizons, Mars rovers, Hubble and James Webb: how probes reach the planets, and why we put telescopes in space.'],
    exobolygok: ['Exoplanets and the search for life', 'Planets of other stars: how they are found, what the habitable zone is, and where scientists look for signs of life beyond Earth.'],
    'magyarok-urben': ['Hungarians in space research', 'From Bertalan Farkas’s 1980 flight to Tibor Kapu’s 2025 mission (the HUNOR programme), from the Moon radar to the Pille dosimeter and Hungarian satellites.']
  }]
} });
STUDIE.addTr('en', 'titles', 'modellek-1', { models: {
  alaplap: ['Motherboard', 'The “backbone” of the computer: the processor, memory, storage and every expansion card meet on this board.',
    { pcb: 'Printed circuit board (PCB)', socket: 'CPU socket', vrm: 'Power delivery (VRM)', ram: 'RAM slots', atx24: '24-pin power connector', pcie: 'PCIe expansion slots', m2: 'M.2 SSD', chipset: 'Chipset', cmos: 'CMOS battery', bios: 'BIOS/UEFI chip', sata: 'SATA connectors', io: 'Rear I/O ports' }],
  tranzisztor: ['Transistor (MOSFET)', 'An electrically controlled switch – a processor contains billions of them. This is where 0 and 1 come from.',
    { gate: 'Gate', oxide: 'Gate insulator (gate oxide)', channel: 'Channel', source: 'Source', drain: 'Drain', substrate: 'Silicon substrate (p-type)', sti: 'Shallow trench isolation (STI)', metal: 'Contacts and copper interconnects' }],
  'elektromos-auto': ['Electric car', 'A big battery instead of a fuel tank, an electric motor instead of an engine: it has hardly any moving parts.',
    { body: 'Body', battery: 'High-voltage battery', bms: 'Battery management system (BMS)', motor: 'Electric motor', gear: 'Reduction gear and drive shafts', inverter: 'Inverter (power electronics)', obc: 'On-board charger (OBC)', dcdc: 'DC-DC converter and 12 V battery', port: 'Charging port', cool: 'Cooling circuit and heat pump', hv: 'High-voltage cables', wheels: 'Wheels and suspension' }],
  akkucella: ['Lithium-ion battery cell', 'An electric car battery has thousands of these cells: thin layers with lithium ions travelling between them.',
    { lid: 'Pouch (top foil)', cu: 'Copper foil (− current collector)', anode: 'Anode (graphite)', sep: 'Separator', elec: 'Electrolyte', cathode: 'Cathode (NMC or LFP)', al: 'Aluminium foil (+ current collector)', tabs: 'Terminal tabs (+ and −)', bottom: 'Pouch (bottom, deep-drawn part)' }],
  elosztoszekreny: ['Home consumer unit', 'This is where the home’s power supply arrives, and every circuit leaves from here, fitted with protective devices.',
    { fedel: 'Cover plate', fokapcsolo: 'Main switch', spd: 'Surge protective device', fi: 'RCD (residual current device, 30 mA)', mcb: 'Circuit breakers and busbar', din: 'DIN rails', nsin: 'Neutral bar (blue)', pesin: 'Earth bar (green-yellow)', fazis: 'Line conductors (brown, black)', nulla: 'Neutral conductors (blue)', vedo: 'Protective conductors (green-yellow)', doboz: 'Enclosure' }],
  napelempanel: ['Solar panel', 'A rooftop solar panel consists of 54–72 thin silicon wafers and a few carefully laminated layers – and it produces electricity for 25–30 years.',
    { keret: 'Aluminium frame', uveg: 'Tempered solar glass', eva1: 'EVA film (top)', cellak: 'Solar cells (monocrystalline Si)', szalag: 'Cell interconnect ribbons (busbars)', eva2: 'EVA film (bottom)', hatlap: 'Backsheet', doboz: 'Junction box with bypass diodes', mc4: 'MC4 connectors and solar cable' }],
  okostelefon: ['Smartphone', 'A computer, camera, radio and satnav you carry in your pocket: more than 60 different chemical elements in about 200 grams.',
    { uveg: 'Cover glass', kijelzo: 'Touch layer + OLED display', keret: 'Frame (metal housing)', alaplap: 'Logic board with the SoC', memoria: 'Memory (RAM and flash)', akku: 'Battery', kamera: 'Camera module', antenna: 'Antennas and modem', hangszoro: 'Speaker and microphone', motor: 'Vibration motor', hatlap: 'Back cover', usbc: 'Charging port (USB-C)' }],
  hoszivattyu: ['Heat pump (air-to-water)', 'It “pumps” heat from the cold outside air into the house: one kilowatt-hour of electricity becomes three to four kilowatt-hours of heat.',
    { haz: 'Outdoor unit casing', ventilator: 'Fan', elparologtato: 'Evaporator (finned heat exchanger)', kompresszor: 'Compressor (inverter-driven)', valtoszelep: 'Four-way reversing valve', kondenzator: 'Condenser (plate heat exchanger)', expanzios: 'Electronic expansion valve', vezetekek: 'Refrigerant lines', szivattyu: 'Circulation pump', vezerles: 'Controls and inverter electronics', viz: 'Heating flow and return water' }],
  dns: ['DNA', 'A two-metre “cookbook” written with four letters in every one of your cells: it describes how you are built.',
    { gerinc: 'Sugar-phosphate backbone', dezoxiriboz: 'Deoxyribose (sugar)', foszfat: 'Phosphate group', bazisok: 'Nitrogenous bases (A, T, G, C)', hkotes: 'Hydrogen bonds (A=T, G≡C)', arkok: 'Major and minor grooves', nukleotid: 'Nucleotide (one “letter”)', gen: 'Gene (a highlighted section)', kromoszoma: 'Chromosome and histones', atomok: 'Atoms (C, H, O, N, P)', meret: 'Dimensions: pitch and diameter' }],
  szelturbina: ['Wind turbine', 'The blades turn the wind’s kinetic energy into rotation, and the generator turns that into electrical energy: a modern onshore turbine is rated at 4–6 MW, an offshore one at around 15 MW.',
    { lapatok: 'Rotor blades', agy: 'Rotor hub and pitch system', fotengely: 'Main shaft and main bearing', hajtomu: 'Gearbox (speed increaser)', fek: 'Mechanical disc brake', generator: 'Generator', gondola: 'Nacelle and yaw system', szelmero: 'Anemometer and wind vane', villam: 'Lightning protection', torony: 'Tower', alapozas: 'Foundation', atalakito: 'Converter and transformer' }],
  szem: ['The human eye', 'A fluid-filled ball about 2.4 cm across: at the front, two-lens optics project an image, and at the back about 125 million light-sensitive cells turn it into nerve signals.',
    { szaruhartya: 'Cornea', csarnokviz: 'Aqueous humour', szivarvany: 'Iris and pupil', lencse: 'Lens', sugartest: 'Ciliary body and zonular fibres', uvegtest: 'Vitreous body', retina: 'Retina: cones and rods', sargafolt: 'Macula (fovea)', latoideg: 'Optic nerve and blind spot', erhartya: 'Choroid', inhartya: 'Sclera', szemizmok: 'Eye muscles' }],
  hajtomu: ['Jet engine (turbofan)', 'An aircraft engine accelerates about a tonne of air backwards every second, and the “recoil” pushes the plane forwards.',
    { gondola: 'Nacelle and inlet', ventilator: 'Fan and spinner', 'kisnyomasu-kompresszor': 'Low-pressure compressor (booster)', 'nagynyomasu-kompresszor': 'High-pressure compressor', egoter: 'Combustion chamber', 'nagynyomasu-turbina': 'High-pressure turbine', 'kisnyomasu-turbina': 'Low-pressure turbine', tengelyek: 'Shafts (twin spool)', fuvoka: 'Exhaust nozzle (cold and hot streams)', fadec: 'Accessories and FADEC', tolerofordito: 'Thrust reverser' }],
  fold: ['The structure of the Earth', 'A layered ball with a radius of 6371 km: a thin rocky crust, a slowly flowing hot mantle, a liquid and a solid iron core, surrounded by water, air and a magnetic shield.',
    { kereg: 'Crust (oceanic and continental)', litoszfera: 'Lithosphere and asthenosphere', 'felso-kopeny': 'Upper mantle', 'also-kopeny': 'Lower mantle', 'kulso-mag': 'Outer core (liquid)', 'belso-mag': 'Inner core (solid)', moho: 'Mohorovičić discontinuity (Moho)', gutenberg: 'Gutenberg discontinuity (core–mantle boundary)', vizburok: 'Hydrosphere', lemezek: 'Tectonic plates and plate boundaries', legkor: 'Atmosphere', 'magneses-ter': 'Magnetic field (magnetosphere)' }],
  atomeromu: ['Nuclear power plant (pressurised water reactor)', 'The heat from splitting uranium atoms makes steam, the steam turns a turbine and the turbine a generator: this is how the energy of atomic nuclei becomes electricity.',
    { kontenment: 'Containment building', reaktortartaly: 'Reactor pressure vessel', futoelemek: 'Fuel assemblies (uranium dioxide)', szabalyozorudak: 'Control rods', primer: 'Primary circuit: main coolant pump and pressuriser', gozfejleszto: 'Steam generator', szekunder: 'Secondary circuit: steam line and feedwater', turbina: 'Steam turbine', generator: 'Generator', kondenzator: 'Condenser', hutotorony: 'Cooling tower and cooling water circuit', transzformator: 'Main transformer and grid' }],
  villanymotor: ['Electric motor (permanent magnet synchronous motor)', 'Three-phase current creates a rotating magnetic field in the stator, and the rotor’s magnets follow it: this is how battery current becomes torque – and the other way round when braking.',
    { haz: 'Stator housing with cooling jacket', hutes: 'Cooling (water–glycol / oil)', 'allores-koteg': 'Stator lamination stack', tekercseles: 'Winding (hairpin winding)', forgoresz: 'Rotor lamination stack', magnesek: 'Permanent magnets (NdFeB)', tengely: 'Shaft', csapagyak: 'Bearings', rezolver: 'Resolver (position sensor)', kivezetesek: 'Terminals (U, V, W phases)', csatlakozo: 'Connector to the inverter' }],
  agy: ['The human brain', 'A fatty organ of about 1.4 kg with about 86 billion nerve cells and even more connections. It is 2% of body weight but uses about 20% of the body’s energy at rest.',
    { homlok: 'Frontal lobe', fali: 'Parietal lobe', halantek: 'Temporal lobe', nyakszirti: 'Occipital lobe', kisagy: 'Cerebellum', agytorzs: 'Brainstem (midbrain, pons, medulla)', koztiagy: 'Diencephalon: thalamus and hypothalamus', hipofizis: 'Pituitary gland', kergestest: 'Corpus callosum', limbikus: 'Limbic system: hippocampus and amygdala', agyhartya: 'Meninges and cerebrospinal fluid', neuron: 'Neural network (neurons and synapses)' }],
  level: ['The leaf and photosynthesis', 'A “factory” about 0.2–0.3 mm thick, cleverer than a solar panel: it makes sugar and oxygen from sunlight, water and carbon dioxide, and evaporates water as it does so.',
    { kutikula: 'Cuticle', felso: 'Upper epidermis', oszlopos: 'Palisade mesophyll', szivacsos: 'Spongy mesophyll and air spaces', sztoma: 'Stoma and guard cells', also: 'Lower epidermis', faresz: 'Leaf vein: xylem', hancsresz: 'Leaf vein: phloem', kloroplasztisz: 'Chloroplast', klorofill: 'Chlorophyll molecule', sejtfal: 'Cell wall and vacuole (a leaf cell)' }]
} });
STUDIE.addTr('en', 'titles', 'modellek-2', { models: {
  'f1-auto': ['Formula 1 car', 'A hybrid racing car “pressed to the ground” by aircraft-style wings: every part of it exists for acceleration, grip and safety.',
    { 'elso-szarny': 'Front wing', 'hatso-szarny': 'Rear wing', drs: 'DRS (adjustable rear wing flap)', padlolemez: 'Floor (Venturi tunnels)', diffuzor: 'Diffuser', halo: 'Halo (head protection frame)', monocoque: 'Monocoque (survival cell) and bodywork', eroforras: 'Internal combustion engine (1.6 l V6)', turbo: 'Turbocharger and MGU-H', 'mgu-k': 'MGU-K (electric motor-generator)', akkumulator: 'Battery (energy store)', sebessegvalto: 'Gearbox', felfuggesztes: 'Suspension', gumik: 'Tyres and wheels', fekek: 'Brakes (carbon discs)', kormany: 'Steering wheel' }],
  hutoszekreny: ['Refrigerator', 'It does not “make cold”: it pumps the heat out of its interior and releases it into the kitchen at the back. The same cycle as in a heat pump, except that we use the cold side.',
    { kompresszor: 'Compressor', kondenzator: 'Condenser (rear heat exchanger)', kapillaris: 'Capillary tube (throttle) and filter drier', hutokozeg: 'Refrigerant (R600a, isobutane) and pipework', haz: 'Cabinet (housing, inner liner, base)', szigeteles: 'Thermal insulation (PUR foam)', fagyaszto: 'Freezer compartment (−18 °C)', elparologtato: 'Evaporator', nofrost: 'Defrost heater and no-frost fan', polcok: 'Shelves and crisper drawer', vilagitas: 'Lighting and door switch', termosztat: 'Thermostat and temperature sensor', ajto: 'Doors with door shelves', ajtotomites: 'Magnetic door seal' }],
  robotporszivo: ['Robot vacuum cleaner', 'A small computer on wheels: it maps the home with a laser, works out where it is, vacuums the floor strip by strip and then finds its own way back to the charger.',
    { fedel: 'Top cover and buttons', lidar: 'LiDAR (laser rangefinder)', utkozes: 'Bump sensor (bumper)', vezerlo: 'Control board (microcontroller, processor)', wifi: 'Wi-Fi module', akku: 'Battery (Li-ion)', motorok: 'Motors (wheel drive and suction motor)', kerekek: 'Wheels', fokefe: 'Main brush', oldalkefe: 'Side brush', portartaly: 'Dust bin and HEPA filter', leeses: 'Cliff sensors', alvaz: 'Chassis (and charging contacts)', dokkolo: 'Charging contacts and dock' }],
  halozat: ['Home network and the internet', 'When you open a web page, the data travels as radio waves, electrical signals and light – up to thousands of kilometres in a few tenths of a second.',
    { optika: 'Fibre-optic cable to the provider', ont: 'Modem / ONT (optical network terminal)', tuzfal: 'Firewall', router: 'Router', switch: 'Switch', utp: 'Network cables (UTP, Ethernet)', ap: 'Wi-Fi access point', eszkozok: 'Devices (laptop, phone, TV)', ipcim: 'IP addresses and DHCP', dns: 'DNS server (name resolution)', adatkozpont: 'Data centre (servers)' }],
  repulogep: ['Airliner', 'An aluminium “tube” of about 70 tonnes with two wings: it carries 150–190 passengers 11 km up at about 830 km/h, burning about 2.5 tonnes of kerosene an hour.',
    { torzs: 'Fuselage', pilotafulke: 'Cockpit', utaster: 'Passenger cabin', rakter: 'Cargo hold', szarny: 'Wing', csuro: 'Aileron', fekszarny: 'Flap', uzemanyag: 'Fuel tanks', fuggoleges: 'Vertical stabiliser', oldalkormany: 'Rudder', vizszintes: 'Horizontal stabiliser', magassagi: 'Elevator', hajtomu: 'Engine', futomu: 'Landing gear' }],
  csontvaz: ['The human skeleton', 'An adult is held up, protected and moved by 206 bones; the skeleton is living tissue that is constantly remodelled throughout our lives.',
    { koponya: 'Skull', gerinc: 'Spine (vertebrae)', mellkas: 'Ribs and sternum', vallov: 'Shoulder girdle (collarbone, shoulder blade)', felkar: 'Humerus', alkar: 'Forearm (radius and ulna)', kez: 'Bones of the hand', medence: 'Pelvis', combcsont: 'Femur', terdkalacs: 'Kneecap', labszar: 'Lower leg (tibia, fibula)', labfej: 'Bones of the foot' }],
  vulkan: ['Volcano', 'The gateway of molten rock rising from inside the Earth: driven by the gases in the magma and fed by the movement of tectonic plates, a single eruption can change the weather of the whole planet.',
    { magmakamra: 'Magma chamber', kurto: 'Main vent (conduit)', mellekkurto: 'Side vent and parasitic cone', krater: 'Crater', retegek: 'Layers of the cone (lava and ash)', lava: 'Lava flow', hamufelho: 'Ash cloud and volcanic bombs', piroklaszt: 'Pyroclastic flow', gejzir: 'Geyser and fumarole', teler: 'Dyke and sill', lemezhatar: 'Plate boundary (subduction)' }],
  mosogep: ['Washing machine', 'A rotating drum cleans clothes with water, detergent and movement, then spins the water out at more than a thousand revolutions per minute. Meanwhile springs, dampers and a heavy concrete block stop the machine from walking across the bathroom.',
    { dob: 'Drum', ust: 'Tub', csapagy: 'Bearings and shaft', szij: 'Belt and pulley', motor: 'Motor (inverter, brushless)', ellensuly: 'Counterweight (concrete block)', felfugg: 'Springs and dampers', szivattyu: 'Pump and filter', szelep: 'Solenoid valve (water inlet)', futes: 'Heating element and NTC sensor', mandzsetta: 'Door gasket', ajto: 'Door with glass window', ajtozar: 'Door lock', vezerlo: 'Controller (control panel and electronics)' }],
  dron: ['Drone (quadcopter)', 'Four electric motors, four propellers and a tiny computer that recalculates up to a thousand times a second how fast each motor should spin so the drone hovers, flies forward or turns.',
    { vaz: 'Frame', motorok: 'Motors (4, brushless)', esc: 'ESCs (motor controllers)', propeller: 'Propellers (CW and CCW)', akku: 'LiPo battery', fc: 'Flight controller (with IMU)', baro: 'Barometer', gps: 'GPS module (with compass)', radio: 'Radio receiver', kamera: 'Camera and gimbal', futomu: 'Landing gear (legs)' }],
  nyomtato3d: ['3D printer (FDM)', 'A computer-controlled glue gun: it melts a plastic filament and “draws” the object layer by layer, line by line, in layers a tenth of a millimetre thick, until a real part appears out of nothing.',
    { keret: 'Frame (aluminium profiles)', motorok: 'Stepper motors (X, Y, Z)', szijak: 'Belts and pulleys (GT2)', orso: 'Lead screw (Z axis)', xkocsi: 'X gantry and print-head carriage (guides)', extruder: 'Extruder', hotend: 'Hotend (heater block, nozzle, thermistor)', talca: 'Heated bed', alaplap: 'Mainboard (controller) and display', tap: 'Power supply', szenzorok: 'Limit switches and levelling sensor', filament: 'Filament (and the object being printed)' }],
  raketa: ['Multi-stage launch vehicle', 'Two rockets stacked on top of each other: the first stage, with nine engines, lifts the vehicle out of the dense atmosphere in about two and a half minutes, then separates and flies back to land; the second, with a single engine, puts the satellite into orbit.',
    { 'hasznos-teher': 'Payload (satellite)', burkolat: 'Nose cone (payload fairing)', avionika: 'Avionics and adapter ring', 'masodik-lepcso': 'Second stage (tanks)', 'masodik-hajtomu': 'Second-stage engine (with vacuum nozzle)', lepcsokozi: 'Interstage and stage separation', 'racsos-kormany': 'Grid fins', 'lox-tartaly': 'Liquid oxygen tank (first stage)', helium: 'Helium pressure vessels (COPV)', 'kerozin-tartaly': 'Kerosene tank (RP-1)', leszallolabak: 'Landing legs', turbopumpa: 'Turbopump', hajtomuvek: 'Engines (9) and engine bay', fuvoka: 'Nozzles' }],
  novenyisejt: ['The plant cell', 'A plant cell is built from the same basic parts as an animal cell, but three things set it apart: a rigid cellulose cell wall, green chloroplasts that make sugar from sunlight, and a huge water-filled vacuole that keeps it firm.',
    { sejtfal: 'Cell wall', plazmodezma: 'Plasmodesmata', sejthartya: 'Cell membrane', sejtplazma: 'Cytoplasm', vakuolum: 'Central vacuole', sejtmag: 'Nucleus', er: 'Endoplasmic reticulum (ER)', riboszoma: 'Ribosomes', golgi: 'Golgi apparatus', mitokondrium: 'Mitochondria', kloroplasztisz: 'Chloroplasts' }],
  villanymozdony: ['Electric locomotive', 'The transformer steps down the 25,000-volt alternating current taken from the overhead line, the converter turns it into the frequency the motors need, and four traction motors pull the train with thousands of kilowatts. When braking, the motors work as generators and feed power back.',
    { aramszedo: 'Pantographs', fomegszakito: 'Main circuit breaker and roof line', transzformator: 'Main transformer', aramiranyito: 'Traction converters', hutes: 'Cooling system (fans)', szekreny: 'Car body and underframe', vezetoallas: 'Driver’s cabs', forgovaz: 'Bogies', vontatomotor: 'Traction motors', kerekpar: 'Wheelsets', fek: 'Braking system', biztonsagi: 'Safety systems (ETCS, vigilance device)', utkozo: 'Buffers and draw gear' }],
  mosogatogep: ['Dishwasher', 'A dishwasher circulates the same few litres of water again and again: a pump sprays it forcefully onto the dishes through rotating spray arms, the heater warms it, and the alkaline detergent and enzymes dissolve the dirt. At the end another pump empties the machine, and after rinsing the dishes dry.',
    { tartaly: 'Wash tub and housing', kosarak: 'Baskets and cutlery tray', szorokar: 'Spray arms', szurok: 'Filters', keringeto: 'Circulation pump', futes: 'Heating element (flow-through heater)', leereszto: 'Drain pump and drain hose', vizlagyito: 'Water softener (salt and ion-exchange resin)', adagolo: 'Detergent and rinse-aid dispenser', ajto: 'Door with seal', vezerlo: 'Controller (control panel and electronics)', arvizvedelem: 'Water inlet, level sensor and flood protection' }],
  kerekpar: ['Bicycle', 'One of the most efficient means of transport: the force of our legs reaches the rear wheel through pedals, cranks, chain and sprockets, and the spoked wheel is light yet surprisingly strong.',
    { vaz: 'Frame', villa: 'Front fork', kormany: 'Handlebar (with stem)', nyereg: 'Saddle and seat post', agy: 'Hubs', kullok: 'Spokes', felni: 'Rims', gumi: 'Tyres and inner tubes', pedal: 'Pedals', hajtokar: 'Cranks', lanckerekek: 'Chainrings and cassette', lanc: 'Chain', valto: 'Derailleurs (rear and front)', fekek: 'Brakes (rim brakes, brake lever, cables)' }],
  mikrohullamu: ['Microwave oven', 'It does not heat from the inside, and it does not “radiate” anything special into the food: a 2.45 GHz electromagnetic wave shakes the water molecules, and their friction-like losses turn into heat. The metal box and the metal-mesh door keep the waves inside.',
    { haz: 'Housing (base plate, back panel, cover)', suto: 'Oven cavity (metal box)', ajto: 'Door with metal mesh (Faraday cage)', retesz: 'Door latches and safety switches', tanyer: 'Turntable and its drive', hullamvezeto: 'Waveguide', magnetron: 'Magnetron', ventilator: 'Cooling fan', trafo: 'High-voltage transformer', kondenzator: '⚠ High-voltage capacitor and diode', vezerlo: 'Control panel and electronics' }],
  ful: ['The human ear', 'The ear is two sense organs in one: the organ of hearing and of balance. The eardrum and the three tiny ossicles pass the air’s minute pressure changes into the fluid of the cochlea, where hair cells turn them into nerve signals.',
    { csont: 'Temporal bone (petrous part)', fulkagylo: 'Outer ear (pinna)', hallojarat: 'Ear canal', dobhartya: 'Eardrum', kozepful: 'Middle ear (tympanic cavity)', kalapacs: 'Hammer (malleus)', ullo: 'Anvil (incus)', kengyel: 'Stirrup (stapes)', fulkurt: 'Eustachian tube', csiga: 'Cochlea', elocsarnok: 'Vestibule (utricle and saccule)', ivjaratok: 'Semicircular canals', hallideg: 'Auditory and vestibular nerve (cranial nerve VIII)' }]
} });
STUDIE.addTr('en', 'titles', 'egyetem-utvonalak-fuzetek', {
  courses: {
    'digitalis-technika': ['Digital technology and computer architecture', 'From the transistor to the processor: logic gates, latches and flip-flops, pipelining, caches.'],
    villamosmernoki: ['Electrical engineering fundamentals', 'Circuit analysis, AC with phasors, three-phase systems, transformers and rotating machines, protection against electric shock.'],
    'e-mobilitas': ['Vehicle engineering and e-mobility', 'Driving resistances and drivetrain, electric traction motors and inverters, lithium-ion batteries and BMS, charging technologies.'],
    analizis: ['Mathematical analysis (calculus)', 'Limits, derivatives, integrals, series and differential equations – the concepts of calculus with diagrams and worked examples.'],
    'fizika-bsc': ['Physics (BSc)', 'Mechanics, thermodynamics, electromagnetism, waves and modern physics – the key concepts of engineering physics with diagrams and numerical examples.'],
    'linearis-algebra': ['Linear algebra', 'Vectors, matrices, systems of equations, determinants, linear maps and eigenvalues – with diagrams, worked numerical examples and applications (PCA, PageRank).'],
    valszam: ['Probability and statistics', 'Events and probability, random variables, common distributions, limit theorems and the basics of statistical inference – with diagrams and worked examples.'],
    algoritmusok: ['Algorithms and data structures', 'Complexity and asymptotics, basic data structures, sorting and searching, trees and graphs, design techniques – with diagrams and examples you can follow by hand.'],
    'kemia-bsc': ['General chemistry (BSc)', 'Atomic structure, chemical bonding, thermochemistry, equilibrium and kinetics, solutions and electrochemistry – the key concepts of general chemistry with diagrams and checked numerical examples.'],
    mechanika: ['Engineering mechanics', 'Statics, strength of materials, bending and torsion, rigid-body motion, vibrations: the basics of engineering design.'],
    programozas: ['Programming (BSc)', 'From variables to objects: memory management, OOP, version control, testing and programming paradigms.'],
    elektronika: ['Analogue electronics', 'From the p–n junction to the switch-mode power supply: diodes, transistors, operational amplifiers, filters.'],
    anatomia: ['Anatomy and physiology', 'From tissues to organ systems: nerve impulses, muscle function, circulation, respiration, the nervous system, metabolism and the kidneys.'],
    kozgazdasagtan: ['Economics', 'Scarcity and choice, supply and demand, firms’ costs and market structures, macroeconomic indicators and economic policy, international trade and financial basics – with diagrams and checked numerical examples.'],
    'szerves-kemia': ['Organic chemistry', 'Structure, nomenclature and stereochemistry, hydrocarbons, reaction mechanisms (SN1/SN2, E1/E2, addition, aromatic substitution), oxygen- and nitrogen-containing compounds, biomolecules and polymers – with skeletal formulas and checked numerical examples.'],
    szabalyozas: ['Control engineering', 'Feedback, transfer functions, stability, PID controllers and digital implementation: from the thermostat to the drone.'],
    adatbazis: ['Databases', 'The relational model, design and normalisation, SQL, transactions, indexes, NoSQL and data warehouses.'],
    szamvitel: ['Accounting', 'The principles of the (Hungarian) Accounting Act, the balance sheet and income statement, double-entry bookkeeping with T-accounts, the chart of accounts, depreciation, inventory valuation, accruals, booking VAT and payroll, cash flow and ratios – with worked journal entries.'],
    konyvvizsgalat: ['Auditing', 'The purpose and regulation of auditing (ISA, the Hungarian Chamber of Auditors), when an audit is mandatory, materiality and the risk model, internal control (COSO), evidence, sampling, confirmations, stocktakes, fraud, going concern, types of opinion and independence – with numerical examples.'],
    isa: ['International Standards on Auditing (ISA)', 'Cards for each standard (ISA 200–720, ISQM 1–2): objective, main requirements, typical exam question, common mistake. Assertions under ISA 315 (2019), a procedure ↔ assertion table for each balance-sheet item, “Which assertion?” and “Vouching or tracing?” practice, a materiality calculator and a report decision tree.'],
    'vallalati-penzugy': ['Corporate finance', 'The time value of money, investment decisions (NPV, IRR), risk and return (CAPM, beta, diversification), bond and share valuation, cost of capital and capital structure (WACC, Modigliani–Miller), working capital, financial ratios, options and currency risk – with worked, checked numerical examples.'],
    adozas: ['Taxation and tax law', 'Basic concepts of taxation, tax procedure (the Hungarian tax authority, self-revision, late-payment interest, penalties), VAT, personal income tax, social contributions, corporate and local taxes, small-business tax regimes (KATA, KIVA, flat-rate tax), international taxation and the global minimum tax – under the 2026 Hungarian rules, with worked numerical examples.'],
    'msc-kripto': ['Cryptography and IT security (MSc)', 'Security goals and attacker models, symmetric and public-key cryptography, hashes and MACs, signatures, PKI and TLS, password storage, software security and post-quantum cryptography – from a defensive perspective.'],
    'msc-gepi-tanulas': ['Machine learning (MSc)', 'Generalisation and the bias–variance trade-off, linear models and regularisation, gradient methods, trees and ensembles, SVMs and kernels, neural networks up to transformers, clustering and PCA, model evaluation, data leakage and fairness.'],
    'msc-beagyazott': ['Embedded systems (MSc)', 'Microcontrollers, peripherals, interrupts, RTOS scheduling, buses, fixed-point signal processing, functional safety and secure updates.'],
    'msc-iranyitas': ['Advanced control engineering (MSc)', 'State space, controllability, pole placement, observers, the Kalman filter, LQR, Lyapunov stability, sampled-data, robust, predictive and adaptive control: from the inverted pendulum to the drone.'],
    'msc-elosztott': ['Distributed systems and cloud (MSc)', 'System models, logical time, consensus (FLP, Paxos, Raft, Byzantine faults), replication and consistency models, CAP/PACELC, distributed transactions, sharding, cloud architecture and fault tolerance – with theorems, algorithms and numerical examples.'],
    'msc-teljesitmenyelektronika': ['Power electronics (MSc)', 'Switching devices, losses and cooling, DC–DC converters, PFC, inverters and SVPWM, resonant converters, magnetics design, current-mode control, EMC, FOC drives and grid-tied inverters.'],
    'msc-sztochasztika': ['Stochastic processes and statistics (MSc)', 'Measure-theoretic foundations, conditional expectation, Markov chains, queueing, Brownian motion, martingales, MCMC, estimation theory, Bayesian statistics, regression and time series.'],
    'msc-numerikus': ['Numerical methods (MSc)', 'Error analysis and conditioning, nonlinear equations, matrix algorithms and eigenvalues, interpolation and FFT, quadrature, numerical solution of ordinary and partial differential equations.'],
    'msc-optimalizalas': ['Optimisation and operations research (MSc)', 'Linear and integer programming, duality, network problems, convex and nonlinear optimisation, KKT conditions, dynamic programming and metaheuristics.'],
    'msc-ifrs': ['International financial reporting – IFRS (MSc)', 'The IFRS Conceptual Framework, IAS 1 financial statements, revenue (IFRS 15), leases (IFRS 16), property, plant and equipment and intangible assets, impairment, financial instruments, deferred tax, provisions, foreign currency, fair value, business combinations and consolidation, cash flow and EPS.'],
    'msc-kontrolling': ['Management accounting and decision support (MSc)', 'The role of management accounting, advanced costing (ABC/TDABC, target costing, life-cycle costing, variance analysis), relevant decisions, planning and budgeting, performance measurement (ROI, RI, EVA), transfer pricing, the Balanced Scorecard, KPIs, internal control and behavioural effects.'],
    'msc-halado-penzugy': ['Advanced corporate finance and investments (MSc)', 'Efficient markets and anomalies, factor models, performance measurement, bond markets (duration, convexity, credit risk), derivatives (binomial model, Black–Scholes, the Greeks), advanced valuation (APV, FCFE), signalling theory, payout policy, M&A, VaR/ES and behavioural finance.'],
    'msc-elettan': ['Physiology and pathophysiology (MSc)', 'Membrane potential, signal transduction, the action potential, the cardiac cycle, blood pressure regulation, gas exchange, the kidney, acid–base balance, hormones, thermoregulation and the basic processes of pathophysiology: inflammation, oedema, shock, hypoxia, diabetes.'],
    'msc-molbio-farma': ['Molecular biology and pharmacology basics (MSc)', 'DNA replication and repair, gene expression and epigenetics, PCR, sequencing, CRISPR, enzyme kinetics, receptor theory, pharmacokinetics, CYP interactions, clinical trials, evidence, resistance and vaccines.']
  },
  paths: {
    villanyszerelo: ['I want to be an electrician', 'From safety to the consumer unit: the theory of building wiring step by step, with circuit building and troubleshooting.',
      ['Always start here: the five safety rules.', null, null, 'This is where the circuit-building game is.', null, 'Practise RCD and circuit-breaker trips with the troubleshooters.', null, null, 'If you score over 70%, you can move on to solar panels.'], 'trades'],
    'e-auto': ['Electric vehicle technician basics', 'How an electric car works, why high voltage is dangerous, and what is inside the battery, right down to the atoms.',
      [null, null, 'The most important lesson: high voltage can kill.'], 'trades'],
    'szamitogep-melyen': ['Deep inside the computer', 'From the motherboard through the processor and the transistor all the way to the atom – and along the way you learn how the machine “thinks”.', [], 'secondary → university'],
    'erettsegi-matek': ['Preparing for the maths school-leaving exam', 'The core topics of the standard-level Hungarian maths exam in order, with practice tasks and a final test.',
      [null, null, null, null, null, null, 'Try it in exam mode, as if it were the real thing!'], 'secondary school'],
    'mernoki-alapozo': ['Engineering foundations', 'From secondary-school physics and maths to the key concepts of the first university courses.', [], 'university (BSc, 1st semester)'],
    megujulo: ['Renewable energy', 'Energy, solar panels, heat pumps: how sunlight and the heat of the air become electricity and heating.', [], 'secondary school / trades'],
    elet: ['The building blocks of life', 'From the cell through DNA to the heart: how a living organism works.', [], 'secondary school'],
    kezdo: ['Young explorer', 'A first tour for 10–14-year-olds: numbers, materials, living things, language, and a little “taking things apart”.', [], 'primary school'],
    rendszergazda: ['I want to be a system administrator', 'From assembling a computer through networks to IT security, with troubleshooters.',
      [null, null, 'Practise with the “Computer won’t start” troubleshooter!', null, null, 'This is where the “No internet” troubleshooter is.'], 'trades'],
    'fa-fem': ['Hands-on trades: wood and metal', 'Joinery and welding basics: materials, tools, machines, and above all safety at work.',
      [null, null, 'With machines, safety comes first!'], 'trades'],
    'penz-gazdasag': ['Money, economy, society', 'From your own finances to how markets and inflation work, and how the state and the EU work.', [], 'secondary → university'],
    'emberi-test': ['Secrets of the human body', 'From the heart through the brain and the eye to the cells, with explorers; ending with a university-level look at physiology.', [], 'primary school → university'],
    'energia-jovo': ['Where does electricity come from?', 'Nuclear power plants, wind turbines, solar panels and electric motors: how we generate and use electrical energy.', [], 'secondary school'],
    konyha: ['Kitchen basics and food safety', 'Hygiene, temperatures, allergens and safe kitchen work – with exam preparation.',
      [null, 'Try the “Suspected food poisoning” troubleshooter!'], 'trades'],
    muveszet: ['Music and visual arts', 'Reading music on the piano, solfège, music history, colour mixing and art history: the basics of the arts, playfully.',
      [null, 'Try the piano and the interval recognition game!', null, null, 'This is where the colour mixer is.'], 'primary school'],
    'termtud-78': ['Physics and chemistry for ages 12–14', 'Motion, energy, materials and atoms: lower secondary science step by step, with models.', [], 'primary school'],
    'felnott-leszek': ['Growing up: money, paperwork, independent life', 'What school rarely teaches: payslips, tax returns, VAT, bank accounts, employment contracts, official matters and running your own home (Hungarian rules).',
      ['Start with the paperwork: what you need and where to arrange it.', null, null, 'Try the VAT calculator!', null, 'Work out your own net pay with the salary calculator.', null, null, null, null, null, 'It can save a life: everyone should learn this.'], 'secondary school'],
    konyvelo: ['I want to be an accountant, finance professional or auditor', 'From household finances through double-entry bookkeeping to auditing and corporate finance.',
      [null, null, null, 'The basis: assets = equity + liabilities.', null, null, null, null, null, null, null, null, null, null, 'If it goes well, continue with the Auditing course.'], 'secondary → university']
  },
  fuzetek: {
    dinoszauruszok: ['Dinosaurs', 'Giants, feathered runners and Hungarian finds from the Bakony hills – what do the bones tell us?'],
    'emberi-test': ['The human body', 'Bones, heart, lungs, brain and friends – take a look inside your own body!'],
    'ur-bolygok': ['Space and planets', 'Why is the sky blue? Why is there winter? How do astronauts live? A journey through the Solar System.'],
    'lovagok-varak': ['Knights and castles', 'Armour, coats of arms, tournaments – and the heroic defenders of Hungarian castles from Eger to Szigetvár.'],
    oceanok: ['Oceans and seas', 'Why is the sea salty, how does the anglerfish glow, and what does the Moon have to do with the tides?'],
    allatok: ['The animal world', 'How does a cat see in the dark, how does a bee “talk”, and who is the fastest animal on Earth?'],
    feltalalasok: ['Inventions', 'From the wheel to the smartphone – and the Hungarian inventors: Jedlik, Kandó, Bíró, Rubik and the others.'],
    idojaras: ['Weather', 'Why does thunder rumble, how is a rainbow born, and why does a snowflake have six points?'],
    vulkanok: ['Volcanoes and earthquakes', 'What lies beneath our feet? Fiery mountains, moving tectonic plates, shaking ground and giant waves.'],
    rovarok: ['The world of insects', 'Six legs, three body parts and lots of surprises: meet bees, ants, butterflies and their relatives!'],
    'okori-egyiptom': ['Ancient Egypt and the pyramids', 'Pharaohs, mummies, hieroglyphs and the world’s most famous pyramids on the banks of the Nile.'],
    novenyek: ['Secrets of plants', 'How does a plant eat? What is inside a flower? How do seeds travel, and what do tree rings tell us?'],
    'vonatok-autok-repulok': ['Trains, cars and planes', 'How does a steam engine pull, what makes a car go, why does a plane fly – and what did Hungarian engineers add?'],
    'szamok-meres': ['The history of numbers and measuring', 'Counting on your fingers, tally sticks, Roman numerals, the wonderful zero, and the history of the metre and of clocks.'],
    'hangok-zene': ['Sounds and music', 'What is sound, how do we hear, and how do instruments sound – from the drum to the piano.'],
    'sport-test': ['Sport and the body', 'What happens in the muscles, heart and lungs during exercise – and how did Hungary become an Olympic powerhouse?']
  }
});
/* troubleshooter titles (data/hibakereses.js, data/szakmai/…): the steps stay Hungarian */
STUDIE.addTr('en', 'patch', 'hibakeresok', function (S) {
  var T = {
    'napelem-keves-termeles': 'The solar panels produce less than expected', 'napelem-aramszunet': 'No power in the house during a power cut, even though the sun is shining',
    'hoszivattyu-nem-fut-hut': 'The air conditioner does not heat or cool properly', 'hoszivattyu-jegesedik': 'The outdoor unit is icing up', 'vizszereles-radiator': 'The radiator does not warm up',
    'vizszereles-szivargas': 'Water is dripping or leaking', 'asztalos-kiszakad': 'The wood tears out or splinters when sawing or planing', 'asztalos-lakkhiba': 'The varnish cracks, peels or comes out faulty',
    'hegesztes-porozus': 'The weld is porous', 'hegesztes-iv': 'The arc will not strike or keeps breaking', 'rendszeruzem-nincs-internet': 'No internet', 'rendszeruzem-nem-indul': 'The computer will not start',
    'szakacs-etelmergezes': 'Suspected food poisoning: what went wrong?', 'szakacs-sutes': 'Burnt outside, raw inside', 'epitoipar-reped': 'The plaster or concrete is cracking',
    'epitoipar-penesz': 'Mould on the wall: thermal bridge or leak?', 'fodrasz-szin': 'The hair colour did not come out as expected', 'logisztika-leltar': 'The stock does not match the records',
    'pek-keles': 'The bread did not rise properly', 'rosszul-lett': 'Someone near me has been taken ill', 'gyanus-uzenet': 'A suspicious call or message: is it a scam?', 'viz-folyik': 'Water is leaking somewhere in the flat',
    'auto-nem-indul': 'The car will not start', 'fi-old-le': 'The RCD (residual current device) trips', 'kismegszakito-old-le': 'The circuit breaker trips', 'lampa-nem-eg': 'The light does not come on',
    'ev-nem-tolt': 'The electric car will not charge'
  };
  Object.keys(T).forEach(function (id) { var x = (S.troubles || {})[id]; if (x && !x._tr) { x.title = T[id]; x._trt = true; } });
});
/* university course levels (semester and degree programmes) */
STUDIE.addTr('en', 'titles', 'egyetem-szint', { courses: {
  'digitalis-technika': [null, null, 'BSc semesters 1–3 (computer engineering, electrical engineering)'],
  villamosmernoki: [null, null, 'BSc semesters 1–4 (electrical engineering, mechatronics)'],
  'e-mobilitas': [null, null, 'BSc semesters 3–7 (vehicle engineering, electrical engineering, mechatronics)'],
  analizis: [null, null, 'BSc semesters 1–2 (engineering, computer science, natural sciences)'],
  'fizika-bsc': [null, null, 'BSc semesters 1–3 (engineering, physics, computer science)'],
  'linearis-algebra': [null, null, 'BSc semesters 1–2 (engineering, computer science, mathematics)'],
  valszam: [null, null, 'BSc semesters 2–3'],
  algoritmusok: [null, null, 'BSc semesters 1–3 (computer science, computer engineering)'],
  'kemia-bsc': [null, null, 'BSc semester 1 (chemistry, chemical engineering, biology, materials engineering)'],
  mechanika: [null, null, 'BSc semesters 1–3 (mechanical, civil, mechatronics engineering)'],
  programozas: [null, null, 'BSc semesters 1–2'],
  elektronika: [null, null, 'BSc semesters 2–4 (electrical engineering, mechatronics)'],
  anatomia: [null, null, 'BSc semesters 1–2 (medicine, health sciences, biology, sports science)'],
  kozgazdasagtan: [null, null, 'BSc semesters 1–2 (economics and business, engineering, computer science)'],
  'szerves-kemia': [null, null, 'BSc semesters 1–3 (chemistry, pharmacy, biology, chemical engineering)'],
  szabalyozas: [null, null, 'BSc semesters 3–5 (electrical engineering, mechanical engineering, mechatronics)'],
  adatbazis: [null, null, 'BSc semesters 2–4 (computer science, computer engineering, business informatics)'],
  szamvitel: [null, null, 'BSc semesters 1–3 (finance and accounting, business programmes) · foundation for the accountancy qualification'],
  konyvvizsgalat: [null, null, 'BSc semesters 5–6 / MSc (finance and accounting, accounting master’s) · foundation for auditing'],
  isa: [null, null, 'BSc semester 6 / MSc (accounting, finance) · foundation for the Hungarian auditor exam'],
  'vallalati-penzugy': [null, null, 'BSc semesters 2–4 (business and management, finance and accounting)'],
  adozas: [null, null, 'BSc semesters 2–4 (finance and accounting, business, law foundation)'],
  'msc-gepi-tanulas': [null, null, 'MSc semesters 1–2 (computer engineering, computer science, data science)'],
  'msc-beagyazott': [null, null, 'MSc semesters 1–3 (electrical engineering, mechatronics, computer engineering)'],
  'msc-elosztott': [null, null, 'MSc semesters 1–2 (computer engineering, computer science)'],
  'msc-teljesitmenyelektronika': [null, null, 'MSc semesters 1–3 (electrical engineering, mechatronics and vehicle engineering)'],
  'msc-sztochasztika': [null, null, 'MSc semesters 1–3 (applied mathematics, data science, engineering, economics and physics master’s)'],
  'msc-numerikus': [null, null, 'MSc semesters 1–2 (applied mathematics, engineering, physics, computer science)'],
  'msc-optimalizalas': [null, null, 'MSc semesters 1–2 (applied mathematics, computer engineering, business informatics)'],
  'msc-ifrs': [null, null, 'MSc semesters 1–2 (accounting, finance, controlling, audit preparation)'],
  'msc-kontrolling': [null, null, 'MSc semesters 1–2 (accounting, finance, management, controlling specialisation)'],
  'msc-halado-penzugy': [null, null, 'MSc semesters 1–3 (finance, business administration, economics and investment master’s; CFA-level foundations)'],
  'msc-molbio-farma': [null, null, 'MSc semesters 1–2 (biology, pharmacy, bioengineering, chemistry and biomedical master’s)']
} });
/* interface texts used by the lists above (university fields, learning-path meta, model categories) */
STUDIE.addLang('en', {
  '⚙️ Mérnöki tudományok': '⚙️ Engineering', '💻 Informatika': '💻 Computer science', '🔬 Matematika és természettudomány': '🔬 Mathematics and natural sciences',
  '🧬 Orvos- és élettudomány': '🧬 Medicine and life sciences', '📊 Gazdaság- és társadalomtudomány': '📊 Economics and social sciences', '📚 Egyéb': '📚 Other',
  '📘 BSc – alapképzés': '📘 BSc – bachelor’s level', '🎓 MSc – mesterképzés': '🎓 MSc – master’s level',
  '{n} szakszó': { one: '{n} term', other: '{n} terms' }, '{n} képlet': { one: '{n} formula', other: '{n} formulas' },
  '{n} lépés': { one: '{n} step', other: '{n} steps' }, '{n} kész': '{n} done', 'Közlekedés': 'Transport'
});
/* lessons of the Hungary-specific subjects (region: 'HU'): names only – they keep the 🇭🇺 “Hungary-specific” mark */
STUDIE.addTr('en', 'titles', 'tantargyak-hu', { subjects: {
  tortenelem: [null, null, {
    okor: ['Prehistory and antiquity', 'From the first tools to the fall of the Roman Empire: writing, city-states, democracy and Pannonia.'],
    honfoglalas: ['The Hungarian conquest and the founding of the state', 'How the Hungarians arrived in the Carpathian Basin, and how it became a Christian kingdom under Saint Stephen.'],
    kozepkor: ['The medieval Kingdom of Hungary', 'The Golden Bull, the Mongol invasion, the Angevins, the Hunyadis: the flowering and the trials of the medieval Hungarian state.'],
    'torok-kor': ['Mohács and the Ottoman era', 'From the defeat at Mohács to the recapture of Buda: the country split into three, the border fortresses and Rákóczi’s War of Independence.'],
    'forradalom-1848': ['The 1848–49 Revolution and War of Independence', 'From the Reform Era through 15 March and the war of independence to the Martyrs of Arad and the Compromise.'],
    'huszadik-szazad': ['The 20th century: from the world wars to the change of regime', 'Two world wars, Trianon, the Holocaust, 1956 and the change of regime – and the technology that changed the world in the meantime.']
  }],
  magyar: [null, null, {
    hangok: ['Sounds and letters, sound laws', 'Vowels and consonants, vowel harmony and consonant assimilation in Hungarian.'],
    szofajok: ['Parts of speech', 'The main parts of speech (verb, noun, adjective, numeral, pronoun, adverb, participles and infinitive), function words and interjections.'],
    mondat: ['Parts of the sentence and sentence types', 'Subject, predicate, object, adverbials and attributes; types of sentence by the speaker’s intention and by structure.'],
    helyesiras: ['Hungarian spelling: j or ly, compounds, proper nouns', 'The four basic principles of Hungarian spelling, j and ly, writing compounds and proper nouns (AkH 12).'],
    'irodalom-alapok': ['Literary modes, genres and figures of speech', 'Lyric, epic, drama; the main genres; simile, metaphor, personification and other poetic devices, rhymes.'],
    'petofi-arany': ['Sándor Petőfi and János Arany', 'The lives and friendship of two great Hungarian poets, and the stories, characters and features of János vitéz and Toldi.']
  }],
  penzugy: [null, null, { 'ber-ado': ['Work, pay and tax', 'Gross and net pay, contributions, personal income tax, and what to watch out for in your first job (Hungarian rules).'] }],
  allampolgari: [null, null, {
    'allam-demokracia': ['The basics of the state and democracy', 'What the state is, what makes a country democratic, and what the separation of powers and the rule of law are.'],
    intezmenyek: ['Hungary’s constitutional institutions', 'The roles of the Fundamental Law, the National Assembly, the President of the Republic, the Government, the Constitutional Court, the courts and local governments.'],
    valasztasok: ['Elections and participation', 'The principles of the right to vote, the parliamentary electoral system, the rules of referendums and forms of civic participation.'],
    jogok: ['Rights and duties', 'Fundamental rights and their limits, citizens’ duties, children’s rights, data protection and consumer protection.'],
    'europai-unio': ['The European Union', 'The history of the EU, its institutions, the four freedoms, Schengen, the euro and Hungary’s membership.'],
    mediatudatossag: ['Media literacy', 'Recognising fake news and disinformation, evaluating sources, social media algorithms and your digital footprint.']
  }],
  'tori-alap': [null, null, {
    'oskor-civilizaciok': ['Prehistory and the first civilisations', 'Stone tools, fire and cave paintings, then farming, writing and the pyramids: Mesopotamia and Egypt.'],
    'gorogok-romaiak': ['Ancient Greece and Rome', 'Olympia, democracy and philosophers in Greece; legions, roads and gladiators in Rome, and Pannonia, Roman Transdanubia.'],
    kozepkor: ['Life in the Middle Ages', 'Lords and serfs, knights and castles, monasteries and monks, towns and guilds: how people lived a thousand years ago.'],
    felfedezesek: ['Voyages of discovery and the Reformation', 'The voyages of Columbus, Vasco da Gama and Magellan, Gutenberg’s printing press and Martin Luther: a widening world.'],
    'magyar-alakok': ['Great figures of Hungarian history', 'Short stories of Árpád, Saint Stephen, Béla IV, Matthias Corvinus, Francis II Rákóczi, István Széchenyi, Lajos Kossuth and Sándor Petőfi.'],
    'huszadik-szazad': ['The 20th century in brief', 'Two world wars, Trianon, the Holocaust, the communist dictatorship, the 1956 revolution and the 1989 change of regime.']
  }],
  'felnott-elet': [null, null, {
    okmanyok: ['Documents: ID card, address card, passport, health insurance card, tax number', 'Which documents you have, what they are for, when you get them, how long they are valid, and what to do if you lose one (Hungary).'],
    'ugyintezes-online': ['Online administration: Ügyfélkapu+, DÁP, magyarorszag.hu', 'How to identify yourself online to the Hungarian authorities, what you can arrange from home (tax, health, documents), and how to protect your account.'],
    egeszsegugy: ['Healthcare admin: GP, out-of-hours care, e-prescriptions', 'How to choose a GP, when to call 1830 and when 112, how referrals and e-prescriptions work, and what you need abroad.'],
    allaskereses: ['Job hunting: CV, cover letter, interview', 'Where to look for work, how to write a good CV and cover letter, how to prepare for an interview, and what you should ask.'],
    munkaszerzodes: ['Employment contracts and the basics of labour law', 'The key rules of the Hungarian Labour Code (Act I of 2012): contract, probation, working hours, leave, sickness, notice, severance pay, protection of young workers.'],
    'vallalkozas-indul': ['Starting a business: sole trader or limited company?', 'Comparing a sole proprietorship and a Kft. (limited company), flat-rate tax and KATA in 2026, VAT exemption for small businesses, invoicing, accountants, chamber fees.'],
    szerzodesek: ['Contracts in everyday life', 'The basics of the Hungarian Civil Code: how a contract is formed, what to check before signing, general terms and conditions, minimum terms, contracts of minors and the dangers of acting as guarantor.'],
    kozlekedes: ['Transport: driving licence, insurance, passes, fines', 'Licence categories and age limits, the tests and their costs, compulsory insurance, passes and student discounts, the principles of fines (2026).']
  }],
  'penz-mindennap': [null, null, {
    'afa-szamla': ['VAT, receipts and invoices', 'What VAT is, its rates, how to calculate gross from net and back, the difference between a receipt and an invoice, and why it is worth keeping the receipt.'],
    'szja-bevallas': ['The personal income tax return step by step', 'Who files a tax return, what the e-SZJA draft is, the 20 May deadline, when to amend it, how to assign your 1+1%, and what happens if you do nothing.'],
    berpapir: ['The payslip: from gross to net', 'How gross pay becomes net pay in 2026: personal income tax, social security contribution, the employer’s costs, the under-25 allowance and its cap, family and other allowances – with worked examples.'],
    diakmunka: ['Student jobs and your first job', 'School cooperatives, summer jobs, the rules for under-16s, tax ID and health insurance number, and how much of your earnings you keep in 2026.'],
    'szamlak-kartyak': ['Bank accounts, cards, fintech', 'How to choose a bank account, what it costs per year, the difference between debit and credit cards, how instant transfers work, what Revolut-type fintech is, what the deposit guarantee covers, and how to spot fraudsters.'],
    'megtakaritas-ongondoskodas': ['Saving and providing for yourself', 'Emergency fund, compound interest in numbers, inflation, government bonds, long-term investment accounts, voluntary pension funds with a 20% tax credit – why it pays to start early (2026 rules).'],
    biztositasok: ['Insurance', 'Compulsory motor liability insurance, comprehensive cover, home insurance (for tenants too), travel insurance and the European Health Insurance Card, excess and no-claims bonus – who pays what and when.'],
    'lakhatas-rezsi': ['Renting, utility bills, your first home', 'What a rented flat costs per month, what the deposit is, what to watch out for in the tenancy agreement, how utility bills and meters work, what the common charges are, and what support exists for a first home in 2026.'],
    fogyasztovedelem: ['Your consumer rights', 'The difference between guarantee and warranty, how long the guarantee lasts in 2026, the 14-day withdrawal right for online purchases, the steps of a guarantee claim, conciliation boards, scams and small print.']
  }]
} });
