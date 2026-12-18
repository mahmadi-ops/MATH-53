(function (root) {
  "use strict";

  // Every entry is an exact fraction [numerator, denominator] of BigInts, in
  // lowest terms with a positive denominator. No floating-point arithmetic.
  const MAX_ENTRY_LENGTH = 40;
  const ZERO = Object.freeze([0n, 1n]);
  const ONE = Object.freeze([1n, 1n]);
  const abs = (value) => value < 0n ? -value : value;

  function gcd(a, b) {
    a = abs(a);
    b = abs(b);
    while (b !== 0n) [a, b] = [b, a % b];
    return a;
  }

  function fraction(numerator, denominator) {
    if (denominator === 0n) throw new RangeError("A fraction needs a nonzero denominator.");
    if (denominator < 0n) {
      numerator = -numerator;
      denominator = -denominator;
    }
    const divisor = gcd(numerator, denominator) || 1n;
    return [numerator / divisor, denominator / divisor];
  }

  const add = (a, b) => fraction(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  const multiply = (a, b) => fraction(a[0] * b[0], a[1] * b[1]);
  const equal = (a, b) => a[0] === b[0] && a[1] === b[1];
  const isZero = (a) => a[0] === 0n;
  const dot = (u, v) => u.reduce((sum, entry, index) => add(sum, multiply(entry, v[index])), ZERO);

  /** Read a whole number, a fraction a/b or a terminating decimal. Returns null if it is none of these. */
  function parseNumber(text) {
    const entry = String(text).trim().replace(/[−–]/g, "-").replace(/\s+/g, "");
    let match = /^([+-]?)(\d+)$/.exec(entry);
    if (match) return fraction(BigInt(match[2]) * (match[1] === "-" ? -1n : 1n), 1n);
    match = /^([+-]?)(\d+)\/(\d+)$/.exec(entry);
    if (match) {
      const denominator = BigInt(match[3]);
      if (denominator === 0n) return "zero-denominator";
      return fraction(BigInt(match[2]) * (match[1] === "-" ? -1n : 1n), denominator);
    }
    match = /^([+-]?)(\d*)\.(\d*)$/.exec(entry);
    if (match && (match[2] !== "" || match[3] !== "")) {
      const digits = BigInt((match[2] || "0") + match[3]);
      return fraction(digits * (match[1] === "-" ? -1n : 1n), 10n ** BigInt(match[3].length));
    }
    return null;
  }

  function parseEntries(values) {
    if (!Array.isArray(values) || values.length !== 6) throw new TypeError("Enter six matrix entries.");
    const errors = [];
    const entries = values.map((value, index) => {
      const text = String(value).trim();
      const location = `Row ${Math.floor(index / 2) + 1}, column ${index % 2 + 1}`;
      let kind = null;
      let message = "";
      let parsed = null;
      if (text === "") {
        kind = "blank";
        message = `${location}: enter a number.`;
      } else if (text.length > MAX_ENTRY_LENGTH) {
        kind = "length";
        message = `${location}: use at most ${MAX_ENTRY_LENGTH} characters.`;
      } else {
        parsed = parseNumber(text);
        if (parsed === "zero-denominator") {
          kind = "zero-denominator";
          message = `${location}: a fraction cannot have denominator 0.`;
        } else if (parsed === null) {
          kind = "number";
          message = `${location}: use a whole number, a fraction such as 3/5 or −4/5, or a decimal such as 0.6.`;
        }
      }
      if (kind) {
        errors.push({ index, kind, message });
        return ZERO;
      }
      return parsed;
    });
    return {
      matrix: errors.length ? null : [entries.slice(0, 2), entries.slice(2, 4), entries.slice(4, 6)],
      errors
    };
  }

  /** Analyze a 3 × 2 array of fractions. */
  function analyzeMatrix(matrix) {
    const isFraction = (entry) => Array.isArray(entry) && entry.length === 2 && typeof entry[0] === "bigint" && typeof entry[1] === "bigint" && entry[1] > 0n;
    if (!Array.isArray(matrix) || matrix.length !== 3 || matrix.some((row) => !Array.isArray(row) || row.length !== 2 || !row.every(isFraction))) {
      throw new TypeError("Expected a 3 × 2 matrix of fractions.");
    }
    const columns = [0, 1].map((column) => matrix.map((row) => row[column]));
    const squaredLengths = columns.map((column) => dot(column, column));
    const columnDot = dot(columns[0], columns[1]);
    const zeroCount = matrix.reduce((count, row) => count + row.filter(isZero).length, 0);
    const qtq = [[squaredLengths[0], columnDot], [columnDot, squaredLengths[1]]];
    const qqt = matrix.map((rowI) => matrix.map((rowJ) => dot(rowI, rowJ)));
    const unitColumns = squaredLengths.map((value) => equal(value, ONE));
    const orthogonal = isZero(columnDot);
    const orthonormal = unitColumns[0] && unitColumns[1] && orthogonal;
    const enoughZeros = zeroCount >= 3;
    const differing = [];
    qqt.forEach((row, i) => row.forEach((entry, j) => {
      if (!equal(entry, i === j ? ONE : ZERO)) differing.push([i, j]);
    }));
    // Q times each of its own columns under QQ^T: used to show that QQ^T fixes Col Q.
    const fixesColumns = columns.every((column) => qqt.every((row, i) => equal(dot(row, column), column[i])));
    return {
      squaredLengths,
      columnDot,
      zeroCount,
      qtq,
      qqt,
      unitColumns,
      orthogonal,
      orthonormal,
      enoughZeros,
      differing,
      qqtIsIdentity: differing.length === 0,
      fixesColumns,
      accepted: orthonormal && enoughZeros
    };
  }

  function display(value) {
    const sign = value[0] < 0n ? "−" : "";
    const numerator = abs(value[0]).toString();
    return value[1] === 1n ? sign + numerator : `${sign}${numerator}/${value[1].toString()}`;
  }

  const api = Object.freeze({ parseNumber, parseEntries, analyzeMatrix, display, fraction, MAX_ENTRY_LENGTH });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.CounterexampleOrthonormalColumns = api;
  if (typeof document === "undefined") return;

  function init() {
    const form = document.getElementById("matrix-form");
    if (!form) return;
    const inputs = Array.from(form.querySelectorAll("[data-matrix-entry]"));
    const status = document.getElementById("feedback-status");
    const errorsList = document.getElementById("input-errors");
    const results = document.getElementById("results");
    const conditions = document.getElementById("condition-results");
    const facts = document.getElementById("matrix-facts");
    const showVerification = document.getElementById("show-verification");
    const verification = document.getElementById("verification");
    const verificationContent = document.getElementById("verification-content");
    const hint = document.getElementById("hint");
    const hintButton = document.getElementById("toggle-hint");
    let acceptedAnalysis = null;
    let hasChecked = false;

    function element(tag, text, className) {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      if (className) node.className = className;
      return node;
    }

    function math(text) {
      // Only fixed, local expressions enter this helper; user values use textContent.
      const node = element("span");
      node.innerHTML = text;
      return node;
    }

    const ordinal = (count) => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][count];

    function matrixNode(rows, name, differing) {
      const node = element("span", undefined, "math-matrix");
      node.style.gridTemplateColumns = `repeat(${rows[0].length}, auto)`;
      node.dataset.matrix = rows.map((row) => row.map(display).join(",")).join(";");
      node.setAttribute("role", "img");
      node.setAttribute("aria-label", `${name}: ${rows.length} by ${rows[0].length} matrix with rows ${rows.map((row) => row.map(display).join(", ")).join("; ")}`);
      rows.forEach((row, i) => row.forEach((entry, j) => {
        const marked = differing && differing.some(([r, c]) => r === i && c === j);
        const cell = element("span", display(entry), marked ? "differs" : undefined);
        cell.setAttribute("aria-hidden", "true");
        node.append(cell);
      }));
      return node;
    }

    function productLine(nameHtml, rows, name, tailHtml, differing) {
      const line = element("div", undefined, "product-line");
      const label = math(nameHtml);
      label.className = "product-name";
      line.append(label, matrixNode(rows, name, differing));
      if (tailHtml) line.append(math(tailHtml));
      return line;
    }

    function clearInvalid() {
      inputs.forEach((input) => {
        input.removeAttribute("aria-invalid");
        input.setAttribute("aria-describedby", "entry-help");
      });
      errorsList.replaceChildren();
      errorsList.hidden = true;
    }

    function clearResults() {
      acceptedAnalysis = null;
      results.hidden = true;
      facts.replaceChildren();
      conditions.replaceChildren();
      showVerification.hidden = true;
      showVerification.setAttribute("aria-expanded", "false");
      showVerification.textContent = "Show verification";
      verification.hidden = true;
      verificationContent.replaceChildren();
    }

    function showErrors(errors) {
      errors.forEach((error) => {
        const errorItem = element("li", error.message);
        errorItem.id = `entry-error-${error.index}`;
        errorsList.append(errorItem);
        inputs[error.index].setAttribute("aria-invalid", "true");
        inputs[error.index].setAttribute("aria-describedby", `entry-help ${errorItem.id}`);
      });
      errorsList.hidden = errors.length === 0;
    }

    function condition(name, passed, label, detail) {
      const item = element("li");
      item.dataset.condition = name;
      item.dataset.passed = String(passed);
      item.append(element("span", passed ? "Pass" : "Revise", "condition-mark"));
      const title = element("strong");
      title.append(label);
      item.append(title, element("span", detail, "condition-detail"));
      conditions.append(item);
    }

    function showAnalysis(analysis) {
      facts.append(productLine("<var>Q</var><sup>T</sup><var>Q</var> =", analysis.qtq, "Q transpose times Q",
        analysis.orthonormal ? "= <var>I</var><sub>2</sub>" : "≠ <var>I</var><sub>2</sub>"));
      [0, 1].forEach((column) => {
        const value = display(analysis.squaredLengths[column]);
        condition(`length-${column + 1}`, analysis.unitColumns[column], document.createTextNode(`Column ${column + 1} has length 1`),
          analysis.unitColumns[column]
            ? "The squares of its entries add up to 1."
            : `The squares of its entries add up to ${value}, not 1.`);
      });
      condition("orthogonal", analysis.orthogonal, document.createTextNode("The columns are orthogonal"),
        `The dot product of the two columns is ${display(analysis.columnDot)}.`);
      condition("zeros", analysis.enoughZeros, document.createTextNode("At least three entries are 0"),
        `Your matrix has ${ordinal(analysis.zeroCount)} zero ${analysis.zeroCount === 1 ? "entry" : "entries"}.`);
      results.hidden = false;
      if (analysis.accepted) {
        acceptedAnalysis = analysis;
        showVerification.hidden = false;
      }
    }

    function renderVerification(analysis) {
      verificationContent.replaceChildren();
      const opening = element("p");
      opening.append(math("The columns of your matrix are orthonormal. The entries of <var>Q</var><sup>T</sup><var>Q</var> are the dot products of the columns of <var>Q</var> with one another, so"));
      const first = productLine("<var>Q</var><sup>T</sup><var>Q</var> =", analysis.qtq, "Q transpose times Q", "= <var>I</var><sub>2</sub>.");

      const card = element("div", undefined, "product-card");
      card.id = "other-product";
      const heading = element("h3");
      heading.append(math("The other product"));
      const second = productLine("<var>QQ</var><sup>T</sup> =", analysis.qqt, "Q times Q transpose", "≠ <var>I</var><sub>3</sub>.", analysis.differing);
      const [row, column] = analysis.differing[0];
      const explain = element("p");
      explain.append(math(`The entries of <var>QQ</var><sup>T</sup> are the dot products of the <em>rows</em> of <var>Q</var> with one another. ${ordinal(analysis.differing.length).replace(/^./, (letter) => letter.toUpperCase())} of its nine entries ${analysis.differing.length === 1 ? "differs" : "differ"} from the ${analysis.differing.length === 1 ? "entry" : "entries"} of <var>I</var><sub>3</sub>; ${analysis.differing.length === 1 ? "it is" : "they are"} shown in bold. `));
      explain.append(document.createTextNode(`For example, the entry in row ${row + 1}, column ${column + 1} is ${display(analysis.qqt[row][column])} instead of ${row === column ? "1" : "0"}.`));
      card.append(heading, second, explain);

      const conclusion = element("p", undefined, "conclusion");
      conclusion.append(math("So <var>Q</var><sup>T</sup><var>Q</var> = <var>I</var><sub>2</sub> while <var>QQ</var><sup>T</sup> ≠ <var>I</var><sub>3</sub>: <strong>the claim is false</strong>. No 3 × 2 matrix can do better. If <var>QQ</var><sup>T</sup> were <var>I</var><sub>3</sub>, the three rows of <var>Q</var> would be orthonormal vectors in ℝ<sup>2</sup>, and ℝ<sup>2</sup> has no three linearly independent vectors."));
      const closing = element("p");
      closing.append(math("The matrix <var>QQ</var><sup>T</sup> is not the identity, but it is not junk either. It sends each column of <var>Q</var> to itself, and the book shows later that it is the projection onto the plane spanned by the columns of <var>Q</var>."));
      verificationContent.append(opening, first, card, conclusion, closing);
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearInvalid();
      clearResults();
      hasChecked = true;
      const parsed = parseEntries(inputs.map((input) => input.value));
      showErrors(parsed.errors);
      if (!parsed.matrix) {
        const onlyBlank = parsed.errors.every((error) => error.kind === "blank");
        status.textContent = onlyBlank ? "Fill every entry with a number, then check again." : "Some entries are not numbers this builder can read. Correct the marked entries, then check again.";
        status.dataset.state = "error";
      } else {
        const analysis = analyzeMatrix(parsed.matrix);
        showAnalysis(analysis);
        if (analysis.accepted) {
          status.textContent = "Counterexample found! Your matrix meets every condition. Choose Show verification to see both products.";
          status.dataset.state = "success";
        } else if (analysis.orthonormal) {
          status.textContent = "The columns are orthonormal, so this matrix already contradicts the claim. For this challenge, find one with at least three zero entries.";
          status.dataset.state = "error";
        } else {
          status.textContent = "Keep working: revise the conditions marked below, then check again.";
          status.dataset.state = "error";
        }
      }
      if (parsed.errors.length) inputs[parsed.errors[0].index].focus();
    });

    inputs.forEach((input) => input.addEventListener("input", () => {
      clearInvalid();
      clearResults();
      if (hasChecked) {
        status.textContent = "Your matrix has changed. Check it again to update the results.";
        delete status.dataset.state;
      }
    }));

    form.addEventListener("reset", () => {
      clearInvalid();
      clearResults();
      hint.hidden = true;
      hintButton.setAttribute("aria-expanded", "false");
      status.textContent = "";
      delete status.dataset.state;
      hasChecked = false;
      inputs[0].focus();
    });

    hintButton.addEventListener("click", () => {
      hint.hidden = !hint.hidden;
      hintButton.setAttribute("aria-expanded", String(!hint.hidden));
    });

    showVerification.addEventListener("click", () => {
      if (!acceptedAnalysis) return;
      if (verification.hidden) renderVerification(acceptedAnalysis);
      verification.hidden = !verification.hidden;
      showVerification.setAttribute("aria-expanded", String(!verification.hidden));
      showVerification.textContent = verification.hidden ? "Show verification" : "Hide verification";
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
