"use strict";

// Keep decimal arithmetic and chained divisions exact. Only transcendental
// functions and fractional powers need to cross into floating-point math.
const Forma = (() => {
  const fail = message => { throw new RangeError(message); };
  const binary = token => ["+", "-", "*", "/", "^"].includes(token);
  const opening = token => typeof token === "string" && token.endsWith("(");
  const numeric = token => typeof token === "string" && /^\d/.test(token);
  const postfix = token => ["%", "!"].includes(token);
  const funcs = ["sin", "cos", "tan", "asin", "acos", "atan", "sqrt", "cbrt",
    "ln", "log", "exp", "ten", "recip", "square"];
  const maxLength = 180;
  const limit = 10n ** 1000n;

  class Value {
    constructor(n, d = 1n) {
      if (d === 0n) fail("Cannot divide by zero");
      if (d < 0n) { n = -n; d = -d; }
      let a = n < 0n ? -n : n, b = d;
      while (b) [a, b] = [b, a % b];
      this.n = n / a;
      this.d = d / a;
      if (this.n >= limit || this.n <= -limit || this.d >= limit) fail("Number out of range");
    }

    static from(input) {
      if (input instanceof Value) return input;
      if (typeof input === "number" && !Number.isFinite(input)) fail("Number out of range");
      const parts = /^([+-]?)(\d+)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(String(input));
      if (!parts) fail("Invalid number");
      const [, sign, whole, decimal = "", exponent = "0"] = parts;
      const shift = Number(exponent) - decimal.length;
      if (Math.abs(shift) > 999 || whole.length + decimal.length > 1000) fail("Number out of range");
      const n = BigInt(sign + whole + decimal);
      return shift < 0 ? new Value(n, 10n ** BigInt(-shift)) : new Value(n * 10n ** BigInt(shift));
    }

    apply(op, other) {
      const { n: a, d: b } = this, { n: c, d } = other;
      switch (op) {
        case "+": return new Value(a*d + b*c, b*d);
        case "-": return new Value(a*d - b*c, b*d);
        case "*": return new Value(a*c, b*d);
        case "/": return new Value(a*d, b*c);
        case "^": {
          if (!a && c < 0n) fail("Cannot divide by zero");
          if (d === 1n && c >= -999n && c <= 999n) {
            if (c < 0n) return new Value(b ** -c, a ** -c);
            return new Value(a ** c, b ** c);
          }
          if (a < 0n && d !== 1n) fail("No real result");
          const result = this.number() ** other.number();
          if (!result && a) fail("Number out of range");
          return Value.from(result);
        }
        default: fail("Invalid operator");
      }
    }

    negate() { return new Value(-this.n, this.d); }

    // Round by integer division, including numbers outside JS's float range.
    format(precision = 15) {
      if (!this.n) return "0";
      const sign = this.n < 0n ? "-" : "";
      const n = this.n < 0n ? -this.n : this.n;
      let exponent = String(n).length - String(this.d).length;
      const shift = BigInt(precision - exponent);
      const scaled = shift >= 0n ? n * 10n ** shift / this.d : n / (this.d * 10n ** -shift);
      if (String(scaled).length === precision) exponent--;
      const places = precision - 1 - exponent;
      const a = n * 10n ** BigInt(Math.max(0, places));
      const b = this.d * 10n ** BigInt(Math.max(0, -places));
      let digits = String((a + b / 2n) / b);
      if (digits.length > precision) exponent++;
      digits = digits.replace(/0+$/, "");
      const point = exponent + 1;
      if (point > precision || point <= -6) {
        return sign + digits[0] + (digits.length > 1 ? "." + digits.slice(1) : "") + "e" + exponent;
      }
      if (point <= 0) return sign + "0." + "0".repeat(-point) + digits;
      if (point >= digits.length) return sign + digits.padEnd(point, "0");
      return sign + digits.slice(0, point) + "." + digits.slice(point);
    }

    number() {
      const x = Number(this.format(17));
      if (!Number.isFinite(x) || (!x && this.n)) fail("Number out of range");
      return x;
    }
  }

  const zero = Value.from(0), one = Value.from(1), hundred = Value.from(100);

  function scientific(name, value, angle) {
    if (name === "square") return value.apply("*", value);
    if (name === "recip") return one.apply("/", value);
    if (name === "ten") return Value.from(10).apply("^", value);
    if (name === "!") {
      if (value.d !== 1n || value.n < 0n) fail("Use a whole number ≥ 0");
      if (value.n > 449n) fail("Number out of range");
      let n = 1n;
      for (let i = 2n; i <= value.n; i++) n *= i;
      return new Value(n);
    }
    const x = value.number();
    const factor = angle === "DEG" ? Math.PI / 180 : 1;
    let y;
    switch (name) {
      case "sin": case "cos": case "tan": {
        const radians = angle === "DEG" ? (x % 360) * factor : x;
        if (name === "tan" && Math.abs(Math.cos(radians)) < 1e-15) fail("Undefined tangent");
        y = Math[name](radians);
        if (Math.abs(y) < 1e-15 && Math.abs(radians) > 1) y = 0;
        break;
      }
      case "asin": case "acos": case "atan": y = Math[name](x) / factor; break;
      case "sqrt": case "cbrt": case "exp": y = Math[name](x); break;
      case "log": case "ln":
        if (x <= 0) fail("Log needs a positive number");
        y = name === "ln" ? Math.log(x) : Math.log10(x);
        break;
      default: fail("Unknown function");
    }
    if (Number.isNaN(y)) fail("No real result");
    if (name === "exp" && y === 0) fail("Number out of range");
    return Value.from(y.toPrecision(15));
  }

  // Parse only the calculator's own tokens. Powers are right-associative
  // and bind more tightly than a leading minus.
  function evaluate(tokens, angle = "DEG") {
    let cursor = 0;
    const peek = () => tokens[cursor];
    const take = () => tokens[cursor++];
    function primary() {
      const t = take();
      let v;
      if (numeric(t) || t instanceof Value) v = Value.from(t);
      else if (t === "pi" || t === "e") v = Value.from(t === "pi" ? Math.PI : Math.E);
      else if (opening(t)) {
        v = sum().value;
        if (take() !== ")") fail("Check parentheses");
        if (t !== "(") v = scientific(t.slice(0, -1), v, angle);
      } else fail("Incomplete expression");
      let percent = false;
      while (postfix(peek())) {
        percent = take() === "%";
        v = percent ? v.apply("/", hundred) : scientific("!", v, angle);
      }
      return { value: v, percent };
    }
    function power() {
      if (peek() === "-" || peek() === "+") {
        const negative = take() === "-";
        const term = power();
        return { value: negative ? term.value.negate() : term.value, percent: term.percent };
      }
      const left = primary();
      if (peek() !== "^") return left;
      const op = take(), right = power().value;
      return { value: left.value.apply(op, right), repeat: { op, right } };
    }
    function product() {
      let left = power();
      while (peek() === "*" || peek() === "/") {
        const op = take(), right = power().value;
        left = { value: left.value.apply(op, right), repeat: { op, right } };
      }
      return left;
    }
    function sum() {
      let left = product();
      while (peek() === "+" || peek() === "-") {
        const op = take(), term = product();
        // A percentage added to or subtracted from a subtotal is relative to it.
        const right = term.percent ? left.value.apply("*", term.value) : term.value;
        left = { value: left.value.apply(op, right), repeat: { op, right } };
      }
      return left;
    }
    const result = sum();
    if (cursor !== tokens.length) fail("Check expression");
    return result;
  }

  const symbols = { "*": "×", "/": "÷", "-": "−", pi: "π", "sqrt(": "√(",
    "cbrt(": "∛(", "recip(": "(1/(", "square(": "sqr(", "ten(": "(10^(" };
  function render(tokens) {
    // An expanded reciprocal or power must stay a single operand on paste.
    const endings = [];
    return tokens.map((t, i) => {
      if (t instanceof Value) return t.n < 0n ? "(" + t.format() + ")" : t.format();
      if (opening(t)) endings.push(t === "recip(" || t === "ten(" ? "))" : ")");
      if (t === ")") return endings.pop();
      const label = symbols[t] || t;
      return binary(t) && i && !opening(tokens[i-1]) && !binary(tokens[i-1])
        ? " " + label + " " : label;
    }).join("");
  }

  function balance(tokens) {
    return tokens.reduce((n, t) => n + (opening(t) ? 1 : t === ")" ? -1 : 0), 0);
  }

  function complete(tokens) {
    return tokens.concat(Array(Math.max(0, balance(tokens))).fill(")"));
  }

  function operandStart(tokens) {
    let i = tokens.length - 1;
    while (postfix(tokens[i])) i--;
    if (tokens[i] === ")") {
      let depth = 1;
      while (depth && i > 0) {
        i--;
        if (tokens[i] === ")") depth++;
        if (opening(tokens[i])) depth--;
      }
    }
    return i;
  }

  const expectsValue = t => t === undefined || binary(t) || opening(t);
  function tokenize(input) {
    if (!input.trim() || input.length > 512) fail("Check pasted expression");
    let text = input.replaceAll("×","*").replaceAll("÷","/").replaceAll("−","-")
      .replaceAll("π"," pi ").replaceAll("√","sqrt").replaceAll("∛","cbrt")
      .replaceAll("sqr(","square(").trim().replace(/=$/, "").trim();
    const result = [];
    while (text) {
      const match = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|^[a-zA-Z]+\(?|^[+*/^%()!-]/.exec(text);
      if (!match) fail("Check pasted expression");
      let t = match[0].toLowerCase();
      if (t.startsWith(".")) t = "0" + t;
      if (/^[a-z]/.test(t) && !["e", "pi"].includes(t) &&
          !(opening(t) && funcs.includes(t.slice(0, -1)))) fail("Unknown function");
      const last = result.at(-1);
      if (!expectsValue(last) && (opening(t) || t === "pi" || t === "e" || numeric(t))) {
        if (numeric(last) && numeric(t)) fail("Check pasted expression");
        result.push("*");
      }
      result.push(t);
      if (result.length > maxLength) fail("Expression too long");
      text = text.slice(match[0].length).trimStart();
    }
    return result;
  }

  class Calculator {
    constructor() {
      this.angle = "DEG";
      this.memory = null;
      this.history = [];
      this.clear();
    }

    clear() {
      this.tokens = [];
      this.equation = "";
      this.error = "";
      this.repeat = null;
      this.done = false;
    }

    get line() {
      if (this.done) return this.equation;
      if (this.tokens.length === 1 && !this.error && numeric(this.tokens[0])) return "";
      return render(this.tokens);
    }

    current() {
      const t = this.tokens, last = t.at(-1);
      if (!t.length || opening(last)) return zero;
      if (binary(last)) {
        if (expectsValue(t.at(-2))) return zero;
        return evaluate(complete(t.slice(0, -1)), this.angle).value;
      }
      if (last === "%" && balance(t) === 0) {
        const { value, repeat } = evaluate(t, this.angle);
        if (repeat && ["+", "-"].includes(repeat.op)) return repeat.right;
        if (!repeat) return value;
      }
      const i = operandStart(t);
      const negative = t[i-1] === "-" && expectsValue(t[i-2]);
      const value = evaluate(t.slice(i), this.angle).value;
      return negative ? value.negate() : value;
    }

    get display() {
      if (this.error) return this.error;
      const last = this.tokens.at(-1);
      if (numeric(last)) {
        const minus = this.tokens.at(-2) === "-" && expectsValue(this.tokens.at(-3));
        return (minus ? "-" : "") + last;
      }
      try { return this.current().format(); }
      catch (error) { return error.message; }
    }

    recall(value) {
      const result = Value.from(value);
      this.clear();
      this.tokens = [result];
      this.done = true;
    }

    recallHistory(row) {
      if (!row.fraction) return this.recall(row.result);
      const [n, d] = row.fraction;
      if (!/^-?\d{1,1000}$/.test(n) || !/^\d{1,1000}$/.test(d)) fail("Invalid record");
      this.recall(new Value(BigInt(n), BigInt(d)));
    }

    finish(tokens) {
      const closed = complete(tokens);
      const { value, repeat } = evaluate(closed, this.angle);
      const formula = render(closed);
      this.recall(value);
      this.equation = formula + " =";
      this.repeat = repeat;
      this.history.unshift({
        formula, result: value.format(), angle: this.angle,
        fraction: [String(value.n), String(value.d)]
      });
      this.history.length = Math.min(50, this.history.length);
    }

    paste(text) {
      try {
        const tokens = tokenize(text);
        evaluate(tokens, this.angle);
        this.clear();
        this.tokens = tokens;
        return "Press = to calculate";
      } catch (error) { return error.message; }
    }

    press(key) {
      try { return this.input(key); }
      catch (error) { this.error = error.message; }
    }

    input(key) {
      if (key === "clear") return this.clear();
      if (key === "angle") { this.angle = this.angle === "DEG" ? "RAD" : "DEG"; return; }
      if (key === "mc") { this.memory = null; return "Memory cleared"; }
      if (key === "mr" && !this.memory) return "Memory is empty";
      if (key === "m+" || key === "m-") {
        if (this.error) return;
        this.memory = (this.memory || zero).apply(key[1], this.current());
        return "M = " + this.memory.format();
      }
      const digit = /^[0-9.]$/.test(key);
      const fresh = digit || ["pi", "e", "(", "mr"].includes(key);
      if (this.error && key !== "back" && !fresh) return;
      if (fresh && (this.done || this.error)) this.clear();
      this.error = "";
      const t = this.tokens, last = t.at(-1), previous = t.at(-2);
      if (key === "=") {
        if (this.done && this.repeat) return this.finish([last, this.repeat.op, this.repeat.right]);
        if (this.done || !t.length) return;
        return this.finish(t);
      }
      if (key === "back") {
        if (this.done) return this.clear();
        if (numeric(last) && last.length > 1 && !last.includes("e")) t[t.length-1] = last.slice(0,-1);
        else t.pop();
        return;
      }
      if (t.length >= maxLength && key !== ")") return "Expression too long";
      this.done = false;
      this.repeat = null;
      if (digit) {
        if (numeric(last)) {
          if (last.includes("e")) return "Use an operator";
          if (key === "." && last.includes(".")) return;
          if (last.replace(".", "").length >= 15 && key !== ".") return "15 digits maximum";
          t[t.length-1] = last === "0" && key !== "." ? key : last + key;
        } else {
          if (!expectsValue(last)) t.push("*");
          t.push(key === "." ? "0." : key);
        }
      } else if (key === "sign") {
        if (expectsValue(last)) {
          if (last === "-" && expectsValue(previous)) t.pop();
          else t.push("-");
        } else {
          const i = operandStart(t);
          if (t[i-1] === "-" && expectsValue(t[i-2])) t.splice(i-1, 1);
          else if (last instanceof Value) t[t.length - 1] = last.negate();
          else t.splice(i, 0, "-");
        }
      } else if (binary(key)) {
        if (last === undefined || opening(last)) {
          if (key === "-") t.push("-");
          else if (!last) t.push(zero, key);
        } else if (binary(last)) {
          if (key === "-" && !expectsValue(previous)) t.push("-");
          else if (expectsValue(previous)) {
            if (binary(previous) && key !== "-") t.splice(-2, 2, key);
          } else t[t.length-1] = key;
        } else t.push(key);
      } else if (key === "(" || key === "pi" || key === "e") {
        if (!expectsValue(last)) t.push("*");
        t.push(key);
      } else if (key === "mr") {
        if (!expectsValue(last)) t.splice(operandStart(t));
        t.push(this.memory);
      } else if (key === ")") {
        if (!expectsValue(last) && balance(t) > 0) t.push(key);
      } else if (postfix(key)) {
        if (!expectsValue(last) && !postfix(last)) t.push(key);
      } else if (funcs.includes(key)) {
        if (expectsValue(last)) t.push(key + "(");
        else {
          let start = operandStart(t);
          if (t[start-1] === "-" && expectsValue(t[start-2])) start--;
          t.splice(start, 0, key + "(");
          t.push(")");
        }
      }
      if (["!", ")", "%"].includes(t.at(-1))) this.current();
    }
  }

  return { Calculator, Value, evaluate, tokenize };
})();

if (typeof module !== "undefined") module.exports = Forma;
