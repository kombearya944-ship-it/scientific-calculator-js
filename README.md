<a name="top"></a>
<p align="right">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a> · <a href="./README.ja.md">日本語</a>
</p>

<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/hero.svg">
    <img src="./assets/readme/hero.gif" width="100%" alt="Scientific Calculator. Press 2, power, 8 and equals to get 256.">
  </picture>
</h1>

**SC-01** is a scientific calculator that works offline in your browser. Type a formula, tap the keys or pick up a calculation from history. The display rounds long decimals, but history keeps the exact fraction.

<p align="center">
  <a href="#start">Quick start</a> · <a href="#scientific">Scientific</a> · <a href="#history">History</a> · <a href="#engine">Code & tests</a>
</p>

<p align="center">
  <img src="./assets/readme/en/examples.svg" width="100%" alt="Six examples. 0.1 + 0.2 = 0.3, 200 − 15% = 170, 2⁸ = 256, sin(30°) = 0.5, 5! = 120 and 2(3 + 4) = 14.">
</p>

<a name="start"></a>
<h2>
  <img src="./assets/readme/en/section-start.svg" width="100%" alt="01 · Run it offline">
</h2>

1. Clone the repository or choose **Code → Download ZIP** on GitHub and extract the archive.
2. Open [index.html](./index.html) in a modern browser. Keep the files together. No installation or server is required.
3. Paste the expression below and press <kbd>Enter</kbd>. You should see **23**.

```text
sqrt(81) + 2(3 + 4)
```

**Fix a mistake without starting over.** Try `9 ÷ 0 =`. Press <kbd>Backspace</kbd>, then <kbd>3</kbd> and <kbd>Enter</kbd>. The calculator keeps `9 ÷` in place and returns **3**.

<a name="scientific"></a>
<h2>
  <img src="./assets/readme/en/section-scientific.svg" width="100%" alt="02 · Scientific keys">
</h2>

Press <kbd>S</kbd> or select **Scientific**. To try the calculation below, clear the display, check that the angle unit is **DEG**, then press <kbd>sin</kbd> <kbd>3</kbd> <kbd>0</kbd> <kbd>=</kbd>.

<p align="center">
  <img src="./assets/readme/scientific.webp" width="100%" alt="The landscape keypad showing sin(30°) = 0.5 with the scientific functions on the left and numeric keys on the right.">
</p>

- **Powers.** To reproduce the banner, press <kbd>AC</kbd> <kbd>2</kbd> <kbd>xʸ</kbd> <kbd>8</kbd> <kbd>=</kbd>. The answer is **256**.
- **Angles.** Switch from **DEG** to **RAD**, then paste `sin(pi / 2)` and press <kbd>Enter</kbd> to get **1**.
- **More functions.** Press <kbd>2nd</kbd> for inverse trigonometry, cube root, reciprocal, `eˣ` and `10ˣ`. Press it again to return.

### Keyboard shortcuts

| Action | Keys |
| --- | --- |
| Calculate | <kbd>Enter</kbd> or <kbd>=</kbd> |
| Remove the last input | <kbd>Backspace</kbd> |
| Clear | <kbd>Esc</kbd> or <kbd>Delete</kbd> |
| Change sign | <kbd>F9</kbd> |
| Power, factorial, grouping | `^` `!` `( )` |
| Scientific, history, help | <kbd>S</kbd> · <kbd>H</kbd> · <kbd>?</kbd> |
| Copy or paste | <kbd>Ctrl+C</kbd> / <kbd>Ctrl+V</kbd> · <kbd>⌘C</kbd> / <kbd>⌘V</kbd> on macOS |

<a name="history"></a>
<h2>
  <img src="./assets/readme/en/section-history.svg" width="100%" alt="03 · History and memory">
</h2>

**Try this with one third.** Calculate `1 ÷ 3 =`. Copy the display, paste it back and multiply by three. Now open **History**, select the original division and multiply by three again.

<p align="center">
  <img src="./assets/readme/en/precision.svg" width="100%" alt="Pasting 0.333333333333333 and multiplying by 3 gives 0.999999999999999. Recalling the stored fraction 1/3 and multiplying by 3 gives exactly 1.">
</p>

**History** saves the numerator and denominator of each result. **Copy** takes only the displayed digits. The last 50 results, angle unit and sound setting persist when the browser allows local storage. Use **Clear history** to remove saved results.

**Memory** holds a separate running total until reload. Add or subtract with <kbd>M+</kbd> and <kbd>M−</kbd>, recall with <kbd>MR</kbd> and reset with <kbd>MC</kbd>. <kbd>AC</kbd> leaves memory intact. On short screens, close Scientific to reach the memory keys.

<a name="engine"></a>
<h2>
  <img src="./assets/readme/en/section-engine.svg" width="100%" alt="04 · Inside the engine">
</h2>

The [calculation engine](./calculator.js) reads numbers, operators and functions as math tokens. It applies precedence before evaluating them. For example, multiplication happens first here.

<p align="center">
  <img src="./assets/readme/en/workflow.svg" width="100%" alt="2 + 3 × 4 becomes 2 + (3 × 4), then 2 + 12, then 14.">
</p>

Rational arithmetic uses pairs of `BigInt` values. The keypad accepts 15 digits per number, and the display shows up to 15 significant digits. Roots, logarithms and trigonometry use floating-point approximations. Results must be real and within the supported range.

| Project files | Role |
| --- | --- |
| [index.html](./index.html) | Controls, dialogs and accessible output |
| [styles.css](./styles.css) | Keycaps, responsive layouts and reduced motion |
| [app.js](./app.js) | LCD, input, history, clipboard and sound |
| [calculator.js](./calculator.js) | Expression parser and arithmetic |
| [calculator.test.js](./calculator.test.js) | Regression tests |

### Run the tests

With Node.js 22 or later, run the following command from the project folder.

```sh
node --test calculator.test.js
```

**75 tests passed on Node.js 24.20.0.** The suite checks decimals, operator precedence, percentages, scientific functions, repeated equals, error recovery, pasted formulas and exact history recall.

---

<p align="center">
  <a href="#top">↑ Back to top</a> · <a href="./assets/readme/hero.svg">Static banner</a> · <a href="./assets/readme/hero-motion.json">Animation timing</a>
</p>
