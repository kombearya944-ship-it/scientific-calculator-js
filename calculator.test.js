"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Calculator, Value, tokenize, evaluate } = require("./calculator");

function enter(keys, calc = new Calculator()) {
  for (const key of keys) calc.press(key);
  return calc;
}

for (const [keys, expected] of [
  ["2+3*4=", "14"], ["(2+3)*4=", "20"], ["2(6+1)=", "14"], ["(1+2)(3+4)=", "21"],
  ["2--3=", "5"], ["2+-3=", "-1"],
  ["9/3/3=", "1"], ["0.1+0.2=", "0.3"], ["1/3*3=", "1"], ["1/6=", "0.166666666666667"],
  ["1.2.3+4=", "5.23"], [".25*.4=", "0.1"], ["007=", "7"], ["0.0000001*2=", "2e-7"],
  ["999999999999999+1=", "1e15"], ["6+*2=", "12"], ["-3*4=", "-12"], ["9*-2=", "-18"],
  ["2^-3=", "0.125"], ["-2^2=", "-4"], ["2^3^2=", "512"], ["4+3==", "10"],
  ["5+3=*2=", "16"], ["5+3=7", "7"], ["(7+3=", "10"], ["10%=", "0.1"],
  ["200+10%=", "220"], ["200-15%=", "170"], ["80*25%=", "20"], ["50/25%=", "200"],
  ["100+10%+10%=", "121"], ["5!=", "120"], ["0!=", "1"], ["3+4*2==", "19"],
  [["9","sqrt","="], "3"], [["sqrt","1","6","="], "4"], [["2","square","="], "4"],
  [["3","sign","+","5","="], "2"], [["7","-","2","sign","="], "9"],
  [["sin","3","0",")","="], "0.5"], [["cos","9","0","="], "0"], [["tan","4","5","="], "1"],
  [["angle","sin","pi","/","2","="], "1"], [["asin","1","="], "90"],
  [["ln","e","="], "1"], [["log","1","0","0","="], "2"], [["8","sign","cbrt","="], "-2"],
  [["4","recip","="], "0.25"], [["ten","3","="], "1000"], [["exp","0","="], "1"],
  [["8","back","3","="], "3"], [["9","/","0","=","back","3","="], "3"],
  [["9","/","0","=","5","+","1","="], "6"]
]) {
  test(Array.isArray(keys) ? keys.join(" ") : keys, () => assert.equal(enter(keys).display, expected));
}

for (const [keys, error] of [
  ["1/0=", /divide by zero/], ["1+=", /Incomplete/], ["0^-1=", /divide by zero/],
  [["tan","9","0","="], /Undefined/], [["sqrt","-","1","="], /real/],
  [["log","0","="], /positive/], ["1.5!=", /whole number/], ["999!=", /range/],
  [["asin","2","="], /real/]
]) {
  test("Recover after " + JSON.stringify(keys), () => {
    const c = enter(keys);
    assert.match(c.display, error);
    assert.equal(c.history.length, 0);
    assert.equal(enter(["clear", "4", "+", "3", "="], c).display, "7");
  });
}

test("Memory survives AC, subtracts and can be used within an expression", () => {
  const c = enter(["8","m+","clear","3","m-","clear","2","*","mr","="]);
  assert.equal(c.display, "10");
  assert.equal(c.memory.format(), "5");
  c.press("mc");
  assert.equal(c.memory, null);
  assert.equal(c.press("mr"), "Memory is empty");
});

test("History is newest first, bounded, reusable and survives AC", () => {
  const c = enter("0+1=");
  for (let i = 0; i < 55; i++) c.press("=");
  c.press("clear");
  assert.equal(c.history.length, 50);
  assert.equal(c.history[0].result, "56");
  c.recall(c.history[1].result);
  assert.equal(enter("-5=", c).display, "50");
});

test("Paste accepts conventional operators, exponents, functions and implicit multiplication", () => {
  const c = new Calculator();
  c.paste(" 2(3 + 4) − 6 ÷ 2 + 1.5e2 + √(9) = ");
  assert.equal(enter("=", c).display, "164");
});

test("Invalid pasted expressions leave the current calculation untouched", () => {
  const c = enter("7+8");
  for (const input of ["alert(1)", "0/0", "3.2.1", "1+(", "1e5000000", "9".repeat(600)]) {
    c.paste(input);
    assert.equal(c.line, "7 + 8");
  }
  assert.equal(enter("=", c).display, "15");
});

test("Large and small results round without dropping the sign or significant digits", () => {
  for (const [x, expected] of [["-1e-8","-1e-8"], ["1e89","1e89"], ["9.999999999999999","10"],
    ["0.000001","0.000001"], ["-0.00000000001","-1e-11"]]) {
    assert.equal(Value.from(x).format(), expected);
  }
  assert.equal(evaluate(tokenize("2^100")).value.format(), "1.26765060022823e30");
});

for (const [sequence, expected] of [
  [["8", "/", "2", "recip", "="], "16"],
  [["2", "^", "2", "recip", "="], "1.4142135623731"],
  [["2", "ten", "^", "3", "="], "1000000"],
  [["8", "cbrt", "+", "2", "square", "="], "6"]
]) {
  test("Re-enter " + sequence.join(" ") + " from its displayed expression", () => {
    const original = enter(sequence);
    assert.equal(original.display, expected);
    const copy = new Calculator();
    copy.paste(original.line);
    copy.press("=");
    assert.equal(copy.display, expected);
  });
}

for (const expression of ["1/3", "2^60", "1/(3*10^998)"]) {
  test("Persist and recall the exact result of " + expression, () => {
    const c = enter(expression + "=");
    const reloaded = JSON.parse(JSON.stringify(c.history));
    const next = new Calculator();
    next.recallHistory(reloaded[0]);
    assert.equal(enter("-(" + expression + ")=", next).display, "0");
  });
}

test("A broken saved value cannot erase the current input", () => {
  const c = enter("12+3");
  assert.throws(() => c.recallHistory({result: "invalid"}));
  assert.equal(enter("=", c).display, "15");
});
