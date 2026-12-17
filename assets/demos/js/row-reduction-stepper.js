/* Row-reduction stepper for Section 1.4 of the MATH 53 notes.

   The student chooses every elementary row operation: Interchange, Scaling
   or Replacement, the rows, and the scalar. This file only does the
   arithmetic, exactly, with fractions of BigInts; it never suggests or
   performs a step. Its feedback says what the matrix has become (row-echelon
   form, reduced row-echelon form, a lost zero), not what to do next.

   The pure functions are exported for Node and for the browser check in
   scripts/check-row-reduction-stepper.py. Rows and columns are numbered from
   0 in the code and from 1 on the page. */
(function (root) {
  "use strict";

  /* ---------- exact rational numbers: { n, d }, BigInts, d > 0, lowest terms ---------- */
  const abs = (value) => (value < 0n ? -value : value);
  function gcd(a, b) {
    a = abs(a);
    b = abs(b);
    while (b !== 0n) [a, b] = [b, a % b];
    return a;
  }
  function make(n, d = 1n) {
    if (d === 0n) throw new RangeError("Division by zero.");
    if (d < 0n) { n = -n; d = -d; }
    const divisor = gcd(n, d);
    return { n: n / divisor, d: d / divisor };
  }
  const ZERO = Object.freeze({ n: 0n, d: 1n }), ONE = Object.freeze({ n: 1n, d: 1n });
  const qadd = (a, b) => make(a.n * b.d + b.n * a.d, a.d * b.d);
  const qmul = (a, b) => make(a.n * b.n, a.d * b.d);
  const qdiv = (a, b) => make(a.n * b.d, a.d * b.n);
  const qtext = (a) => (a.d === 1n ? String(a.n) : a.n + "/" + a.d);

  /* ---------- polynomials in up to three parameters, with rational coefficients ----------
     Dense and recursive: at level 0 a polynomial is a rational number; at level L it is
     an array of level L-1 polynomials, entry i the coefficient of (parameter L)^i, with
     no trailing zeros. Every entry of a matrix is a quotient N/D of level 3 polynomials,
     reduced by their greatest common divisor. Parameter 3 is the first letter of the
     system, 2 the second and 1 the third; without parameters, N and D are constants. */
  const LEVELS = 3;
  const pzero = (L) => (L === 0 ? ZERO : []);
  const pIsZero = (p, L) => (L === 0 ? p.n === 0n : p.length === 0);
  function pconst(q, L) {
    if (L === 0) return q;
    return q.n === 0n ? [] : [pconst(q, L - 1)];
  }
  function pvar(level, L) {
    if (L === level) return [pzero(L - 1), pconst(ONE, L - 1)];
    return [pvar(level, L - 1)];
  }
  function trim(p, L) {
    let end = p.length;
    while (end > 0 && pIsZero(p[end - 1], L - 1)) end -= 1;
    return end === p.length ? p : p.slice(0, end);
  }
  function padd(p, q, L) {
    if (L === 0) return qadd(p, q);
    const out = [];
    for (let i = 0; i < Math.max(p.length, q.length); i += 1) {
      out.push(i >= p.length ? q[i] : i >= q.length ? p[i] : padd(p[i], q[i], L - 1));
    }
    return trim(out, L);
  }
  function pscale(p, q, L) {
    if (L === 0) return qmul(p, q);
    if (q.n === 0n) return [];
    return p.map((c) => pscale(c, q, L - 1));
  }
  const pneg = (p, L) => pscale(p, make(-1n), L);
  const psub = (p, q, L) => padd(p, pneg(q, L), L);
  function pmul(p, q, L) {
    if (L === 0) return qmul(p, q);
    if (!p.length || !q.length) return [];
    const out = Array.from({ length: p.length + q.length - 1 }, () => pzero(L - 1));
    p.forEach((a, i) => q.forEach((b, j) => { out[i + j] = padd(out[i + j], pmul(a, b, L - 1), L - 1); }));
    return trim(out, L);
  }
  // p times (parameter L)^shift
  const pshift = (p, shift, L) => (p.length ? Array.from({ length: shift }, () => pzero(L - 1)).concat(p) : p);
  const lead = (p) => p[p.length - 1];
  /** p / q when q divides p exactly, otherwise null. */
  function pdivExact(p, q, L) {
    if (L === 0) return q.n === 0n ? null : qdiv(p, q);
    if (!q.length) return null;
    if (!p.length) return [];
    let r = p;
    const quotient = Array.from({ length: Math.max(0, p.length - q.length + 1) }, () => pzero(L - 1));
    while (r.length && r.length >= q.length) {
      const c = pdivExact(lead(r), lead(q), L - 1);
      if (c === null) return null;
      const shift = r.length - q.length;
      quotient[shift] = c;
      r = psub(r, pshift(q.map((term) => pmul(term, c, L - 1)), shift, L), L);
    }
    return r.length ? null : trim(quotient, L);
  }
  /** The pseudo-remainder of p by q, in parameter L. */
  function pprem(p, q, L) {
    let r = p;
    const l = lead(q);
    while (r.length && r.length >= q.length) {
      const shift = r.length - q.length;
      r = psub(r.map((c) => pmul(c, l, L - 1)), pshift(q.map((c) => pmul(c, lead(r), L - 1)), shift, L), L);
    }
    return r;
  }
  function pcontent(p, L) {
    let g = pzero(L - 1);
    for (const c of p) g = pgcd(g, c, L - 1);
    return g;
  }
  function primitive(p, L) {
    if (!p.length) return p;
    if (L === 1) return pscale(p, qdiv(ONE, lead(p)), 1);
    const c = pcontent(p, L);
    return p.map((term) => pdivExact(term, c, L - 1));
  }
  /** A greatest common divisor, up to a nonzero rational factor. */
  function pgcd(p, q, L) {
    if (L === 0) return p.n === 0n && q.n === 0n ? ZERO : ONE;
    if (!p.length) return q;
    if (!q.length) return p;
    const c = pgcd(pcontent(p, L), pcontent(q, L), L - 1);
    let a = primitive(p, L), b = primitive(q, L);
    if (a.length < b.length) [a, b] = [b, a];
    while (b.length) {
      const r = pprem(a, b, L);
      a = b;
      b = primitive(r, L);
    }
    return primitive(a, L).map((term) => pmul(term, c, L - 1));
  }
  /** The terms of p: [{ e: [exponent of parameter 3, of 2, of 1], c }], c nonzero. */
  function terms(p, L = LEVELS, exponents = []) {
    if (L === 0) return p.n === 0n ? [] : [{ e: exponents, c: p }];
    return p.flatMap((c, i) => terms(c, L - 1, exponents.concat(i)));
  }
  const isConstant = (p) => terms(p).every((term) => term.e.every((x) => x === 0));
  const constantOf = (p) => { const t = terms(p); return t.length ? t[0].c : ZERO; };
  function evaluate(p, values, L = LEVELS) {
    if (L === 0) return p;
    const x = values[LEVELS - L] || ZERO;
    let total = ZERO;
    for (let i = p.length - 1; i >= 0; i -= 1) total = qadd(qmul(total, x), evaluate(p[i], values, L - 1));
    return total;
  }

  /* ---------- entries: { N, D, v }, N/D in lowest terms, v the parameter letters ---------- */
  function lcmBig(a, b) { return a / gcd(a, b) * b; }
  /** N/D in lowest terms: D has integer coefficients with no common factor and a positive leading one. */
  function fraction(N, D, v) {
    if (pIsZero(D, LEVELS)) throw new RangeError("Division by zero.");
    if (!N.length) return { N: [], D: pconst(ONE, LEVELS), v };
    if (!(isConstant(N) && isConstant(D))) {
      const g = pgcd(N, D, LEVELS);
      N = pdivExact(N, g, LEVELS);
      D = pdivExact(D, g, LEVELS);
    }
    const ts = terms(D);
    const denominators = ts.reduce((m, t) => lcmBig(m, t.c.d), 1n);
    const numerators = ts.reduce((g, t) => gcd(g, t.c.n * (denominators / t.c.d)), 0n);
    let s = make(denominators, numerators);
    const top = sortTerms(ts)[0];
    if (top.c.n < 0n) s = make(-s.n, s.d);
    return { N: pscale(N, s, LEVELS), D: pscale(D, s, LEVELS), v };
  }
  const constant = (q) => ({ N: pconst(q, LEVELS), D: pconst(ONE, LEVELS), v: [] });
  const lettersOf = (a, b) => (a.v.length >= b.v.length ? a.v : b.v);
  const add = (a, b) => fraction(padd(pmul(a.N, b.D, LEVELS), pmul(b.N, a.D, LEVELS), LEVELS), pmul(a.D, b.D, LEVELS), lettersOf(a, b));
  const subtract = (a, b) => add(a, multiply(constant(make(-1n)), b));
  const multiply = (a, b) => fraction(pmul(a.N, b.N, LEVELS), pmul(a.D, b.D, LEVELS), lettersOf(a, b));
  const divide = (a, b) => fraction(pmul(a.N, b.D, LEVELS), pmul(a.D, b.N, LEVELS), lettersOf(a, b));
  const isZero = (a) => a.N.length === 0;
  const same = (a, b) => isZero(subtract(a, b));
  const isOne = (a) => same(a, constant(ONE));
  /** Whether the entry is a number, with no parameter in it. */
  const isNumber = (a) => isConstant(a.N) && isConstant(a.D);
  /** The number an entry is, when isNumber. */
  const valueOf = (a) => qdiv(constantOf(a.N), constantOf(a.D));
  /** The entry with numbers for its parameters, or null where its denominator is 0. */
  function substitute(a, values) {
    const bottom = evaluate(a.D, values);
    return bottom.n === 0n ? null : constant(qdiv(evaluate(a.N, values), bottom));
  }

  /* ---------- writing entries ---------- */
  const SUPERSCRIPT_DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  // Highest total degree first, then the first letter's power, and so on: a² + b² − c² + 3.
  function sortTerms(ts) {
    const total = (t) => t.e.reduce((s, x) => s + x, 0);
    return ts.slice().sort((s, t) => total(t) - total(s) || t.e[0] - s.e[0] || t.e[1] - s.e[1] || t.e[2] - s.e[2]);
  }
  /** A polynomial as text: "a^2-2b+1" (plain, for links and data) or "a² − 2b + 1" (shown). */
  function polyText(p, v, plain) {
    const ts = sortTerms(terms(p));
    if (!ts.length) return "0";
    return ts.map((t, index) => {
      const negative = t.c.n < 0n, size = make(abs(t.c.n), t.c.d);
      let monomial = "";
      t.e.forEach((x, i) => {
        if (!x) return;
        // The plain text keeps the * of a product, l*n, a*b*s: written ln or abs, it would read back as a function.
        if (monomial && plain) monomial += "*";
        monomial += v[i] + (x === 1 ? "" : plain ? "^" + x : String(x).replace(/\d/g, (d) => SUPERSCRIPT_DIGITS[d]));
      });
      let coefficient = monomial && size.n === 1n && size.d === 1n ? "" : qtext(size);
      if (monomial && size.d !== 1n) coefficient = plain ? "(" + coefficient + ")" : coefficient;
      const body = coefficient + monomial;
      if (plain) return (negative ? "-" : index ? "+" : "") + body;
      return (index ? (negative ? " − " : " + ") : negative ? "−" : "") + body;
    }).join("");
  }
  /** Numerator and denominator with integer coefficients, for writing a fraction of polynomials. */
  function parts(a) {
    const m = terms(a.N).reduce((l, t) => lcmBig(l, t.c.d), 1n);
    const s = make(m);
    return { top: pscale(a.N, s, LEVELS), bottom: pscale(a.D, s, LEVELS), single: terms(a.N).length === 1 };
  }
  // Brackets so that the text reads back as the same entry: (a+1)/(a-2), and 1/(2a), never 1/2a, which is a/2.
  const bracketed = (text, p, below) => (terms(p).length > 1 || /[/]/.test(text) || (below && /[a-z]/.test(text)) ? "(" + text + ")" : text);
  /** "-4/3", "5", "a^2-1", "(a+1)/(a-2)": the form used in ?mat=, in data attributes and by the checks. */
  function numberText(a) {
    if (isNumber(a)) return qtext(valueOf(a));
    const { top, bottom } = parts(a);
    const t = polyText(top, a.v, true), b = polyText(bottom, a.v, true);
    if (b === "1") return t;
    return bracketed(t, top, false) + "/" + bracketed(b, bottom, true);
  }
  /** The same with real minus signs and raised powers, for the page's text. */
  function shown(a) {
    if (isNumber(a)) return qtext(valueOf(a)).replace("-", "−");
    const { top, bottom } = parts(a);
    const t = polyText(top, a.v, false), b = polyText(bottom, a.v, false);
    if (b === "1") return t;
    return bracketed(t, top, false) + "/" + bracketed(b, bottom, true);
  }
  /** What goes back in an entry box: what was typed when it had a letter (so that a divisor that
      cancelled keeps its restriction), otherwise the entry in the parser's own notation, a^2 and 1/(2a). */
  function typedForm(a) {
    if (a.typed && /[a-z]/.test(a.typed)) return a.typed;
    return isNumber(a) ? shown(a) : numberText(a).replace(/-/g, "−");
  }
  /** "a ≠ 2" for a linear polynomial in one parameter, otherwise "p ≠ 0". */
  function nonzeroCondition(p, v) {
    p = pscale(p, make(terms(p).reduce((l, t) => lcmBig(l, t.c.d), 1n)), LEVELS);
    const ts = terms(p), used = [0, 1, 2].filter((i) => ts.some((t) => t.e[i]));
    // A power of one parameter is nonzero exactly when the parameter is: a² ≠ 0 is a ≠ 0.
    if (used.length === 1 && ts.length === 1) return v[used[0]] + " ≠ 0";
    if (used.length === 1 && ts.every((t) => t.e[used[0]] <= 1)) {
      const i = used[0], slope = ts.find((t) => t.e[i] === 1).c, rest = ts.find((t) => !t.e[i]);
      const root = rest ? qdiv(make(-rest.c.n, rest.c.d), slope) : ZERO;
      return v[i] + " ≠ " + qtext(root).replace("-", "−");
    }
    return polyText(p, v, false) + " ≠ 0";
  }

  /* ---------- reading numbers, parameters and matrices ---------- */
  const MAX_ROWS = 4, MIN_COLUMNS = 2, MAX_COLUMNS = 6, MAX_DIGITS = 12, MAX_PARAMETERS = 3, MAX_POWER = 9;
  /** The letters typed in some entries: the system's parameters, in alphabetical order. */
  // Square roots, trigonometric functions and the like are not exact fractions; their names are not parameters.
  const FUNCTIONS = /sqrt|root|sin|cos|tan|cot|sec|csc|log|ln|exp|abs|pi|√|π|∛/i;
  const FUNCTION_WORDS = /sqrt|root|sin|cos|tan|cot|sec|csc|log|ln|exp|abs|pi/gi;
  // Each entry is scanned on its own: p in one box and i in the next are two parameters, not pi.
  const lettersIn = (texts) => Array.from(new Set(texts.flatMap((text) =>
    String(text).replace(FUNCTION_WORDS, "").match(/[a-z]/g) || []))).sort();

  /** An integer, a fraction such as -2/3, or an expression in the parameters `letters`,
      such as 2a-1, a^2+b or 1/(h-2). Returns { value } or { error, suggestion, letter }. */
  function parseNumber(text, letters = []) {
    const source = String(text).replace(/[−–]/g, "-").replace(/[·×]/g, "*").replace(/\s+/g, "");
    if (source === "") return { error: "blank" };
    if (FUNCTIONS.test(source)) return { error: "function" };
    const fraction = /^([+-]?)(\d+)(?:\/(\d+))?$/.exec(source);
    if (fraction) {
      const sign = fraction[1], top = fraction[2], bottom = fraction[3] || "1";
      if (top.length > MAX_DIGITS || bottom.length > MAX_DIGITS) return { error: "long" };
      if (/^0+$/.test(bottom)) return { error: "zero-denominator" };
      return { value: constant(make(sign === "-" ? -BigInt(top) : BigInt(top), BigInt(bottom))) };
    }
    // Decimals are not accepted, but the message can say which fraction was meant.
    const decimal = /^([+-]?)(\d*)\.(\d*)$/.exec(source);
    if (decimal && (decimal[2] + decimal[3]).length > 0 && (decimal[2] + decimal[3]).length <= MAX_DIGITS) {
      const digits = BigInt(decimal[2] + decimal[3]);
      return { error: "decimal", suggestion: constant(make(decimal[1] === "-" ? -digits : digits, 10n ** BigInt(decimal[3].length))) };
    }
    // Without a letter, only an integer or a fraction: 2/3/4 or 2*3 is not a way to write a number here.
    if (!/[a-z]/.test(source) || /[^0-9a-z+\-*/^()]/.test(source) || /[a-z]\d/.test(source)) return { error: "format" };
    const stranger = (source.match(/[a-z]/g) || []).find((letter) => !letters.includes(letter));
    if (stranger) return { error: "letter", letter: stranger, letters };
    return parseExpression(source, letters);
  }
  // expression = term (("+" | "-") term)*;  term = factor (("*" | "/" | nothing) factor)*;
  // factor = ("+" | "-") factor | base ("^" digits)?;  base = digits | letter | "(" expression ")"
  function parseExpression(source, letters) {
    let at = 0;
    // Every divisor typed must be nonzero, even when it cancels later: (a−2)/(2(a−2)) is 1/2 only for a ≠ 2.
    const divisors = [];
    const peek = () => source[at];
    const fail = (error) => { throw { error }; };
    const variable = (letter) => {
      const i = letters.indexOf(letter);
      return { N: pvar(LEVELS - i, LEVELS), D: pconst(ONE, LEVELS), v: letters };
    };
    function base() {
      const ch = peek();
      if (ch === "(") {
        at += 1;
        const inside = expression();
        if (peek() !== ")") fail("format");
        at += 1;
        return inside;
      }
      if (/[a-z]/.test(ch || "")) { at += 1; return variable(ch); }
      const digits = /^\d+/.exec(source.slice(at));
      if (!digits) fail("format");
      if (digits[0].length > MAX_DIGITS) fail("long");
      at += digits[0].length;
      return constant(make(BigInt(digits[0])));
    }
    function factor() {
      if (peek() === "-") { at += 1; return multiply(constant(make(-1n)), factor()); }
      if (peek() === "+") { at += 1; return factor(); }
      let value = base();
      if (peek() === "^") {
        at += 1;
        const digits = /^\d+/.exec(source.slice(at));
        if (!digits || Number(digits[0]) > MAX_POWER) fail("power");
        at += digits[0].length;
        let power = constant(ONE);
        for (let i = 0; i < Number(digits[0]); i += 1) power = multiply(power, value);
        value = power;
      }
      return value;
    }
    function term() {
      let value = factor();
      for (;;) {
        const ch = peek();
        if (ch === "*") { at += 1; value = multiply(value, factor()); }
        else if (ch === "/") {
          at += 1;
          const bottom = factor();
          if (isZero(bottom)) fail("zero-denominator");
          if (!isConstant(bottom.N)) divisors.push(bottom.N);
          value = divide(value, bottom);
        } else if (ch === "(" || /[a-z0-9]/.test(ch || "")) value = multiply(value, factor());
        else return value;
      }
    }
    function expression() {
      let value = term();
      while (peek() === "+" || peek() === "-") {
        const sign = peek();
        at += 1;
        value = sign === "+" ? add(value, term()) : subtract(value, term());
      }
      return value;
    }
    try {
      const value = Object.assign(expression(), { divisors });
      if (at !== source.length) return { error: "format" };
      if (terms(value.N).concat(terms(value.D)).some((t) => t.e.some((x) => x > MAX_POWER))) return { error: "power" };
      return { value };
    } catch (problem) {
      if (problem && problem.error) return { error: problem.error };
      throw problem;
    }
  }

  /** What to tell the student about a number that parseNumber did not accept. */
  function numberProblem(result, typed) {
    switch (result.error) {
      case "blank": return "Type an integer or a fraction such as −2/3, or an expression in your parameters such as 2a − 1.";
      case "decimal": return "This page keeps fractions exact: write " + shown(result.suggestion) + " instead of " + String(typed).trim() + ".";
      case "zero-denominator": return "A fraction cannot have denominator 0.";
      case "long": return "Use at most " + MAX_DIGITS + " digits in a numerator or a denominator.";
      case "function": return "This page computes with exact fractions and parameters only, so square roots and functions such as sqrt, sin or log cannot be entered. You can let a letter stand for one, such as s for √2, but the page will not know that s² = 2.";
      case "power": return "Use powers up to " + MAX_POWER + ", written like a^2.";
      case "letter": return "Write an integer or a fraction, such as 3 or −2/3" + (result.letters.length
        ? ", or an expression in " + (result.letters.length === 1 ? "the parameter " : "the parameters ") + result.letters.join(", ") +
          ". Your matrix has no parameter " + result.letter + "."
        : ". Your matrix has no parameters, so k cannot use the letter " + result.letter + ".");
      default: return "Write an integer or a fraction, such as 3 or −2/3, or an expression such as 2a − 1, a^2 + b or 1/(h − 2).";
    }
  }

  /** Rows separated by colons, entries by commas: "1,1,2,-1:2,1,3,0" or "1,h,3:2,4,k". Returns { matrix } or { error }. */
  function parseMatrix(text) {
    const lines = String(text).split(":");
    if (lines.length > MAX_ROWS) return { error: "A matrix here has at most " + MAX_ROWS + " rows." };
    const letters = lettersIn(lines.flatMap((line) => line.split(",")));
    if (letters.length > MAX_PARAMETERS) return { error: tooManyParameters(letters) };
    const matrix = [];
    for (let i = 0; i < lines.length; i += 1) {
      const cells = lines[i].split(",");
      const row = [];
      for (let j = 0; j < cells.length; j += 1) {
        const parsed = parseNumber(cells[j], letters);
        if (!parsed.value) return { error: "Row " + (i + 1) + ", entry " + (j + 1) + ": " + numberProblem(parsed, cells[j]) };
        row.push(Object.assign(parsed.value, { typed: cells[j].trim() }));
      }
      matrix.push(row);
    }
    const width = matrix[0].length;
    if (matrix.some((row) => row.length !== width)) return { error: "Every row needs the same number of entries." };
    if (width < MIN_COLUMNS || width > MAX_COLUMNS) {
      return { error: "An augmented matrix here has " + MIN_COLUMNS + " to " + MAX_COLUMNS + " columns, the last one for the constants." };
    }
    return { matrix };
  }
  const tooManyParameters = (letters) => "A matrix here has at most " + MAX_PARAMETERS + " parameters; yours uses " +
    letters.length + ": " + letters.join(", ") + ".";
  /** The parameters of a matrix, in alphabetical order. */
  const parametersOf = (matrix) => matrix.flat().reduce((v, entry) => (entry.v.length > v.length ? entry.v : v), []);
  const matrixParam = (matrix) => matrix.map((row) => row.map(numberText).join(",")).join(":");

  /* ---------- the three elementary row operations ----------
     { type: "interchange", first, second }
     { type: "scaling", row, k }               k r_row, k nonzero
     { type: "replacement", k, source, target } k r_source + r_target: the target row changes */
  function operationProblem(matrix, operation) {
    const inside = (i) => Number.isInteger(i) && i >= 0 && i < matrix.length;
    if (operation.type === "interchange") {
      if (!inside(operation.first) || !inside(operation.second)) return "row";
      if (operation.first === operation.second) return "same-rows";
    } else if (operation.type === "scaling") {
      if (!inside(operation.row)) return "row";
      if (isZero(operation.k)) return "zero-scalar";
    } else if (operation.type === "replacement") {
      if (!inside(operation.source) || !inside(operation.target)) return "row";
      if (operation.source === operation.target) return "same-rows";
    } else {
      return "type";
    }
    return null;
  }

  /** The matrix after one operation. The argument is left as it was. */
  function applyOperation(matrix, operation) {
    const problem = operationProblem(matrix, operation);
    if (problem) throw new RangeError("Not an elementary row operation here: " + problem);
    const next = matrix.map((row) => row.slice());
    if (operation.type === "interchange") {
      next[operation.first] = matrix[operation.second].slice();
      next[operation.second] = matrix[operation.first].slice();
    } else if (operation.type === "scaling") {
      next[operation.row] = matrix[operation.row].map((entry) => multiply(operation.k, entry));
    } else {
      const source = matrix[operation.source];
      next[operation.target] = matrix[operation.target].map((entry, c) => add(multiply(operation.k, source[c]), entry));
    }
    return next;
  }

  /* ---------- the book's notation: r1 <-> r2, (1/3)r2, -2r1 + r3 ---------- */
  const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";
  const rowName = (i) => "r" + String(i + 1).replace(/\d/g, (digit) => SUBSCRIPTS[digit]);
  // The scalar in front of a row: nothing for 1 (when it may be left out), a
  // bare minus sign for -1, an integer, or a fraction with its sign in front.
  function scalarTokens(k, mayOmitOne) {
    if (isOne(k) && mayOmitOne) return [];
    if (isNumber(k)) {
      const q = valueOf(k);
      if (q.d === 1n) return [{ text: q.n === -1n ? "−" : shown(k) }];
      const tokens = q.n < 0n ? [{ text: "−" }] : [];
      tokens.push({ fraction: [String(abs(q.n)), String(q.d)] });
      return tokens;
    }
    // An expression in the parameters: in brackets unless it is a single term, (a − 2)r₁ or −a r₁.
    const { top, bottom, single } = parts(k);
    if (isConstant(bottom) && isOne(constant(constantOf(bottom)))) return [{ text: single ? shown(k) + " " : "(" + shown(k) + ")" }];
    return [{ fraction: [polyText(top, k.v, false), polyText(bottom, k.v, false)], flat: "(" + shown(k) + ")" }];
  }
  function operationTokens(operation) {
    if (operation.type === "interchange") return [{ text: rowName(operation.first) + " ↔ " + rowName(operation.second) }];
    if (operation.type === "scaling") return scalarTokens(operation.k, false).concat({ text: rowName(operation.row) });
    return scalarTokens(operation.k, true).concat({ text: rowName(operation.source) + " + " + rowName(operation.target) });
  }
  /** "r₁ ↔ r₂", "(1/3)r₂", "−2r₁ + r₃": the step on one line, for text that cannot stack a fraction. */
  const operationText = (operation) => operationTokens(operation)
    .map((token) => (token.flat || (token.fraction ? "(" + token.fraction.join("/") + ")" : token.text))).join("");

  /** What a step assumes about the parameters: [{ text: "a ≠ 2", poly }], each poly ≠ 0.
      Scaling by k needs k ≠ 0, and k must be defined: its denominator ≠ 0. */
  function conditionsOf(operation) {
    if (operation.type === "interchange") return [];
    const k = operation.k, out = [];
    const need = (poly) => {
      if (isConstant(poly)) return;
      const text = nonzeroCondition(poly, k.v);
      if (!out.some((c) => c.text === text)) out.push({ text, poly, v: k.v });
    };
    if (operation.type === "scaling") need(k.N);
    need(k.D);
    (k.divisors || []).forEach(need);
    return out;
  }
  /** The conditions under which the leading entries of an echelon matrix are its pivots. */
  function pivotConditions(matrix) {
    const out = [];
    matrix.forEach((row) => {
      const lead = leading(row);
      if (lead < 0 || isNumber(row[lead])) return;
      // A pivot N/D needs N ≠ 0 to be nonzero and D ≠ 0 to be defined: 1/(2a) needs a ≠ 0.
      [row[lead].N, row[lead].D].filter((poly) => !isConstant(poly)).forEach((poly) => {
        const text = nonzeroCondition(poly, row[lead].v);
        if (!out.some((c) => c.text === text)) out.push({ text, poly, v: row[lead].v });
      });
    });
    return out;
  }
  /** Where the typed entries of a matrix are defined: each typed divisor nonzero. */
  function definedWhere(matrix) {
    const out = [];
    matrix.flat().forEach((entry) => (entry.divisors || []).forEach((poly) => {
      const text = nonzeroCondition(poly, entry.v);
      if (!out.some((c) => c.text === text)) out.push({ text, poly, v: entry.v });
    }));
    return out;
  }
  /** Whether a condition fails for these values of the parameters. */
  const fails = (condition, values) => evaluate(condition.poly, values).n === 0n;

  /* ---------- echelon forms, as defined in the section on echelon forms ---------- */
  /** Column of a row's leading entry, or -1 for a zero row. */
  const leading = (row) => row.findIndex((entry) => !isZero(entry));

  /** Zero rows at the bottom, and each leading entry strictly to the right of the one above. */
  function isRowEchelon(matrix) {
    let previous = -1, zeroRowSeen = false;
    for (const row of matrix) {
      const lead = leading(row);
      if (lead < 0) { zeroRowSeen = true; continue; }
      if (zeroRowSeen || lead <= previous) return false;
      previous = lead;
    }
    return true;
  }
  /** Row-echelon form, every leading entry 1, and each leading 1 alone in its column. */
  function isReducedRowEchelon(matrix) {
    if (!isRowEchelon(matrix)) return false;
    return matrix.every((row, i) => {
      const lead = leading(row);
      return lead < 0 || (isOne(row[lead]) && matrix.every((other, r) => r === i || isZero(other[lead])));
    });
  }
  /** The leading entries of a row-echelon matrix: [{ row, column }]. */
  function pivots(matrix) {
    return matrix.map((row, i) => ({ row: i, column: leading(row) })).filter((position) => position.column >= 0);
  }

  /** The pivot columns of any matrix. This is used only to tell whether a lost
      zero was in a pivot column; the page never shows or applies this result. */
  function pivotColumns(matrix) {
    const rows = matrix.map((row) => row.slice());
    const columns = [];
    let top = 0;
    for (let c = 0; c < rows[0].length && top < rows.length; c += 1) {
      let found = -1;
      for (let i = top; i < rows.length && found < 0; i += 1) if (!isZero(rows[i][c])) found = i;
      if (found < 0) continue;
      [rows[top], rows[found]] = [rows[found], rows[top]];
      for (let i = top + 1; i < rows.length; i += 1) {
        const factor = divide(rows[i][c], rows[top][c]);
        rows[i] = rows[i].map((entry, j) => subtract(entry, multiply(factor, rows[top][j])));
      }
      columns.push(c);
      top += 1;
    }
    return columns;
  }

  /** A row-echelon form of a matrix of numbers, by forward elimination. */
  function echelonForm(matrix) {
    const rows = matrix.map((row) => row.slice());
    let top = 0;
    for (let c = 0; c < rows[0].length && top < rows.length; c += 1) {
      let found = -1;
      for (let i = top; i < rows.length && found < 0; i += 1) if (!isZero(rows[i][c])) found = i;
      if (found < 0) continue;
      [rows[top], rows[found]] = [rows[found], rows[top]];
      for (let i = top + 1; i < rows.length; i += 1) {
        const factor = divide(rows[i][c], rows[top][c]);
        rows[i] = rows[i].map((entry, j) => subtract(entry, multiply(factor, rows[top][j])));
      }
      top += 1;
    }
    return rows;
  }

  /** Existence and uniqueness, read from a row-echelon form of the augmented matrix. */
  function classify(matrix) {
    const variables = matrix[0].length - 1;
    const columns = pivots(matrix).map((position) => position.column);
    const badRow = matrix.findIndex((row) => leading(row) === variables);
    if (badRow >= 0) return { kind: "none", row: badRow, constant: matrix[badRow][variables], pivotColumns: columns, free: [] };
    const free = [];
    for (let c = 0; c < variables; c += 1) if (!columns.includes(c)) free.push(c);
    return { kind: free.length ? "infinite" : "unique", pivotColumns: columns, free };
  }

  /** Which zeros the student has made so far, carried through one more step.
      `made` has the shape of the matrix. Returns the new record and the made
      zeros in pivot columns that this step turned back into nonzero entries. */
  function followZeros(before, made, operation, after) {
    const next = made.map((row) => row.slice());
    const lost = [];
    if (operation.type === "interchange") {
      next[operation.first] = made[operation.second].slice();
      next[operation.second] = made[operation.first].slice();
    } else if (operation.type === "replacement") {
      const i = operation.target, columns = pivotColumns(after);
      after[i].forEach((entry, c) => {
        const was = before[i][c];
        if (!isZero(was) && isZero(entry)) next[i][c] = true;
        else if (isZero(was) && !isZero(entry)) {
          if (next[i][c] && columns.includes(c)) lost.push({ row: i, column: c });
          next[i][c] = false;
        }
      });
    }
    return { made: next, lost };
  }

  /* The three worked systems of the subsection "The Three Possible Outcomes",
     copied from source/linear-systems/sec-row-reduction.ptx; `source` is the
     example's xml:id and `title` its title there. The check script compares
     both with the book's source. */
  const PRESETS = Object.freeze([
    Object.freeze({ source: "eg-unique-solution", title: "A System with a Unique Solution", mat: "1,1,2,-1:2,1,3,0:0,-2,1,2" }),
    Object.freeze({ source: "eg-no-solution-rr", title: "An Inconsistent System", mat: "-3,-9,1,-9:2,6,-1,6:1,3,-1,2" }),
    Object.freeze({ source: "eg-infinitely-many-rr", title: "A System with Infinitely Many Solutions", mat: "2,1,3,1:1,2,-1,0:0,-6,10,2" })
  ]);

  const api = Object.freeze({
    PRESETS, MAX_ROWS, MIN_COLUMNS, MAX_COLUMNS, MAX_DIGITS,
    parseNumber, numberProblem, parseMatrix, matrixParam, numberText, shown, parametersOf, substitute, isNumber,
    nonzeroCondition, conditionsOf, pivotConditions, definedWhere, echelonForm, MAX_PARAMETERS,
    operationProblem, applyOperation, operationText,
    isRowEchelon, isReducedRowEchelon, pivots, pivotColumns, classify, followZeros
  });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.RowReductionStepper = api;
  if (typeof document === "undefined") return;

  /* ---------- the page ---------- */
  function start() {
    const stepper = document.getElementById("stepper");
    if (!stepper || !root.BookMath) return;
    const BookMath = root.BookMath;
    const $ = (id) => document.getElementById(id);
    const table = $("matrix"), scroller = $("matrix-scroll"), status = $("status");
    const count = $("step-count"), note = $("form-note");
    const historyList = $("history-list"), historyEmpty = $("history-empty");
    const undoButton = $("undo"), resetButton = $("reset");
    const processButton = $("show-process"), processSection = $("process"), processList = $("process-list");
    const systemSelect = $("system"), editCustom = $("edit-custom");
    const customForm = $("custom-form"), customRows = $("custom-rows"), customColumns = $("custom-cols");
    const customGrid = $("custom-grid"), customErrors = $("custom-errors");
    const classifyForm = $("classify"), classifyFeedback = $("classify-feedback");
    const operationForm = $("operation"), preview = $("preview"), operationError = $("operation-error");
    const numberHelp = $("number-help");
    const rowSelects = Array.from(operationForm.querySelectorAll("select[data-rows]"));
    const scalarInputs = [$("scale-k"), $("replace-k")];

    let system = null;   // { id, title, matrix }: the starting matrix
    let steps = [];      // { operation, matrix, made, reached }: the matrix after each step

    /* ----- small builders ----- */
    function element(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }
    const math = (string) => BookMath.fragment("$" + string + "$");
    // A stacked fraction, as the book prints it; it reads and copies as "1/3".
    function fractionNode(top, bottom, asMath) {
      const node = element("span", "fraction");
      const part = (className, text) => {
        const piece = element("span", className);
        if (asMath) piece.append(math(text)); else piece.textContent = text;
        return piece;
      };
      node.append(part("numerator", top), element("span", "visually-hidden", "/"), part("denominator", bottom));
      return node;
    }
    function numberNode(value) {
      const node = element("span", "number");
      if (isNumber(value)) {
        const q = valueOf(value);
        if (q.d === 1n) node.textContent = shown(value);
        else {
          if (q.n < 0n) node.append("−");
          node.append(fractionNode(String(abs(q.n)), String(q.d)));
        }
        return node;
      }
      // An expression in the parameters, its letters in italic as in the book.
      node.classList.add("expression");
      const { top, bottom } = parts(value);
      if (isConstant(bottom) && isOne(constant(constantOf(bottom)))) node.append(math(polyText(top, value.v, false)));
      else node.append(fractionNode(polyText(top, value.v, false), polyText(bottom, value.v, false), true));
      return node;
    }
    function operationNode(operation) {
      const node = element("span", "step");
      operationTokens(operation).forEach((token) => {
        node.append(token.fraction ? fractionNode(token.fraction[0], token.fraction[1], Boolean(token.flat)) : math(token.text));
      });
      return node;
    }
    // Text with $math$ marks, or ready-made nodes, into one element.
    function write(target, parts) {
      target.replaceChildren(...parts.map((part) => (typeof part === "string" ? BookMath.fragment(part) : part)));
    }
    function say(state, parts) {
      status.dataset.state = state;
      write(status, parts);
    }

    /* ----- state ----- */
    const current = () => (steps.length ? steps[steps.length - 1] : system);
    const formOf = (matrix) => (isReducedRowEchelon(matrix) ? "rref" : isRowEchelon(matrix) ? "ref" : "none");
    const FORM_NAME = { ref: "row-echelon form", rref: "reduced row-echelon form" };
    const plural = (number, word) => number + " " + word + (number === 1 ? "" : "s");
    function list(items) {
      if (items.length < 3) return items.join(" and ");
      return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
    }

    /* ----- drawing ----- */
    function drawMatrix(matrix, changedRows, marked) {
      const width = matrix[0].length;
      const caption = element("caption", "visually-hidden",
        "Augmented matrix with " + plural(matrix.length, "row") + " and " + plural(width, "column") + ". The last column holds the constants.");
      const head = element("thead"), headRow = element("tr");
      const corner = element("th");
      corner.scope = "col";
      corner.append(element("span", "visually-hidden", "Row"));
      headRow.append(corner);
      for (let c = 0; c < width; c += 1) {
        const cell = element("th", c === width - 1 ? "constant" : "");
        cell.scope = "col";
        cell.append(element("span", "visually-hidden", c === width - 1 ? "Constants" : "Column " + (c + 1)));
        headRow.append(cell);
      }
      head.append(headRow);
      const body = element("tbody");
      matrix.forEach((row, i) => {
        const line = element("tr", changedRows.includes(i) ? "changed" : "");
        line.dataset.row = i + 1;
        const name = element("th", "row-name");
        name.scope = "row";
        name.append(math(rowName(i)));
        if (changedRows.includes(i)) name.append(element("span", "visually-hidden", " (changed by the last step)"));
        line.append(name);
        row.forEach((entry, c) => {
          const cell = element("td", c === width - 1 ? "constant" : "");
          cell.dataset.value = numberText(entry);
          cell.append(numberNode(entry));
          if (marked.some((position) => position.row === i && position.column === c)) {
            cell.classList.add("pivot");
            cell.append(element("span", "visually-hidden", " (pivot)"));
          }
          line.append(cell);
        });
        body.append(line);
      });
      table.replaceChildren(caption, head, body);
      measure();
    }
    // A matrix wider than the screen scrolls inside its own box, which must then take focus.
    function measure() {
      if (scroller.scrollWidth > scroller.clientWidth + 1) {
        scroller.tabIndex = 0;
        scroller.setAttribute("role", "group");
        scroller.setAttribute("aria-label", "Augmented matrix, scrolls sideways");
      } else {
        scroller.removeAttribute("tabindex");
        scroller.removeAttribute("role");
        scroller.removeAttribute("aria-label");
      }
    }

    function drawHistory() {
      historyList.replaceChildren(...steps.map((step) => {
        const item = element("li");
        item.dataset.operation = operationText(step.operation);
        item.append(operationNode(step.operation));
        if (step.assumes && step.assumes.length) {
          const note = element("span", "assumes");
          note.append(" (", math(step.assumes.map((c) => c.text).join(", ")), ")");
          item.append(note);
        }
        if (step.reached) {
          const tag = element("abbr", "reached", step.reached === "rref" ? "RREF" : "REF");
          tag.title = FORM_NAME[step.reached];
          item.append(" ", tag);
        }
        return item;
      }));
      historyEmpty.hidden = steps.length > 0;
      undoButton.setAttribute("aria-disabled", String(steps.length === 0));
      processButton.setAttribute("aria-disabled", String(steps.length === 0));
      processButton.classList.toggle("primary", steps.length > 0 && formOf(current().matrix) === "rref");
      if (!steps.length) processSection.hidden = true;
      drawProcess();
      resetButton.setAttribute("aria-disabled", String(steps.length === 0));
    }

    /* ----- the whole process: the starting matrix, each operation, each matrix it gives ----- */
    function smallMatrix(matrix, marked) {
      const width = matrix[0].length;
      const frame = element("div", "matrix-frame small");
      const grid = element("table", "augmented");
      grid.append(element("caption", "visually-hidden",
        "Augmented matrix with " + plural(matrix.length, "row") + " and " + plural(width, "column") + "."));
      const body = element("tbody");
      matrix.forEach((row, i) => {
        const line = element("tr");
        row.forEach((entry, c) => {
          const cell = element("td", c === width - 1 ? "constant" : "");
          cell.dataset.value = numberText(entry);
          cell.append(numberNode(entry));
          if (marked.some((position) => position.row === i && position.column === c)) cell.classList.add("pivot");
          line.append(cell);
        });
        body.append(line);
      });
      grid.append(body);
      frame.append(grid);
      return frame;
    }
    function drawProcess() {
      if (processSection.hidden) return;
      const last = current().matrix, form = formOf(last);
      const items = [];
      const start = element("li", "process-matrix");
      start.append(element("span", "process-label", "Start"), smallMatrix(system.matrix, []));
      // Where the starting matrix is defined: a divisor typed in an entry, such as (a − 2)/(a − 2).
      const defined = definedWhere(system.matrix);
      if (defined.length) {
        const note = element("span", "assumes");
        note.append(element("span", "visually-hidden", "Defined only for "), math(defined.map((c) => c.text).join(", ")));
        start.append(note);
      }
      items.push(start);
      steps.forEach((step, index) => {
        // An operation stays on the same line as the matrix it gives.
        const item = element("li", "process-step");
        const arrow = element("span", "process-op");
        item.dataset.operation = operationText(step.operation);
        arrow.append(element("span", "visually-hidden", "Step " + (index + 1) + ": "), operationNode(step.operation),
          element("span", "process-arrow", "⟶"));
        if (step.assumes && step.assumes.length) {
          const note = element("span", "assumes");
          note.append(math(step.assumes.map((c) => c.text).join(", ")));
          arrow.append(note);
        }
        const box = element("span", "process-matrix");
        const final = index === steps.length - 1;
        const label = final ? (form === "rref" ? "RREF" : form === "ref" ? "REF" : "Now") : "Step " + (index + 1);
        box.append(element("span", "process-label", label), smallMatrix(step.matrix, final && form !== "none" ? pivots(step.matrix) : []));
        item.append(arrow, box);
        items.push(item);
      });
      processList.replaceChildren(...items);
    }

    function syncRowSelects(rows) {
      rowSelects.forEach((select) => {
        if (select.options.length === rows) return;
        const fallback = Math.min(Number(select.dataset.rows), rows - 1);
        const kept = select.value !== "" && Number(select.value) < rows ? select.value : String(fallback);
        select.replaceChildren(...Array.from({ length: rows }, (_, i) => {
          const option = element("option", "", String(i + 1));
          option.value = String(i);
          return option;
        }));
        select.value = kept;
      });
      // Two of the operations need two rows.
      operationForm.querySelectorAll('input[name="operation"]').forEach((radio) => {
        radio.disabled = rows < 2 && radio.value !== "scaling";
      });
      if (rows < 2) operationForm.elements.operation.value = "scaling";
      showFields();
    }

    function render(changedRows = []) {
      const matrix = current().matrix, form = formOf(matrix);
      document.body.dataset.form = form;
      document.body.dataset.steps = steps.length;
      drawMatrix(matrix, changedRows, form === "none" ? [] : pivots(matrix));
      count.textContent = steps.length ? "after " + plural(steps.length, "step") : "at the start";
      note.hidden = form === "none";
      note.textContent = form === "none" ? "" : FORM_NAME[form];
      drawHistory();
      classifyForm.hidden = form === "none";
      drawParameters(matrix, form);
      syncRowSelects(matrix.length);
    }

    /* ----- loading a system ----- */
    /* ----- parameters: classify for chosen values ----- */
    const parameterBox = $("parameter-values"), parameterInputs = $("parameter-inputs");
    function drawParameters(matrix, form) {
      const letters = parametersOf(system.matrix);
      parameterBox.hidden = !letters.length || form === "none";
      $("answer-label").textContent = letters.length ? "For these values, the system has" : "By the Existence and Uniqueness theorem, the system has";
      if (!letters.length) {
        // Forget the letters too, so that a later system with the same ones gets its boxes back.
        parameterInputs.replaceChildren();
        delete parameterInputs.dataset.letters;
        return;
      }
      if (parameterInputs.dataset.letters !== letters.join("")) {
        parameterInputs.dataset.letters = letters.join("");
        parameterInputs.replaceChildren(...letters.map((letter) => {
          const pair = element("span", "pair"), label = element("label"), input = element("input");
          input.id = "value-" + letter;
          input.type = "text";
          input.inputMode = "text";
          input.autocomplete = "off";
          input.spellcheck = false;
          input.dataset.letter = letter;
          label.htmlFor = input.id;
          label.append(math(letter + " ="));
          pair.append(label, input);
          return pair;
        }));
      }
      const pivotsAssume = pivotConditions(matrix);
      const parts = ["Whether the system has no solution, one, or infinitely many depends on " +
        (letters.length === 1 ? "the parameter $" + letters[0] + "$" : "the parameters " + list(letters.map((l) => "$" + l + "$"))) + "."];
      const defined = definedWhere(system.matrix);
      if (defined.length) parts.push(" Your matrix is defined only for ", math(defined.map((c) => c.text).join(" and ")), ".");
      if (pivotsAssume.length) parts.push(" The pivots marked above assume ", math(pivotsAssume.map((c) => c.text).join(" and ")), ".");
      parts.push(" Choose values, and classify the system for them.");
      write($("parameter-note"), parts);
    }
    /** For a system with parameters: classify the starting system with the chosen values. */
    function classifyWithValues(answer) {
      const letters = parametersOf(system.matrix), values = [];
      for (const input of parameterInputs.querySelectorAll("input")) {
        const parsed = parseNumber(input.value, []);
        if (!parsed.value) {
          classifyFeedback.dataset.state = "prompt";
          write(classifyFeedback, ["Type a number for $" + input.dataset.letter + "$, such as 2 or −1/3."]);
          input.focus();
          return;
        }
        values.push(valueOf(parsed.value));
      }
      const numeric = system.matrix.map((row) => row.map((entry) => substitute(entry, values)));
      const named = list(letters.map((l, i) => "$" + l + " = " + qtext(values[i]).replace("-", "−") + "$"));
      if (numeric.some((row) => row.some((entry) => entry === null)) || definedWhere(system.matrix).some((c) => fails(c, values))) {
        classifyFeedback.dataset.state = "prompt";
        write(classifyFeedback, ["With " + named + ", an entry of the starting matrix has denominator 0, so the system is not defined there. Choose other values."]);
        return;
      }
      const reduced = echelonForm(numeric), result = classify(reduced);
      const parts = [(answer === result.kind ? "Correct. " : "Not quite. ") + "With " + named + ", " + reason(result, reduced, true)];
      // A step that divided by an expression is not valid where it is 0: then the matrix above is not this system.
      const broken = Array.from(new Set(steps.flatMap((step) => step.assumes || []).filter((c) => fails(c, values)).map((c) => c.text)));
      // A pivot that is 0 here only moves: the matrix above is still right for these values.
      const moved = Array.from(new Set(pivotConditions(current().matrix).filter((c) => fails(c, values)).map((c) => c.text)))
        .filter((text) => !broken.includes(text));
      if (broken.length) {
        parts.push(" Careful: your steps assume ", math(broken.join(" and ")),
          ", which fails here, so the matrix above does not describe this case; the answer comes from the starting matrix with these values.");
      } else if (moved.length) {
        parts.push(" Note: the pivots marked above assume ", math(moved.join(" and ")),
          ", which fails here. The matrix above still holds for these values, but its pivots are in other places.");
      }
      classifyFeedback.dataset.state = answer === result.kind ? "correct" : "incorrect";
      write(classifyFeedback, parts);
    }

    function clearClassification() {
      classifyForm.reset();
      classifyFeedback.replaceChildren();
      delete classifyFeedback.dataset.state;
    }
    function formSentence(form) {
      if (form === "rref") return " This matrix is in reduced row-echelon form; the pivots are marked.";
      if (form === "ref") return " This matrix is in row-echelon form; the pivots are marked.";
      return "";
    }
    function load(next, opening) {
      system = { id: next.id, title: next.title, matrix: next.matrix, made: next.matrix.map((row) => row.map(() => false)) };
      steps = [];
      clearClassification();
      clearOperationError();
      render();
      const form = formOf(system.matrix);
      say("info", [opening + formSentence(form) + (form === "none" ? " Choose a row operation." : " Classify the system, or keep reducing.")]);
    }
    const presetSystem = (preset) => ({ id: preset.source, title: preset.title, matrix: parseMatrix(preset.mat).matrix });

    /* ----- one step ----- */
    function perform(operation) {
      const before = current();
      const matrix = applyOperation(before.matrix, operation);
      const zeros = followZeros(before.matrix, before.made, operation, matrix);
      const was = formOf(before.matrix), now = formOf(matrix);
      const reached = (now === "rref" && was !== "rref") || (now === "ref" && was === "none") ? now : null;
      const changedRows = matrix.map((row, i) => i).filter((i) => matrix[i].some((entry, c) => !same(entry, before.matrix[i][c])));
      const assumes = conditionsOf(operation);
      steps.push({ operation, matrix, made: zeros.made, reached, assumes });
      render(changedRows);

      const parts = ["Step " + steps.length + ": ", operationNode(operation), "."];
      if (assumes.length) {
        parts.push(" This step assumes ", math(assumes.map((c) => c.text).join(" and ")),
          ", so that $k$ is " + (operation.type === "scaling" ? "a defined, nonzero number" : "defined") +
          ". The other values need a separate look.");
      }
      // Heard, not shown: the new rows, for a reader who does not see the matrix change.
      changedRows.forEach((i) => parts.push(element("span", "visually-hidden", " Row " + (i + 1) + " is now " + matrix[i].map(shown).join(", ") + ".")));
      if (!changedRows.length) parts.push(" This step did not change the matrix.");
      if (zeros.lost.length) {
        const columns = zeros.lost.map((position) => position.column + 1);
        parts.push(" It put a nonzero entry back in row " + (operation.target + 1) + ", " +
          (columns.length === 1 ? "column " : "columns ") + list(columns) + ", where you had made " +
          (columns.length === 1 ? "a zero" : "zeros") + ". That is allowed: you can undo the step or carry on.");
      }
      if (reached) parts.push(" The matrix is now in " + FORM_NAME[now] + ". The pivots are marked." +
        (now === "rref" ? " Choose Show the whole process to see, or print, every step." : ""));
      else if (was === "rref" && now === "ref") parts.push(" The matrix is still in row-echelon form, but it is no longer reduced.");
      else if (was !== "none" && now === "none") parts.push(" The matrix is no longer in row-echelon form.");
      if (now !== "none" && was === "none") parts.push(" Classify the system below.");
      say(zeros.lost.length ? "warning" : reached ? "success" : "info", parts);
    }

    /* ----- the operation form ----- */
    const kindOf = () => operationForm.elements.operation.value;
    function showFields() {
      const kind = kindOf();
      operationForm.querySelectorAll(".fields").forEach((group) => { group.hidden = group.dataset.kind !== kind; });
      numberHelp.hidden = kind === "interchange";
      showPreview();
    }
    function clearOperationError() {
      operationError.hidden = true;
      operationError.replaceChildren();
      operationForm.querySelectorAll("[aria-invalid]").forEach((control) => {
        control.removeAttribute("aria-invalid");
        if (control.dataset.described !== undefined) control.setAttribute("aria-describedby", control.dataset.described);
        else control.removeAttribute("aria-describedby");
      });
    }
    function operationFailed(control, message) {
      write(operationError, [message]);
      operationError.hidden = false;
      if (control.dataset.described === undefined && control.hasAttribute("aria-describedby")) {
        control.dataset.described = control.getAttribute("aria-describedby");
      }
      control.setAttribute("aria-invalid", "true");
      control.setAttribute("aria-describedby", ((control.dataset.described || "") + " operation-error").trim());
      control.focus();
      say("error", [message]);
    }
    // The operation the form describes: { operation }, or { control, message } when it is not one.
    function readOperation() {
      const kind = kindOf();
      if (kind === "interchange") {
        const first = Number($("swap-first").value), second = Number($("swap-second").value);
        if (first === second) return { control: $("swap-second"), message: "An interchange needs two different rows." };
        return { operation: { type: "interchange", first, second } };
      }
      const input = kind === "scaling" ? $("scale-k") : $("replace-k");
      const parsed = parseNumber(input.value, system ? parametersOf(system.matrix) : []);
      if (!parsed.value) return { control: input, message: numberProblem(parsed, input.value) };
      if (kind === "scaling") {
        if (isZero(parsed.value)) {
          return { control: input, message: "Scaling needs a nonzero $k$: multiplying a row by 0 would throw its equation away." };
        }
        return { operation: { type: "scaling", row: Number($("scale-row").value), k: parsed.value } };
      }
      const source = Number($("replace-source").value), target = Number($("replace-target").value);
      if (source === target) {
        return { control: $("replace-target"), message: "A replacement adds a multiple of one row to a different row. To multiply a row by a number, use Scaling." };
      }
      return { operation: { type: "replacement", k: parsed.value, source, target } };
    }
    // The step in the book's notation, before it is applied; k stays a letter until it is typed.
    function showPreview() {
      const kind = kindOf(), read = readOperation();
      const parts = [];
      if (read.operation) {
        parts.push(operationNode(read.operation));
        if (kind === "replacement") parts.push(element("span", "changes", " row " + (read.operation.target + 1) + " changes"));
        const assumes = conditionsOf(read.operation);
        if (assumes.length) parts.push(element("span", "changes assumes", " assumes "), math(assumes.map((c) => c.text).join(", ")));
      } else if (kind === "interchange") {
        parts.push(math(rowName(Number($("swap-first").value)) + " ↔ " + rowName(Number($("swap-second").value))));
      } else if (kind === "scaling") {
        parts.push(math("k " + rowName(Number($("scale-row").value))));
      } else {
        parts.push(math("k " + rowName(Number($("replace-source").value)) + " + " + rowName(Number($("replace-target").value))));
      }
      preview.replaceChildren(...parts);
    }
    operationForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearOperationError();
      const read = readOperation();
      if (read.operation) perform(read.operation);
      else operationFailed(read.control, read.message);
    });
    operationForm.addEventListener("input", () => { clearOperationError(); showPreview(); });
    operationForm.addEventListener("change", (event) => {
      clearOperationError();
      if (event.target.name === "operation") showFields();
      else showPreview();
    });
    scalarInputs.forEach((input) => input.addEventListener("focus", () => input.select()));

    /* ----- undo and reset ----- */
    undoButton.addEventListener("click", () => {
      clearOperationError();
      if (!steps.length) { say("info", ["There is no step to undo."]); return; }
      const step = steps.pop();
      render();
      say("info", ["Undid step " + (steps.length + 1) + ", ", operationNode(step.operation), "." + formSentence(formOf(current().matrix))]);
    });
    resetButton.addEventListener("click", () => {
      clearOperationError();
      if (!steps.length) { say("info", ["The matrix is already the starting matrix."]); return; }
      steps = [];
      clearClassification();
      render();
      say("info", ["Back to the starting matrix. The history is empty." + formSentence(formOf(system.matrix))]);
    });

    processButton.addEventListener("click", () => {
      if (!steps.length) { say("info", ["Apply a row operation first; the whole process then lists every step."]); return; }
      processSection.hidden = false;
      drawProcess();
      processSection.scrollIntoView({ block: "start", behavior: "smooth" });
      $("process-heading").focus();
    });
    $("hide-process").addEventListener("click", () => {
      processSection.hidden = true;
      processButton.focus();
    });
    $("print-process").addEventListener("click", () => {
      document.body.classList.add("printing-process");
      root.print();
    });
    root.addEventListener("afterprint", () => document.body.classList.remove("printing-process"));

    /* ----- classifying the system ----- */
    function reason(result, matrix, elsewhere) {
      const variables = matrix[0].length - 1;
      if (result.kind === "none") {
        return (elsewhere ? "a row-echelon form of the system has a row that reads" : "Row " + (result.row + 1) + " reads") +
          " $0 = " + shown(result.constant) + "$, so the augmented column is a pivot column. " +
          "By the existence part of the theorem the system is inconsistent: it has no solution.";
      }
      const consistent = (elsewhere ? "a row-echelon form of the system has no row $0 = d$ with $d ≠ 0$" : "No row reads $0 = d$ with $d ≠ 0$") +
        ", so the system is consistent. ";
      if (result.kind === "unique") {
        return consistent + (variables === 1 ? "The column of the coefficient matrix is a pivot column" :
          "All " + variables + " columns of the coefficient matrix are pivot columns") +
          ", so there are no free variables: the system has a unique solution.";
      }
      const names = result.free.map((c) => "$x" + String(c + 1).replace(/\d/g, (digit) => SUBSCRIPTS[digit]) + "$");
      return consistent + (names.length === 1 ? "Column " + (result.free[0] + 1) + " of the coefficient matrix has no pivot, so " + names[0] + " is a free variable" :
        "Columns " + list(result.free.map((c) => c + 1)) + " of the coefficient matrix have no pivot, so " + list(names) + " are free variables") +
        ": the system has infinitely many solutions.";
    }
    classifyForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const answer = classifyForm.elements.answer.value;
      if (!answer) {
        classifyFeedback.dataset.state = "prompt";
        write(classifyFeedback, ["Choose one of the three answers first."]);
        classifyForm.elements.answer.focus();
        return;
      }
      if (parametersOf(system.matrix).length) { classifyWithValues(answer); return; }
      const matrix = current().matrix, result = classify(matrix);
      classifyFeedback.dataset.state = answer === result.kind ? "correct" : "incorrect";
      write(classifyFeedback, [(answer === result.kind ? "Correct. " : "Not quite. ") + reason(result, matrix)]);
    });
    classifyForm.addEventListener("change", () => {
      classifyFeedback.replaceChildren();
      delete classifyFeedback.dataset.state;
    });

    /* ----- choosing a system ----- */
    // Rebuild the grid of entry boxes. `values` is a full matrix of strings; without
    // it, what has been typed is kept, the constants staying in the last column.
    function fillGrid(values) {
      const rows = Number(customRows.value), columns = Number(customColumns.value);
      const old = values || Array.from(customGrid.querySelectorAll("input")).reduce((kept, input) => {
        (kept[input.dataset.row] = kept[input.dataset.row] || [])[input.dataset.column] = input.value;
        return kept;
      }, []);
      const valueAt = (i, c) => {
        const row = old[i];
        if (!row) return "0";
        if (c === columns - 1) return row[row.length - 1];
        return c < row.length - 1 ? row[c] : "0";
      };
      customGrid.style.setProperty("--columns", columns);
      customGrid.replaceChildren();
      for (let i = 0; i < rows; i += 1) {
        for (let c = 0; c < columns; c += 1) {
          const label = element("label", c === columns - 1 ? "constant" : "");
          const input = element("input");
          input.type = "text";
          input.inputMode = "text";
          input.autocomplete = "off";
          input.autocapitalize = "off";
          input.spellcheck = false;
          input.id = "entry-" + (i + 1) + "-" + (c + 1);
          input.dataset.row = i;
          input.dataset.column = c;
          input.value = valueAt(i, c);
          input.setAttribute("aria-describedby", "custom-help");
          input.addEventListener("focus", () => input.select());
          label.append(element("span", "visually-hidden", "Row " + (i + 1) + (c === columns - 1 ? ", constant" : ", column " + (c + 1))), input);
          customGrid.append(label);
        }
      }
    }
    function showCustomForm(matrix) {
      if (matrix) {
        customRows.value = String(matrix.length);
        customColumns.value = String(matrix[0].length);
        fillGrid(matrix.map((row) => row.map(typedForm)));
      }
      customForm.hidden = false;
      editCustom.hidden = true;
    }
    function clearCustomErrors() {
      customErrors.hidden = true;
      customErrors.replaceChildren();
      customGrid.querySelectorAll("[aria-invalid]").forEach((input) => {
        input.removeAttribute("aria-invalid");
        input.setAttribute("aria-describedby", "custom-help");
      });
    }
    [customRows, customColumns].forEach((select) => select.addEventListener("change", () => { clearCustomErrors(); fillGrid(); }));
    customGrid.addEventListener("input", clearCustomErrors);
    customForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearCustomErrors();
      const rows = Number(customRows.value), columns = Number(customColumns.value);
      const matrix = Array.from({ length: rows }, () => []);
      const wrong = [];
      const inputs = Array.from(customGrid.querySelectorAll("input"));
      const letters = lettersIn(inputs.map((input) => input.value));
      if (letters.length > MAX_PARAMETERS) {
        // Shown in the form itself: in the pop-up, the status line below the matrix is not on screen yet.
        const item = element("li", "", tooManyParameters(letters));
        item.id = "entry-error-parameters";
        customErrors.append(item);
        customErrors.hidden = false;
        say("error", [tooManyParameters(letters)]);
        inputs.find((input) => /[a-z]/.test(input.value.replace(FUNCTION_WORDS, ""))).focus();
        return;
      }
      inputs.forEach((input) => {
        const parsed = parseNumber(input.value, letters);
        const i = Number(input.dataset.row), c = Number(input.dataset.column);
        if (parsed.value) { matrix[i][c] = Object.assign(parsed.value, { typed: input.value.trim() }); return; }
        const item = element("li", "", "Row " + (i + 1) + (c === columns - 1 ? ", constant: " : ", column " + (c + 1) + ": ") + numberProblem(parsed, input.value));
        item.id = "entry-error-" + (i + 1) + "-" + (c + 1);
        customErrors.append(item);
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", "custom-help " + item.id);
        wrong.push(input);
      });
      if (wrong.length) {
        customErrors.hidden = false;
        wrong[0].focus();
        say("error", [wrong.length === 1 ? "One entry of your matrix needs correcting." : wrong.length + " entries of your matrix need correcting."]);
        return;
      }
      customForm.hidden = true;
      editCustom.hidden = false;
      load({ id: "custom", title: "Your matrix", matrix },
        "Your " + rows + " × " + columns + " augmented matrix is loaded. The history is empty.");
      editCustom.focus();
    });
    editCustom.addEventListener("click", () => {
      showCustomForm();
      customGrid.querySelector("input").focus();
    });
    systemSelect.addEventListener("change", () => {
      if (systemSelect.value === "custom") {
        // Start from the matrix on the page, so that a book example can be varied.
        showCustomForm(system.id === "custom" ? null : system.matrix);
        say("info", ["Type the entries of your augmented matrix, then choose Use this matrix. Until then the matrix on the page stays as it is."]);
        return;
      }
      customForm.hidden = true;
      editCustom.hidden = true;
      const preset = PRESETS.find((candidate) => candidate.source === systemSelect.value);
      load(presetSystem(preset), "Loaded “" + preset.title + ".” The history is empty.");
    });

    /* ----- go ----- */
    document.documentElement.classList.add("js-ready");
    stepper.hidden = false;
    fillGrid();
    const params = new URLSearchParams(root.location.search);
    // In the book's figure, R away from a text box opens the pop-up, as it does on the rest of the page.
    if (params.get("mode") !== "custom" && root.parent && root.parent !== root) {
      document.addEventListener("keydown", (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || event.repeat) return;
        const typing = event.target.closest && event.target.closest("input, textarea, select, [contenteditable]");
        if (!typing && (event.key === "r" || event.key === "R")) {
          event.preventDefault();
          root.parent.postMessage({ type: "math53-row-reduction-open" }, root.location.origin);
        }
      });
    }
    // ?mode=custom is the pop-up of the notes (custom.js): only "Enter your own".
    if (params.get("mode") === "custom") {
      document.documentElement.classList.add("custom-only");
      systemSelect.value = "custom";
      systemSelect.hidden = true;
      document.querySelector('label[for="system"]').hidden = true;
      const board = document.querySelector(".board");
      // The operation comes first, beside the matrix when the pop-up is wide, above it when not.
      stepper.insertBefore(operationForm, board);
      stepper.insertBefore(classifyForm, board);
      const later = [board, operationForm];
      later.forEach((part) => { part.hidden = true; });
      customForm.addEventListener("submit", () => {
        if (!customForm.hidden) return;
        later.forEach((part) => { part.hidden = false; });
        document.querySelector(".intro").hidden = true;
      });
      editCustom.addEventListener("click", () => { document.querySelector(".intro").hidden = false; });
      showCustomForm(null);
      // In the pop-up, Esc, or R away from a text box, closes it.
      if (root.parent && root.parent !== root) {
        document.addEventListener("keydown", (event) => {
          if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
          const typing = event.target.closest && event.target.closest("input, textarea, select, [contenteditable]");
          if (event.key === "Escape" || (!typing && (event.key === "r" || event.key === "R"))) {
            event.preventDefault();
            root.parent.postMessage({ type: "math53-row-reduction-close" }, root.location.origin);
          }
        });
      }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      root.addEventListener("resize", measure);
      return;
    }
    // Read ?mat= by hand: URLSearchParams turns "+" into a space, and a+b would lose its plus.
    const raw = /[?&]mat=([^&]*)/.exec(root.location.search);
    let given = null;
    try { given = raw ? decodeURIComponent(raw[1]) : null; } catch (error) { given = raw[1]; }
    const parsed = given === null ? null : parseMatrix(given);
    if (parsed && parsed.matrix) {
      systemSelect.value = "custom";
      showCustomForm(parsed.matrix);
      customForm.hidden = true;
      editCustom.hidden = false;
      load({ id: "custom", title: "Your matrix", matrix: parsed.matrix },
        "The " + parsed.matrix.length + " × " + parsed.matrix[0].length + " augmented matrix from the link is loaded.");
    } else {
      load(presetSystem(PRESETS[0]), "This is the augmented matrix of “" + PRESETS[0].title + ".”");
      if (parsed) {
        say("error", ["The matrix in the link could not be read. " + parsed.error + " The first example is shown instead."]);
      }
    }
    // A wide matrix is measured again once the book font has arrived, and when the frame changes width.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    root.addEventListener("resize", measure);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})(typeof globalThis !== "undefined" ? globalThis : this);
