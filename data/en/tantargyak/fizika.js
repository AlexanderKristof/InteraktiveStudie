/* English translation: Physics (data/tantargyak/fizika.js). Sections and quiz items are matched by position. */
STUDIE.addTr('en', 'subject', 'fizika', {
  title: 'Physics',
  description: 'Motion, force, energy, electricity, atoms and waves: the rules of how the world works, through experiments.',
  intro: 'Physics investigates **the rules by which** nature works, from a ball to an electric car. Every lesson has an experiment or practice task you can try: move the sliders and watch what changes. You don’t need to memorise the formulas – you need to understand what they say.',
  lessons: {
    'mertekegysegek-mozgas': {
      title: 'Units and motion',
      summary: 'SI units, converting between units, and how we describe speed and acceleration.',
      sections: [
        { title: 'Why do we need units?',
          text: 'A quantity consists of **a number and a unit**: `5 m`, `20 s`, `3 kg`. Without a unit the number means nothing: “5” could be 5 metres or 5 kilometres.\n\nScience uses the **International System of Units (SI)**. The most important of its seven base units are:\n\n- **metre (m)**: length\n- **kilogram (kg)**: mass\n- **second (s)**: time\n- **ampere (A)**: electric current\n- **kelvin (K)**: temperature\n\n(The other two are the mole and the candela.) All other units are derived from these, e.g. the unit of speed is `m/s`, and the unit of force is the newton: `1 N = 1 kg · m/s²`.' },
        { title: 'Prefixes and conversion',
          text: 'For very large and very small numbers we use **prefixes**:\n\n- **k (kilo)** = 1000, e.g. 1 km = 1000 m\n- **M (mega)** = 1 000 000\n- **c (centi)** = 1/100, e.g. 1 cm = 0.01 m\n- **m (milli)** = 1/1000, e.g. 1 mm = 0.001 m, 1 mA = 0.001 A\n- **μ (micro)** = 1/1 000 000\n\nThe most common conversion is for speed: `1 m/s = 3.6 km/h`. So to go from km/h to m/s, **divide by 3.6**: `72 km/h = 72 / 3.6 = 20 m/s`.',
          tip: 'A quick mental check: an hour is 3600 seconds and a kilometre is 1000 metres. 3600 / 1000 = 3.6.' },
        { title: 'Speed and acceleration',
          text: '**Speed** tells you how much distance you cover per unit of time: `v = s / t`.\n\nExample: you run 100 m in 12.5 s: `v = 100 / 12.5 = 8 m/s` (that is 28.8 km/h).\n\n**Acceleration** tells you how much the speed changes each second: `a = Δv / Δt`, measured in `m/s²`. If a car speeds up from 0 to 100 km/h (27.8 m/s) in 10 s, then `a ≈ 27.8 / 10 ≈ 2.8 m/s²`.\n\nIn **uniform motion** the speed is constant and the distance grows evenly: `s = v · t`. In **uniformly accelerated motion** starting from rest, `s = a · t² / 2`.' },
        { title: 'Practice: rearranging equations', text: 'In physics problems you always have to express the unknown. If `s = v · t`, then `t = s / v`. Practise rearranging equations!' }
      ],
      quiz: [
        { q: 'How many m/s is 90 km/h?', options: ['25 m/s', '324 m/s', '90 m/s', '9 m/s'], explain: '90 / 3.6 = 25 m/s.' },
        { q: 'What is the unit of acceleration?', options: ['m/s²', 'm/s', 'km/h', 'N'], explain: 'It is the change in speed (m/s) per second: m/s².' },
        { q: 'How far does a car travelling at a steady 20 m/s go in 30 s?', options: ['600 m', '50 m', '1.5 m', '10 m'], explain: 's = v · t = 20 · 30 = 600 m.' },
        { q: 'How many amperes is 250 mA?', options: ['0.25 A', '2.5 A', '25 A', '250 000 A'], explain: 'Milli means one thousandth: 250 / 1000 = 0.25 A.' }
      ]
    },
    newton: {
      title: 'Force and Newton’s laws',
      summary: 'What force is, the difference between mass and weight, and Newton’s three laws.',
      sections: [
        { title: 'Mass and weight',
          text: 'A **force** is an interaction that can change the motion of a body or deform it. Its unit is the **newton (N)**.\n\nIn everyday speech we mix them up, but in physics they are different:\n\n- **Mass (m, kg)** describes the amount of matter in a body and its inertia. It is the same on the Moon.\n- **Weight (W, N)** is the force with which a body presses on its support or pulls on what it hangs from. On Earth `W = m · g`, where `g ≈ 9.81 m/s²`.\n\nA person of 50 kg weighs about `50 · 9.81 ≈ 490 N` on Earth, but only about 81 N on the Moon (g ≈ 1.62 m/s²). Their mass is 50 kg in both places.' },
        { title: 'Newton’s three laws',
          text: '1. **The law of inertia**: a body stays at rest or keeps moving in a straight line at constant speed unless the force of another body or a field changes this. That is why you lurch forward when the bus brakes suddenly – and why you need a seat belt.\n2. **The fundamental law of dynamics**: `F = m · a`. The same force accelerates a lighter body more. To accelerate a 1000 kg car at 2 m/s² you need a resultant force of `F = 1000 · 2 = 2000 N`.\n3. **The law of action and reaction**: if body A exerts a force on body B, then B exerts an equal and opposite force on A. A rocket pushes gas backwards, and the gas pushes the rocket forwards.',
          tip: 'Action and reaction always act on **two different bodies**, so they do not “cancel each other out”.' },
        { title: 'Projectile motion: experiment!',
          text: 'When you throw a ball, two motions happen at once (ignoring air resistance):\n\n- **Horizontally** no force acts on it, so it moves at a steady speed (Newton’s first law).\n- **Vertically** gravity accelerates it downwards (Newton’s second law, `a = g`).\n\nTogether they give a **parabolic** path. On level ground you can throw furthest at an angle of **45°**. Try it, and see what changes on the Moon or on Jupiter!' }
      ],
      quiz: [
        { q: 'What force is needed to accelerate a 2 kg body at 3 m/s²?', options: ['6 N', '1.5 N', '5 N', '0.67 N'], explain: 'F = m · a = 2 · 3 = 6 N.' },
        { q: 'What changes when a body is taken from the Earth to the Moon?', options: ['Its weight', 'Its mass', 'Both', 'Neither'], explain: 'Mass is constant; weight is W = m · g, and g is smaller on the Moon.' },
        { q: 'Which law explains why you lurch forward when the bus brakes?', options: ['The law of inertia (Newton’s first law)', 'The law of action and reaction', 'Ohm’s law', 'Pascal’s law'], explain: 'Your body would keep moving while the bus slows down.' },
        { q: 'On level ground, at what angle does a thrown body fly furthest (without air resistance)?', options: ['45°', '30°', '60°', '90°'], explain: 'The range is v²·sin(2α)/g, which is largest when 2α = 90°, i.e. α = 45°.' }
      ]
    },
    'energia-munka': {
      title: 'Energy, work and power',
      summary: 'Kinetic and potential energy, conservation of energy, power and efficiency.',
      sections: [
        { title: 'Work',
          text: 'In physics you do **work** when you exert a force on a body and the body moves in the direction of the force: `W = F · s`. Its unit is the **joule (J)**: `1 J = 1 N · 1 m`.\n\nExample: you lift a 20 kg sack (weight about 200 N) to a height of 1.5 m: `W = 200 · 1.5 = 300 J`.\n\nIf you just hold a heavy bag and it doesn’t move, you do no work in the physical sense, even though you get tired. (Your muscles use energy, but that is not work done on the bag.)' },
        { title: 'Forms of energy',
          text: '**Energy** is the ability to do work. Some of its forms:\n\n- **Kinetic energy**: `E = ½ · m · v²`. Speed is **squared**: at twice the speed there is four times the energy. That is why the braking distance is four times as long too!\n- **Gravitational potential energy**: `E = m · g · h`.\n- There is also thermal energy, chemical energy (petrol, batteries), electrical energy and nuclear energy.\n\nThe **law of conservation of energy**: energy is neither created nor destroyed, it only changes from one form to another. At the top, a roller coaster has potential energy, which turns into kinetic energy on the way down, and friction turns part of it into heat.',
          tip: 'The kWh on your electricity bill is energy too: `1 kWh = 1000 W · 3600 s = 3 600 000 J`.' },
        { title: 'Power and efficiency',
          text: '**Power** tells you how fast work is done: `P = W / t`, measured in **watts (W)**: `1 W = 1 J / s`.\n\nMachines turn only part of the energy put in into a useful form; the rest mostly becomes heat. **Efficiency**:\n\n`η = useful energy / energy input · 100%`\n\nExample: an LED bulb takes 10 W, of which about 4 W becomes light: its efficiency is 40%. For an old incandescent bulb it is only about 5%! A petrol engine is about 30% efficient, an electric motor about 90%. Practise percentage calculations!' }
      ],
      quiz: [
        { q: 'By what factor does kinetic energy increase if the speed doubles?', options: ['Four times', 'Two times', 'Eight times', 'It does not change'], explain: 'E = ½ · m · v²; because of v², 2² = 4.' },
        { q: 'How much work do you do if you push a box 4 m with a force of 50 N in the direction of the force?', options: ['200 J', '12.5 J', '54 J', '0.08 J'], explain: 'W = F · s = 50 · 4 = 200 J.' },
        { q: 'What is the efficiency if 50 J of an energy input of 200 J is useful?', options: ['25%', '50%', '75%', '400%'], explain: 'η = 50 / 200 = 0.25 = 25%.' },
        { q: 'What is the unit of power?', options: ['watt (W)', 'joule (J)', 'newton (N)', 'kilowatt-hour (kWh)'], explain: 'A watt is a joule per second. The kWh is a unit of energy.' }
      ]
    },
    elektromossag: {
      title: 'Basics of electricity',
      summary: 'Charge, current, voltage, resistance, Ohm’s law and circuits, with experiments.',
      sections: [
        { title: 'Charge and current',
          text: 'Matter is made of atoms, and atoms contain positive **protons** and negative **electrons** (see the [[atom|atom explorer]]). Like charges repel, unlike charges attract.\n\n- In **conductors** (e.g. copper, aluminium) the outer electrons can move freely between the atoms.\n- In **insulators** (plastic, glass, rubber) the electrons are bound, and hardly any current flows.\n\n**Electric current** is the ordered flow of charge. **Current** (I, ampere) tells you how much charge passes through a cross-section of the conductor per second. **Voltage** (U, volt) drives the current, like water pressure drives water.',
          tip: 'The “conventional” direction of current is from plus to minus, even though in metals the electrons actually move the other way, from minus to plus. This is a historical convention.' },
        { title: 'Ohm’s law',
          text: 'The current through a conductor is directly proportional to the voltage and inversely proportional to the resistance:\n\n`I = U / R`, that is `U = R · I`.\n\n**Resistance** (R, ohm, Ω) shows how strongly the conductor opposes the current. A longer and thinner wire has a higher resistance. Try it: double the voltage and watch the current!' },
        { title: 'Series and parallel circuits',
          text: '- For resistors in **series**, the current is the same everywhere and the resistances add up: `Re = R1 + R2`.\n- For resistors in **parallel**, the voltage across each is the same and the **reciprocals** add up: `1/Re = 1/R1 + 1/R2`. The total is always **smaller** than even the smallest resistance.\n\nExample: 6 Ω and 3 Ω in parallel: `1/Re = 1/6 + 2/6 = 3/6`, so `Re = 2 Ω`. In the circuits leaving a home’s consumer unit, the appliances are connected in parallel – see the [[elosztoszekreny|consumer unit explorer]].' },
        { title: 'Practice', text: 'Calculate with Ohm’s law until it becomes second nature! Then, at the end of the lesson, practise adding fractions too: working out `1/R1 + 1/R2` needs a common denominator.' }
      ],
      quiz: [
        { q: 'What is the current if U = 9 V and R = 3 Ω?', options: ['3 A', '27 A', '0.33 A', '12 A'], explain: 'I = U / R = 9 / 3 = 3 A.' },
        { q: 'What is the total resistance of two 6 Ω resistors in series?', options: ['12 Ω', '3 Ω', '6 Ω', '36 Ω'], explain: 'In series they add up: 6 + 6 = 12 Ω.' },
        { q: 'What is the total resistance of 6 Ω and 3 Ω in parallel?', options: ['2 Ω', '9 Ω', '4.5 Ω', '18 Ω'], explain: '1/Re = 1/6 + 1/3 = 1/2, so Re = 2 Ω.' },
        { q: 'What carries the current in metals?', options: ['Freely moving electrons', 'Protons', 'Neutrons', 'Atomic nuclei'], explain: 'The outer electrons of metal atoms move freely in the crystal lattice.' }
      ]
    },
    atom: {
      title: 'The structure of the atom',
      summary: 'Proton, neutron, electron: build an atom and see what turns it into a different element, an isotope or an ion.',
      sections: [
        { title: 'What is inside an atom?',
          text: 'All matter is made of **atoms**. At the centre of an atom is the tiny but very dense **nucleus**, which contains:\n\n- positively charged **protons**,\n- neutral **neutrons**.\n\nAround the nucleus, in the **electron cloud**, move the negatively charged **electrons**. An electron has about 1836 times less mass than a proton, so almost all of an atom’s mass is in the nucleus.\n\nIn 1911 **Rutherford** fired alpha particles at gold foil and discovered that the atom is mostly “empty”: if the nucleus were a pea in the middle of a stadium, the electrons would be orbiting in the stands. You can also look at the parts of the atom in the [[atom|atom explorer]].' },
        { title: 'Atomic number, mass number, isotope, ion',
          text: '- The **atomic number (Z)** is the number of protons. It decides which **element** it is: 1 proton = hydrogen, 6 = carbon, 8 = oxygen. The periodic table lists the elements by atomic number.\n- The **mass number (A)** is the total number of protons and neutrons.\n- **Isotopes** are versions of the same element with different numbers of neutrons. E.g. carbon-12 (6 neutrons) is stable, carbon-14 (8 neutrons) is radioactive; it is used for radiocarbon dating in archaeology.\n- An **ion** is an atom with more or fewer electrons than protons. If it gives away an electron, it becomes a **positive ion** (e.g. Na⁺); if it gains one, a **negative ion** (e.g. Cl⁻).' },
        { title: 'Electron shells and chemistry',
          text: 'Electrons are arranged in **shells**. The first shell holds at most 2 electrons, the second at most 8 (for the first 20 elements the third shell is also “full” with 8 electrons).\n\nThe chemical behaviour of an atom is determined by the electrons in its **outermost shell** (valence electrons). The noble gases (helium, neon, argon) have a full outer shell, so they hardly react with anything. Sodium has 1 outer electron and gives it away easily; chlorine has 7 and happily takes one more: this is how table salt (NaCl) forms.\n\n**Silicon** is special because of its 4 outer electrons: semiconductors, transistors and processors are made from it. See the [[tranzisztor|transistor explorer]].',
          tip: 'Try it in the atom builder: 11 protons and 10 electrons = sodium ion (Na⁺), 17 protons and 18 electrons = chloride ion (Cl⁻).' }
      ],
      quiz: [
        { q: 'What determines which element an atom is?', options: ['The number of protons (atomic number)', 'The number of neutrons', 'The number of electrons', 'The size of the atom'], explain: 'The atomic number is the number of protons; if it changes, it becomes a different element.' },
        { q: 'What is the difference between carbon-12 and carbon-14?', options: ['The number of neutrons', 'The number of protons', 'The number of electron shells', 'Nothing'], explain: 'Both have 6 protons; carbon-12 has 6 neutrons, carbon-14 has 8.' },
        { q: 'What does an atom become if it gives away an electron?', options: ['A positive ion', 'A negative ion', 'A different element', 'An isotope'], explain: 'Fewer electrons than protons: its charge becomes positive.' },
        { q: 'Where is almost all of an atom’s mass?', options: ['In the nucleus', 'In the electrons', 'Spread out evenly', 'Between the electron shells'], explain: 'Protons and neutrons are about 1836 times heavier than electrons.' },
        { q: 'What is the mass number of an atom with 8 protons and 8 neutrons?', options: ['16', '8', '24', '0'], explain: 'Mass number = protons + neutrons = 8 + 8 = 16 (oxygen-16).' }
      ]
    },
    'hullamok-feny': {
      title: 'Waves, sound and light',
      summary: 'Wavelength, frequency and wave speed, sound and the electromagnetic spectrum.',
      sections: [
        { title: 'What is a wave?',
          text: 'A **wave** is a vibration travelling through space. The material itself doesn’t travel along, it just vibrates in place: a “Mexican wave” runs around a stadium, but the spectators stay in their seats. A wave carries **energy**, not matter.\n\nIts properties:\n\n- **Wavelength (λ, lambda)**: the distance between two neighbouring crests, in metres.\n- **Frequency (f)**: how many vibrations happen per second, in **hertz (Hz)**.\n- **Period (T)**: the time of one vibration, `T = 1 / f`.\n- **Amplitude**: the size of the displacement (for sound this is loudness, for light brightness).\n\nThe most important relationship: `c = λ · f`, that is wave speed = wavelength × frequency.' },
        { title: 'Sound',
          text: '**Sound** is a vibration in the pressure of air (or another medium), a **longitudinal** wave: the particles vibrate along the direction of travel. In air it travels at about **340 m/s**, in water at about 1500 m/s, and in a vacuum not at all, because there is nothing to vibrate.\n\nHumans hear sounds between about **20 Hz and 20,000 Hz**. Above that is **ultrasound** (used e.g. by parking sensors and medical ultrasound scans).\n\nExample: the musical note “A” is 440 Hz. Its wavelength: `λ = c / f = 340 / 440 ≈ 0.77 m`.',
          tip: 'In a thunderstorm, count the seconds between the flash and the thunder and divide by 3: that is roughly how many kilometres away the lightning struck, because sound travels 1 km in about 3 s while the light arrives almost instantly.' },
        { title: 'Light and the electromagnetic spectrum',
          text: '**Light** is an electromagnetic wave: it is **transverse** (the vibration is perpendicular to the direction of travel) and it **travels even in a vacuum**, at an enormous speed: `c ≈ 300,000 km/s`. It takes about 8 minutes 20 seconds to reach us from the Sun.\n\nVisible light is only a small part of the **electromagnetic spectrum**, in order of increasing frequency (decreasing wavelength):\n\n1. **Radio waves** (radio, Wi-Fi, mobile phones)\n2. **Microwaves** (microwave ovens, radar)\n3. **Infrared** (thermal radiation, remote controls)\n4. **Visible light**: between about 380 nm (violet) and 750 nm (red)\n5. **Ultraviolet (UV)**: causes sunburn\n6. **X-rays**\n7. **Gamma rays**\n\nThe higher the frequency, the more energy the radiation carries. That is why UV, X-rays and gamma rays are dangerous to living cells.',
          warn: 'Never look directly at the Sun or into a laser beam, not even briefly! The lens of the eye focuses the light onto the retina and can cause permanent damage to your sight.' },
        { title: 'Reflection and refraction',
          text: '- **Reflection**: light bounces off a mirror at the same angle as it arrived (angle of incidence = angle of reflection).\n- **Refraction**: when light passes from one medium into another (e.g. from air into water), its speed changes, and so its direction **bends**. That is why a straw in a glass looks “broken”.\n\nDifferent colours of light bend slightly differently, which is why a **prism** and a raindrop split white light into a **rainbow**. The lenses of glasses, cameras and microscopes all use refraction.' }
      ],
      quiz: [
        { q: 'What is the speed of a sound with a wavelength of 2 m and a frequency of 170 Hz?', options: ['340 m/s', '85 m/s', '172 m/s', '0.012 m/s'], explain: 'c = λ · f = 2 · 170 = 340 m/s.' },
        { q: 'Why does sound not travel in space?', options: ['Because there is no medium that could vibrate', 'Because it is too cold', 'Because light drowns it out', 'Because it would be too fast'], explain: 'Sound is a mechanical wave and needs matter; light, however, travels in a vacuum too.' },
        { q: 'Which has the highest frequency?', options: ['Gamma rays', 'Radio waves', 'Visible light', 'Infrared'], explain: 'Gamma rays are at the end of the spectrum, with the highest frequency and energy.' },
        { q: 'What is the approximate speed of light in a vacuum?', options: ['300,000 km/s', '340 m/s', '300 km/h', '1500 m/s'], explain: 'c ≈ 3 · 10⁸ m/s. 340 m/s is the speed of sound in air.' },
        { q: 'What is the period if the frequency is 50 Hz?', options: ['0.02 s', '50 s', '0.5 s', '2 s'], explain: 'T = 1 / f = 1 / 50 = 0.02 s. The mains AC frequency in Europe is also 50 Hz.' }
      ]
    }
  }
});
