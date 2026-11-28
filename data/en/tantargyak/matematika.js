/* English translation: Mathematics (data/tantargyak/matematika.js). Sections and quiz items are matched by position;
 * the correct answer index comes from the Hungarian file, so option order must stay the same. */
STUDIE.addTr('en', 'subject', 'matematika', {
  title: 'Mathematics',
  description: 'Fractions, percentages, equations, functions, Pythagoras: everyday maths, step by step.',
  intro: 'Maths isn’t magic – it’s **practice**. Every lesson has worked examples, and then you can try it yourself: there is an endless supply of practice problems, and you can reshape the functions with sliders. If you get stuck, look at the solution steps and try again!',
  lessons: {
    tortek: {
      title: 'Fractions: numerator and denominator',
      summary: 'What a fraction means, how to expand and simplify fractions, and how to add, multiply and divide them.',
      sections: [
        { title: 'What does a fraction mean?',
          text: 'A fraction tells you how many equal parts a whole has been divided into and how many of those parts we take. For example, `3/4` (three quarters):\n\n- **denominator (4)**: we cut the pizza into four equal slices,\n- **numerator (3)**: we take three of those slices.\n\nA fraction is really a **division**: `3/4 = 3 ÷ 4 = 0.75`. That is how a fraction becomes a **decimal**.',
          tip: 'If the numerator is larger than the denominator (e.g. `7/4`), the fraction is greater than 1. You can also write it as a mixed number: `7/4 = 1 3/4`.' },
        { title: 'Expanding and simplifying',
          text: 'If you multiply or divide the numerator and the denominator by the **same** number, the value of the fraction does not change.\n\n- **Expanding**: `3/4 = 6/8 = 9/12` (we multiplied by 2, then by 3)\n- **Simplifying**: `12/18 = 2/3` (we divided both by 6)\n\nWhen simplifying, it is best to divide by the **greatest common divisor**: the greatest common divisor of 12 and 18 is 6. If you don’t spot it at once, no problem – you can divide in steps (`12/18 = 6/9 = 2/3`).' },
        { title: 'Adding and subtracting',
          text: 'Only fractions with the **same denominator** can be added directly: add the numerators and keep the denominator. `2/7 + 3/7 = 5/7`.\n\nIf the denominators are different, first bring them to a **common denominator** by expanding.\n\n**Worked example:** `1/2 + 1/3 = ?`\n\n1. Common denominator: both 2 and 3 go into 6.\n2. Expand: `1/2 = 3/6` and `1/3 = 2/6`.\n3. Add the numerators: `3/6 + 2/6 = 5/6`.\n\nSubtraction works the same way: `3/4 − 1/6 = 9/12 − 2/12 = 7/12`.',
          warn: 'A common mistake: `1/2 + 1/3 = 2/5`. That’s wrong! We never add the denominators. Think of the pizza: half a pizza plus a third is more than a half, but 2/5 is less.' },
        { title: 'Multiplying and dividing',
          text: '**Multiplying** is easy: multiply numerator by numerator and denominator by denominator.\n\n`2/3 · 3/5 = 6/15 = 2/5`\n\nTo **divide**, multiply by the **reciprocal** of the divisor (turn it upside down):\n\n`3/4 ÷ 1/2 = 3/4 · 2/1 = 6/4 = 3/2 = 1.5`\n\nThis makes sense too: how many half pizzas fit into three quarters of a pizza? One and a half.' }
      ],
      quiz: [
        { q: 'What is 1/2 + 1/4?', options: ['3/4', '2/6', '1/6', '2/4'], explain: 'The common denominator is 4: 2/4 + 1/4 = 3/4.' },
        { q: 'What is 12/18 in its simplest form?', options: ['2/3', '3/4', '6/8', '4/9'], explain: 'Divide both numbers by 6: 12 ÷ 6 = 2, 18 ÷ 6 = 3.' },
        { q: 'What is 3/4 ÷ 1/2?', options: ['3/2', '3/8', '1/2', '4/3'], explain: 'Instead of dividing, multiply by the reciprocal: 3/4 · 2/1 = 6/4 = 3/2.' },
        { q: 'What is 3/4 as a decimal?', options: ['0.75', '0.34', '1.33', '0.43'], explain: 'A fraction is a division: 3 ÷ 4 = 0.75.' }
      ]
    },
    szazalek: {
      title: 'Percentages in everyday life',
      summary: 'Base, rate and percentage value: working out discounts, VAT and interest in your head and on paper.',
      sections: [
        { title: 'What is a percentage?',
          text: '**Per cent** (%) means hundredth: `1% = 1/100 = 0.01`. If we say “25% of a class wear glasses”, it means that out of every 100 pupils 25 (that is, every fourth one) wear glasses.\n\nThree terms are worth remembering:\n\n- **base**: the whole we calculate from (e.g. 8000 HUF – Hungarian forints),\n- **rate**: how many per cent we are talking about (e.g. 25%),\n- **percentage value**: that many per cent of the base (e.g. 2000 HUF).\n\nThe relationship: `percentage value = base · rate / 100`.' },
        { title: 'Three basic problems',
          text: '**1. What is 25% of 8000 HUF?** (we are looking for the percentage value)\n\n`1% = 8000 / 100 = 80 HUF`, so `25% = 80 · 25 = 2000 HUF`.\n\n**2. What percentage of 24 is 18?** (we are looking for the rate)\n\n`18 / 24 = 0.75`, which is `75%`. (Multiply the decimal by 100.)\n\n**3. 300 is 20% of what?** (we are looking for the base)\n\nIf `20% = 300`, then `1% = 300 / 20 = 15`, so the base is `100% = 1500`.',
          tip: 'For mental maths: 10% is always a tenth of the whole (just move the decimal point one place), 50% is half, 25% is a quarter, and 5% is half of 10%.' },
        { title: 'Discounts and VAT: the multiplier method',
          text: 'If something **decreases by x%**, the new value is `(100 − x)%` of the original. If it **increases by x%**, the new value is `(100 + x)%`. You can work this out with a single multiplication:\n\n- 20% off a pair of shoes costing 12,000 HUF: `12 000 · 0.8 = 9600 HUF`\n- 27% VAT (the Hungarian standard rate) on a net price of 10,000 HUF: `10 000 · 1.27 = 12 700 HUF` gross price\n- Backwards, from gross to net: `12 700 / 1.27 = 10 000 HUF`',
          warn: 'Trap! If a price goes up by 10% and then down by 10%, you do **not** get back to the original: `1000 · 1.1 · 0.9 = 990`. The second 10% is taken from a larger base.' },
        { title: 'Practice', text: 'Work out the percentage value! First find 1%, then multiply.' }
      ],
      quiz: [
        { q: 'What is 15% of 600 HUF?', options: ['90 HUF', '60 HUF', '150 HUF', '40 HUF'], explain: '1% = 6 HUF, so 15% = 6 · 15 = 90 HUF. (Or: 10% = 60, 5% = 30, 90 in total.)' },
        { q: 'A T-shirt costing 5000 HUF is reduced by 30%. What is the new price?', options: ['3500 HUF', '1500 HUF', '4700 HUF', '3000 HUF'], explain: 'The new price is 70% of the original: 5000 · 0.7 = 3500 HUF.' },
        { q: 'What percentage of 48 is 12?', options: ['25%', '12%', '36%', '40%'], explain: '12 / 48 = 0.25, which is 25%.' },
        { q: 'A price of 1000 HUF is raised by 10% and then reduced by 10%. What is it now?', options: ['990 HUF', '1000 HUF', '1010 HUF', '900 HUF'], explain: '1000 · 1.1 = 1100, then 1100 · 0.9 = 990 HUF. The base of the reduction was already larger.' }
      ]
    },
    egyenletek: {
      title: 'Solving equations',
      summary: 'The balance principle: how to find the unknown and how to rearrange a formula.',
      sections: [
        { title: 'The balance principle',
          text: 'An equation is like a **balance scale** in equilibrium. The left and right sides “weigh” the same. If you do the **same** thing to both sides (add, subtract, multiply or divide by a non-zero number), the balance is kept.\n\nThe goal: leave `x` on its own on one side. To do this, we “peel off” the operations around it step by step, always using the inverse operation.\n\n**Worked example:** `3x + 5 = 20`\n\n1. Subtract 5 from both sides: `3x = 15`\n2. Divide both sides by 3: `x = 5`\n3. **Check**: `3 · 5 + 5 = 20`. Correct!' },
        { title: 'When there is x on both sides',
          text: 'First collect the `x` terms on one side and the numbers on the other.\n\n**Example:** `5x − 7 = 2x + 8`\n\n1. Subtract `2x` from both sides: `3x − 7 = 8`\n2. Add 7 to both sides: `3x = 15`\n3. Divide by 3: `x = 5`\n\n**Example with brackets:** `2(x + 3) = 14`\n\n1. Expand the brackets: `2x + 6 = 14`\n2. Subtract 6: `2x = 8`\n3. Divide by 2: `x = 4`\n\n**Example with a fraction:** `x/4 + 1 = 3`\n\n1. Subtract 1: `x/4 = 2`\n2. Multiply by 4: `x = 8`',
          tip: 'Always check! Substitute your answer back into the **original** equation. If both sides are equal, your solution is definitely right.' },
        { title: 'Rearranging formulas',
          text: 'The same method works for formulas in physics and in trades. From [[#/lecke/villanyszereles/alapfogalmak|Ohm’s law]] in the form `U = R · I`, for example:\n\n- If you need `I`: divide both sides by `R` → `I = U / R`\n- If you need `R`: divide by `I` → `R = U / I`\n\nOr with speed: `v = s / t`. If you need the distance, multiply by `t`: `s = v · t`. If you drive at 90 km/h for 2 hours, `s = 90 · 2 = 180 km`.' },
        { title: 'Formula practice: Ohm’s law', text: 'Here you always have to rearrange `U = R · I` into the right form.' }
      ],
      quiz: [
        { q: 'What is x if 4x − 3 = 17?', options: ['5', '3.5', '20', '14'], explain: 'Add 3: 4x = 20, then divide by 4: x = 5.' },
        { q: 'What is x if 2(x − 1) = 10?', options: ['6', '5', '4', '11'], explain: 'Expand the brackets: 2x − 2 = 10, so 2x = 12, x = 6.' },
        { q: 'How do you express t from the formula v = s / t?', options: ['t = s / v', 't = v · s', 't = v / s', 't = s − v'], explain: 'Multiply by t: v · t = s, then divide by v: t = s / v.' },
        { q: 'What are you allowed to do to the two sides of an equation?', options: ['The same operation on both sides (except multiplying or dividing by zero)', 'Change only the left side', 'Multiply both by zero', 'Add to one side and subtract from the other'], explain: 'The balance principle: if you do the same thing to both sides (without multiplying or dividing by zero), the equality holds.' }
      ]
    },
    'linearis-fuggveny': {
      title: 'Linear functions',
      summary: 'The straight line y = m·x + b: slope, intercept, root, and how it describes everyday situations.',
      sections: [
        { title: 'What is a function?',
          text: 'A **function** is a rule that assigns exactly one output (`y`) to every input (`x`). For example: “double the number and add one”. We write this as `y = 2x + 1`.\n\nYou can make a **table of values**:\n\n- `x = 0` → `y = 1`\n- `x = 1` → `y = 3`\n- `x = 2` → `y = 5`\n\nIf you plot these points on a **coordinate grid**, they lie on a straight line. That is why this is called a **linear** function.' },
        { title: 'Slope and intercept',
          text: 'In the form `y = m · x + b`, two numbers decide everything:\n\n- **m (slope, gradient)**: how far the line goes up when you step one unit to the right. If `m > 0` the line rises, if `m < 0` it falls, if `m = 0` it is horizontal.\n- **b (y-intercept)**: where the line crosses the y-axis, at the point `(0, b)`.\n\nYou can calculate the slope from two points: `m = (y₂ − y₁) / (x₂ − x₁)`. For the line through `(1, 3)` and `(4, 9)`: `m = (9 − 3) / (4 − 1) = 6 / 3 = 2`.\n\nThe **root** (x-intercept) is where the line crosses the x-axis, i.e. where `y = 0`. For `y = 2x + 1`: `2x + 1 = 0`, so `x = −0.5`.' },
        { title: 'Where will you meet it?',
          text: 'Anywhere there is a **fixed part** and a part that **grows at a steady rate**.\n\n**Example:** an imaginary taxi has a starting fee of 1000 HUF and charges 400 HUF per kilometre. The fare: `y = 400x + 1000`, where `x` is the distance in kilometres.\n\n- 5 km: `400 · 5 + 1000 = 3000 HUF`\n- 12 km: `400 · 12 + 1000 = 5800 HUF`\n\nHere the slope (400) is the price per kilometre and the intercept (1000) is the starting fee. A phone bill with a monthly fee, or an electricity bill with a standing charge and a price per kWh, works the same way.',
          tip: 'Use the slider to make m negative: the line now slopes “downhill”. This is how you could describe the fuel running out of the tank as you drive more and more kilometres.' }
      ],
      quiz: [
        { q: 'Where does the line y = 3x − 4 cross the y-axis?', options: ['(0, −4)', '(0, 3)', '(−4, 0)', '(3, 0)'], explain: 'On the y-axis x = 0, so y = −4. That is exactly the value of b.' },
        { q: 'What is the root of the function y = 2x − 6?', options: ['x = 3', 'x = −6', 'x = 6', 'x = −3'], explain: '2x − 6 = 0, so 2x = 6, x = 3.' },
        { q: 'What is the slope of the line through (0, 1) and (2, 7)?', options: ['3', '2', '6', '4'], explain: 'm = (7 − 1) / (2 − 0) = 6 / 2 = 3.' },
        { q: 'What does the line y = −2x + 5 do?', options: ['It decreases', 'It increases', 'It is horizontal', 'It is vertical'], explain: 'The slope is negative (−2), so the line falls as you move to the right.' }
      ]
    },
    pitagorasz: {
      title: 'Pythagoras’ theorem',
      summary: 'The relationship between the sides of a right-angled triangle, and how bricklayers, carpenters and map makers use it.',
      sections: [
        { title: 'The theorem',
          text: 'In a **right-angled triangle**, the two sides that form the right angle are the **legs** (`a` and `b`), and the longest side, opposite the right angle, is the **hypotenuse** (`c`).\n\nPythagoras’ theorem states:\n\n`a² + b² = c²`\n\nIn other words, the areas of the squares drawn on the two legs add up to the area of the square drawn on the hypotenuse. The theorem is named after the ancient Greek Pythagoras, but the Babylonians knew and used it long before him.' },
        { title: 'Worked examples',
          text: '**Ladder:** the foot of a 5 m ladder is 3 m from the wall. How high up the wall does it reach?\n\n`3² + b² = 5²` → `9 + b² = 25` → `b² = 16` → `b = 4 m`\n\n**Screen diagonal:** a TV screen is 80 cm wide and 45 cm high. How long is its diagonal?\n\n`c² = 80² + 45² = 6400 + 2025 = 8425` → `c = √8425 ≈ 91.8 cm`\n\nThat is about 36 inches (1 inch = 2.54 cm), so this is a “36-inch” TV.\n\n**Distance on a coordinate grid:** between the points `(1, 2)` and `(4, 6)` the horizontal difference is 3 and the vertical difference is 4 units, so the distance is `√(3² + 4²) = √25 = 5`.',
          tip: 'The hypotenuse is always the **longest** side. If your calculation makes a leg longer, you have probably swapped a and c somewhere.' },
        { title: 'The 3–4–5 rule in practice',
          text: 'The theorem is also true **in reverse**: if the sides of a triangle satisfy `a² + b² = c²`, the triangle is right-angled. Bricklayers and carpenters have used this for ages: they measure 60 cm in one direction and 80 cm in the other, and if the distance between the two points is exactly 100 cm, the corner is a right angle (`60² + 80² = 3600 + 6400 = 10 000 = 100²`).\n\nWhole numbers that satisfy the theorem are called **Pythagorean triples**:\n\n- 3, 4, 5\n- 5, 12, 13\n- 8, 15, 17\n- 6, 8, 10 (twice 3, 4, 5)' }
      ],
      quiz: [
        { q: 'How long is the hypotenuse if the legs are 6 and 8 units long?', options: ['10', '14', '12', '48'], explain: '6² + 8² = 36 + 64 = 100, and √100 = 10.' },
        { q: 'Which side is the hypotenuse?', options: ['The side opposite the right angle', 'The shortest side', 'Any of the sides', 'One of the sides next to the right angle'], explain: 'The hypotenuse is opposite the right angle and is always the longest side.' },
        { q: 'One end of a 13 m rope is on the ground, 5 m from the foot of a pole; the other end is at the top of the pole. How tall is the pole?', options: ['12 m', '8 m', '18 m', '√194 m'], explain: '5² + b² = 13², 25 + b² = 169, b² = 144, b = 12 m.' },
        { q: 'Is a triangle with sides 7, 8 and 11 right-angled?', options: ['No', 'Yes', 'Only if it is isosceles', 'It cannot be decided'], explain: '7² + 8² = 49 + 64 = 113, but 11² = 121. Since they are not equal, the triangle is not right-angled.' }
      ]
    },
    masodfoku: {
      title: 'Quadratic functions and equations',
      summary: 'The parabola, the discriminant and the quadratic formula: this is how you solve any quadratic equation.',
      sections: [
        { title: 'The parabola',
          text: 'The general form of a **quadratic function** is `y = a·x² + b·x + c`, where `a ≠ 0`. Its graph is a **parabola**.\n\n- If `a > 0`, the parabola opens upwards (like a smiling mouth) and its vertex is the lowest point.\n- If `a < 0`, it opens downwards and the vertex is the highest point.\n- The larger the absolute value of `a`, the narrower the parabola.\n\nThe x-coordinate of the **vertex** is `x = −b / (2a)`. Substitute it back to get the y-coordinate.\n\nA thrown ball flies along a parabola, and the cross-section of a satellite dish has this shape too.' },
        { title: 'The quadratic formula',
          text: 'The solutions (roots) of the equation `a·x² + b·x + c = 0` are where the parabola crosses the x-axis. They are given by the **quadratic formula**:\n\n`x₁,₂ = (−b ± √(b² − 4ac)) / (2a)`\n\nThe expression under the square root is the **discriminant**: `D = b² − 4ac`. It tells you in advance how many solutions there are:\n\n- `D > 0`: **two** different real solutions,\n- `D = 0`: **one** solution (the vertex of the parabola lies exactly on the x-axis),\n- `D < 0`: **no** real solution (the parabola never reaches the x-axis).',
          warn: 'The most common mistake is the sign. If `b = −5`, then `−b = 5` and `b² = 25` (not −25!). Always write it in brackets: `(−5)² = 25`.' },
        { title: 'Worked examples',
          text: '**Example 1:** `x² − 5x + 6 = 0`\n\nHere `a = 1`, `b = −5`, `c = 6`.\n\n1. Discriminant: `D = (−5)² − 4 · 1 · 6 = 25 − 24 = 1`\n2. Quadratic formula: `x = (5 ± √1) / 2 = (5 ± 1) / 2`\n3. Roots: `x₁ = 6 / 2 = 3` and `x₂ = 4 / 2 = 2`\n4. Check: `3² − 5 · 3 + 6 = 9 − 15 + 6 = 0`. Correct!\n\n**Example 2:** `x² + 2x + 1 = 0`. Here `D = 4 − 4 = 0`, so there is a single root: `x = −2 / 2 = −1`.\n\n**Example 3:** `x² + x + 1 = 0`. Here `D = 1 − 4 = −3 < 0`, so there is no real solution.\n\n**Incomplete equation:** to solve `2x² − 8 = 0` you don’t need the formula: `x² = 4`, so `x = 2` or `x = −2`.' },
        { title: 'Factorised form and a physics example',
          text: 'If you know the roots, the equation can also be written as a product: `x² − 5x + 6 = (x − 2)(x − 3)`. This is the **factorised form**. A product is zero when one of its factors is zero, which also shows that the roots are 2 and 3.\n\n**Vieta’s formulas** give a quick check: `x₁ + x₂ = −b / a` and `x₁ · x₂ = c / a`. In the first example `2 + 3 = 5` and `2 · 3 = 6`. Correct!\n\n**Physics example:** the height (in metres) of a ball thrown straight up is approximately `h = 20t − 5t²`, where `t` is the time in seconds. When does it land? `20t − 5t² = 0` → `5t(4 − t) = 0` → `t = 0` (it sets off) or `t = 4 s` (it lands). The highest point is halfway between: at `t = 2 s`, `h = 40 − 20 = 20 m`.',
          tip: 'Try it with the sliders above: set `a = 1`, `b = −5`, `c = 6` and check that the roots really are 2 and 3!' }
      ],
      quiz: [
        { q: 'What is the discriminant of the equation x² − 4x + 4 = 0?', options: ['0', '32', '−16', '8'], explain: 'D = (−4)² − 4 · 1 · 4 = 16 − 16 = 0, so there is one solution: x = 2.' },
        { q: 'What are the solutions of x² − 7x + 10 = 0?', options: ['2 and 5', '−2 and −5', '1 and 10', '3 and 4'], explain: 'D = 49 − 40 = 9, x = (7 ± 3) / 2, so 5 and 2. Check: 2 + 5 = 7, 2 · 5 = 10.' },
        { q: 'How many real solutions does a quadratic equation have if D < 0?', options: ['None', 'One', 'Two', 'Infinitely many'], explain: 'You cannot take a real square root of a negative number: the parabola does not cross the x-axis.' },
        { q: 'Which way does the parabola y = −2x² + 3 open?', options: ['Downwards', 'Upwards', 'To the right', 'It is not a parabola'], explain: 'The coefficient of x² (a = −2) is negative, so the parabola opens downwards and its vertex (0, 3) is its highest point.' }
      ]
    }
  }
});
