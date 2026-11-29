/* English names for the formula collection (data/kepletek.js, js/kepletek.js): category and sub-category titles,
 * and formula names. The variable meanings and explanations (v, e, u, p) are not yet translated. Applied only when English is selected (js/i18n.js: STUDIE.addTr(lang, 'patch', …)). */
STUDIE.addTr('en', 'patch', 'kepletek', function (S) {
  var K = S.KEPLETEK;
  if (!K) return;
  var CATS = {
    mat: ['Mathematics', { algebra: 'Algebra, percentages', sik: 'Plane geometry – area, perimeter', test: 'Solids – volume, surface area', trig: 'Trigonometry', sor: 'Sequences', val: 'Combinatorics, probability', koord: 'Coordinate geometry, vectors' }],
    fiz: ['Physics', { mech: 'Mechanics', energ: 'Work, energy, power', ho: 'Heat', elek: 'Electricity', hull: 'Oscillations, waves, sound', opt: 'Optics', mod: 'Modern physics' }],
    kem: ['Chemistry', { anyag: 'Amount of substance, stoichiometry', konc: 'Solutions, concentration', gaz: 'Gas laws', ph: 'pH, acids and bases', termo: 'Thermochemistry, electrochemistry' }],
    penz: ['Finance', { kamat: 'Interest, saving', hitel: 'Loans, repayment, APR', infl: 'Inflation', ado: 'VAT, wages, prices' }],
    egy: ['University', { stat: 'Statistics', aram: 'Circuits, alternating current', td: 'Thermodynamics, physical chemistry', pu: 'Corporate finance' }]
  };
  var N = {
    szazalekszamitas: 'Percentage calculation', 'szazalekos-valtozas': 'Percentage increase and decrease', 'egyenes-aranyossag': 'Direct proportion', 'forditott-aranyossag': 'Inverse proportion',
    'masodfoku-egyenlet': 'Quadratic formula', diszkriminans: 'Discriminant', logaritmus: 'Powers and logarithms', 'szamtani-kozep': 'Arithmetic mean of two numbers', 'mertani-kozep': 'Geometric mean of two numbers',
    'exponencialis-noveked': 'Exponential growth and decay', 'negyzet-terulet': 'Area of a square', 'negyzet-kerulet': 'Perimeter of a square', 'teglalap-terulet': 'Area of a rectangle', 'teglalap-kerulet': 'Perimeter of a rectangle',
    'haromszog-terulet': 'Area of a triangle (base and height)', heron: 'Heron’s formula (area of a triangle from its three sides)', 'haromszog-szinusz': 'Area of a triangle from two sides and the included angle',
    'kor-terulet': 'Area of a circle', 'kor-kerulet': 'Circumference of a circle', korcikk: 'Area of a sector', ivhossz: 'Arc length', trapez: 'Area of a trapezium', paralelogramma: 'Area of a parallelogram',
    'rombusz-deltoid': 'Area of a rhombus or kite (from the diagonals)', pitagorasz: 'Pythagoras’ theorem', 'sokszog-szogosszeg': 'Sum of the interior angles of a polygon', 'atlok-szama': 'Number of diagonals of a polygon',
    'kocka-terfogat': 'Volume of a cube', 'kocka-felszin': 'Surface area of a cube', 'teglatest-terfogat': 'Volume of a cuboid', 'teglatest-felszin': 'Surface area of a cuboid', 'henger-terfogat': 'Volume of a cylinder',
    'henger-felszin': 'Surface area of a cylinder', 'kup-terfogat': 'Volume of a cone', 'kup-felszin': 'Surface area of a cone', 'gomb-terfogat': 'Volume of a sphere', 'gomb-felszin': 'Surface area of a sphere',
    'gula-terfogat': 'Volume of a pyramid', 'hasab-terfogat': 'Volume of a prism', csonkakup: 'Volume of a frustum of a cone', szinusz: 'Sine in a right-angled triangle', koszinusz: 'Cosine in a right-angled triangle',
    tangens: 'Tangent in a right-angled triangle', szinusztetel: 'Sine rule', koszinusztetel: 'Cosine rule', 'lejto-meredekseg': 'Gradient of a slope', 'szamtani-sorozat': 'nth term of an arithmetic sequence',
    'szamtani-osszeg': 'Sum of the first n terms of an arithmetic sequence', 'mertani-sorozat': 'nth term of a geometric sequence', 'mertani-osszeg': 'Sum of the first n terms of a geometric sequence',
    'vegtelen-mertani': 'Sum of an infinite geometric series', 'klasszikus-valoszinuseg': 'Classical probability', komplementer: 'Probability of the complementary event', 'fuggetlen-esemenyek': 'Both of two independent events',
    'unio-valoszinuseg': 'At least one of two events', permutacio: 'Permutations (number of orderings)', variacio: 'Arrangements without repetition', 'ismetleses-variacio': 'Arrangements with repetition',
    kombinacio: 'Combinations (binomial coefficient)', 'binomialis-eloszlas': 'Binomial distribution', 'varhato-ertek-binom': 'Expected value (binomial)', 'ket-pont-tavolsaga': 'Distance between two points',
    felezopont: 'Midpoint of a line segment', meredekseg: 'Gradient of a line through two points', 'linearis-fuggveny': 'Linear function (equation of a line)', 'kor-egyenlete': 'Equation of a circle',
    'pont-egyenes-tavolsag': 'Distance from a point to a line', 'vektor-hossz': 'Length of a vector', 'vektorok-szoge': 'Angle between two vectors', sebesseg: 'Speed (uniform motion)', gyorsulas: 'Acceleration',
    'gyorsulo-ut': 'Distance in uniformly accelerated motion', 'idotlen-keplet': 'Speed and distance (time-independent equation)', szabadeses: 'Free fall: time and height', 'becsapodasi-sebesseg': 'Free fall: final speed',
    newton2: 'Newton’s second law', suly: 'Gravitational force (weight)', surlodas: 'Friction force', hooke: 'Spring force (Hooke’s law)', lendulet: 'Momentum', 'centripetalis-gyorsulas': 'Centripetal acceleration',
    'centripetalis-ero': 'Centripetal force (cornering)', kormozgas: 'Speed in uniform circular motion', gravitacio: 'Newton’s law of gravitation', forgatonyomatek: 'Torque (moment of a force)', emelo: 'Balance of a lever',
    hajitas: 'Range of a projectile (on level ground)', suruseg: 'Density', nyomas: 'Pressure', 'hidrosztatikai-nyomas': 'Hydrostatic pressure', felhajtoero: 'Buoyancy (Archimedes’ principle)',
    'hidraulikus-emelo': 'Hydraulic lift (Pascal’s law)', munka: 'Mechanical work', 'mozgasi-energia': 'Kinetic energy', 'helyzeti-energia': 'Gravitational potential energy', 'rugalmas-energia': 'Elastic potential energy',
    teljesitmeny: 'Power', 'teljesitmeny-sebesseg': 'Power from force and velocity', hatasfok: 'Efficiency', 'emelesi-teljesitmeny': 'Power needed for lifting', fajho: 'Heat needed for heating (specific heat capacity)',
    olvadasho: 'Heat of a change of state', 'linearis-hotagulas': 'Linear thermal expansion', 'terfogati-hotagulas': 'Volume thermal expansion', 'boyle-mariotte': 'Boyle’s law (constant temperature)',
    'gay-lussac-1': 'Charles’s law (constant pressure)', 'gay-lussac-2': 'Gay-Lussac’s law (constant volume)', hovezetes: 'Heat conduction (heat flow through a wall)', 'keveresi-homerseklet': 'Mixing temperature',
    ohm: 'Ohm’s law', 'elektromos-teljesitmeny': 'Electric power', 'joule-ho-aram': 'Power from current and resistance', 'teljesitmeny-feszultseg': 'Power from voltage and resistance',
    'elektromos-energia': 'Electrical energy (consumption)', aramkoltseg: 'Cost of electricity', toltes: 'Charge and current', 'soros-ellenallas': 'Total resistance in series', 'parhuzamos-ellenallas': 'Total resistance in parallel',
    'vezeto-ellenallasa': 'Resistance of a wire', 'kondenzator-toltes': 'Charge on a capacitor', sikkondenzator: 'Capacitance of a parallel-plate capacitor', coulomb: 'Coulomb’s law', transzformator: 'Transformer ratio',
    'aramjarta-vezeto': 'Force on a current-carrying conductor in a magnetic field', hullamsebesseg: 'Wave speed', periodusido: 'Period and frequency', fonalinga: 'Period of a simple pendulum', 'rugos-rezgo': 'Period of a mass on a spring',
    korfrekvencia: 'Angular frequency', 'hangintenzitas-szint': 'Sound intensity level (decibels)', doppler: 'Doppler effect (moving sound source)', lencsetorveny: 'Lens (mirror) equation', nagyitas: 'Magnification',
    dioptria: 'Dioptre (optical power)', snellius: 'Refraction (Snell’s law)', toresmutato: 'Refractive index and the speed of light', hatarszog: 'Critical angle of total internal reflection',
    'tomeg-energia': 'Mass–energy equivalence', 'foton-energia': 'Photon energy from frequency', 'foton-hullamhossz': 'Photon energy from wavelength', fotoeffektus: 'Photoelectric effect (Einstein)', 'de-broglie': 'De Broglie wavelength',
    bomlastorveny: 'Radioactive decay law', aktivitas: 'Activity', idodilatacio: 'Time dilation', 'hidrogen-energiaszint': 'Energy levels of the hydrogen atom', anyagmennyiseg: 'Amount of substance from mass',
    reszecskeszam: 'Number of particles (Avogadro)', 'gaz-molterfogat': 'Molar volume of gases', tomegszazalek: 'Mass percentage (composition)', sztochiometria: 'Stoichiometry (mole ratio)', kitermeles: 'Percentage yield',
    'relativ-suruseg': 'Relative density of gases', 'molaris-koncentracio': 'Molar concentration', tomegkoncentracio: 'Mass concentration', 'oldat-tomegszazalek': 'Mass percentage of a solution', higitas: 'Dilution',
    'oldatok-keverese': 'Mixing solutions', 'tomegszazalekbol-koncentracio': 'Concentration from mass percentage', terfogatszazalek: 'Volume percentage', 'idealis-gaz': 'Ideal gas equation', 'egyesitett-gaztorveny': 'Combined gas law',
    dalton: 'Partial pressure (Dalton)', gazsuruseg: 'Density of a gas', 'atlagos-moltomeg': 'Average molar mass of a gas mixture', ph: 'Definition of pH', 'ph-poh': 'Relationship between pH and pOH', 'lug-ph': 'pH of an alkaline solution',
    'gyenge-sav-ph': 'pH of a weak acid (approximation)', pka: 'pKa and the acid dissociation constant', 'henderson-hasselbalch': 'pH of a buffer (Henderson–Hasselbalch)', titralas: 'Titration (neutralisation)',
    reakcioho: 'Heat released in a reaction', hess: 'Enthalpy of reaction from enthalpies of formation (Hess’s law)', futoertek: 'Heat of combustion, calorific value', gibbs: 'Gibbs free energy change',
    'kalorimetria-reakcioho': 'Enthalpy of reaction by calorimetry', faraday: 'Faraday’s law (electrolysis)', 'egyszeru-kamat': 'Simple interest', 'kamatos-kamat': 'Compound interest', 'evkozi-tokesites': 'Compound interest compounded several times a year',
    'folytonos-kamat': 'Continuous compounding', 'effektiv-kamat': 'Effective annual rate (AER)', jelenertek: 'Present value (discounting)', 'duplazodasi-ido': 'Doubling time (rule of 72)', gyujtojaradek: 'Regular saving (future value of an annuity)',
    annuitas: 'Monthly loan repayment (annuity)', thm: 'APR approximation from equal monthly instalments', 'hitel-koltsege': 'Total cost of a loan', realertek: 'Real value of money under inflation', realkamat: 'Real interest rate (Fisher equation)',
    arszint: 'Price growth with inflation', 'afa-brutto': 'Gross price (net + VAT)', 'afa-tartalom': 'VAT contained in a gross price', 'netto-ber': 'Net pay (without allowances)', 'munkaltatoi-koltseg': 'Employer’s total wage cost',
    arres: 'Selling price with a markup', hozam: 'Return (ROI)', 'atlag-median': 'Mean, median, mode, range', szoras: 'Standard deviation and variance', 'linearis-regresszio': 'Linear regression and correlation',
    'z-ertek': 'Standardisation (z-score)', 'normalis-eloszlas': 'Normal distribution: P(X < x)', 'standard-hiba': 'Standard error of the mean', konfidencia: 'Half-width of a confidence interval (margin of error)',
    't-proba': 'One-sample t-test statistic', poisson: 'Poisson distribution', csebisev: 'Chebyshev’s inequality', 'rc-idoallando': 'Time constant of an RC circuit', 'rc-toltodes': 'Charging a capacitor (RC)',
    'rc-kisules': 'Discharging a capacitor (RC)', 'induktiv-reaktancia': 'Inductive reactance', 'kapacitiv-reaktancia': 'Capacitive reactance', 'rlc-impedancia': 'Impedance of a series RLC circuit',
    thomson: 'Resonant frequency (Thomson’s formula)', 'hatasos-teljesitmeny': 'Real power (single-phase)', haromfazisu: 'Three-phase power', feszultsegoszto: 'Voltage divider', 'kondenzator-energia': 'Energy stored in a capacitor',
    'tekercs-energia': 'Energy stored in an inductor', 'effektiv-ertek': 'RMS value of a sinusoidal voltage', 'erosites-db': 'Voltage gain in decibels', 'elso-fotetel': 'First law of thermodynamics', carnot: 'Carnot efficiency',
    'hoszivattyu-cop': 'Ideal coefficient of performance of a heat pump (COP)', entropia: 'Entropy change (at constant temperature)', 'izoterm-munka': 'Work of isothermal expansion', adiabatikus: 'Adiabatic process',
    'belso-energia': 'Change in internal energy of an ideal gas', 'stefan-boltzmann': 'Thermal radiation (Stefan–Boltzmann)', arrhenius: 'Arrhenius equation', nernst: 'Nernst equation',
    'npv-irr': 'Net present value (NPV) and internal rate of return (IRR)', capm: 'CAPM (expected return)', gordon: 'Gordon growth model (share value)', orokjaradek: 'Present value of a perpetuity',
    'annuitas-jelenertek': 'Present value of an annuity', wacc: 'Weighted average cost of capital (WACC)'
  };
  K.cats.forEach(function (c) {
    var t = CATS[c.id];
    if (!t) return;
    c.title = t[0];
    (c.subs || []).forEach(function (s) { if (t[1][s[0]]) s[1] = t[1][s[0]]; });
  });
  K.list.forEach(function (f) {
    if (N[f.id]) { f.n = N[f.id]; f._trt = true; }
  });
});
/* small notes inside hand-written formula HTML (data/kepletek.js h: …) – translated by the DOM net */
STUDIE.addLang('en', { '(α radiánban)': '(α in radians)', '(T = állandó)': '(T = constant)', '(p = állandó)': '(p = constant)', '(V = állandó)': '(V = constant)', '(termékek) − Σ Δ': '(products) − Σ Δ', '(kiindulási anyagok)': '(reactants)' });
