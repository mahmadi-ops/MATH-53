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
  const add = (a, b) => make(a.n * b.d + b.n * a.d, a.d * b.d);
  const subtract = (a, b) => make(a.n * b.d - b.n * a.d, a.d * b.d);
  const multiply = (a, b) => make(a.n * b.n, a.d * b.d);
  const divide = (a, b) => make(a.n * b.d, a.d * b.n);
  const isZero = (a) => a.n === 0n;
  const isOne = (a) => a.n === 1n && a.d === 1n;
  const same = (a, b) => a.n === b.n && a.d === b.d;
  /** "-4/3" or "5": the form used in ?mat=, in data attributes and by the checks. */
  const numberText = (a) => (a.d === 1n ? String(a.n) : a.n + "/" + a.d);
  /** The same with a real minus sign, for the page. */
  const shown = (a) => numberText(a).replace("-", "−");

  /* ---------- reading numbers and matrices ---------- */
  const MAX_ROWS = 4, MIN_COLUMNS = 2, MAX_COLUMNS = 6, MAX_DIGITS = 12;

  /** An integer or a fraction such as -2/3. Returns { value } or { error, suggestion }. */
  function parseNumber(text) {
    const source = String(text).replace(/[−–]/g, "-").replace(/\s+/g, "");
    if (source === "") return { error: "blank" };
    const fraction = /^([+-]?)(\d+)(?:\/(\d+))?$/.exec(source);
    if (fraction) {
      const sign = fraction[1], top = fraction[2], bottom = fraction[3] || "1";
      if (top.length > MAX_DIGITS || bottom.length > MAX_DIGITS) return { error: "long" };
      if (/^0+$/.test(bottom)) return { error: "zero-denominator" };
      return { value: make(sign === "-" ? -BigInt(top) : BigInt(top), BigInt(bottom)) };
    }
    // Decimals are not accepted, but the message can say which fraction was meant.
    const decimal = /^([+-]?)(\d*)\.(\d*)$/.exec(source);
    if (decimal && (decimal[2] + decimal[3]).length > 0 && (decimal[2] + decimal[3]).length <= MAX_DIGITS) {
      const digits = BigInt(decimal[2] + decimal[3]);
      return { error: "decimal", suggestion: make(decimal[1] === "-" ? -digits : digits, 10n ** BigInt(decimal[3].length)) };
    }
    return { error: "format" };
  }

  /** What to tell the student about a number that parseNumber did not accept. */
  function numberProblem(result, typed) {
    switch (result.error) {
      case "blank": return "Type an integer or a fraction such as −2/3.";
      case "decimal": return "This page keeps fractions exact: write " + shown(result.suggestion) + " instead of " + String(typed).trim() + ".";
      case "zero-denominator": return "A fraction cannot have denominator 0.";
      case "long": return "Use at most " + MAX_DIGITS + " digits in a numerator or a denominator.";
      default: return "Write an integer or a fraction, such as 3 or −2/3.";
    }
  }

  /** Rows separated by colons, entries by commas: "1,1,2,-1:2,1,3,0". Returns { matrix } or { error }. */
  function parseMatrix(text) {
    const lines = String(text).split(":");
    if (lines.length > MAX_ROWS) return { error: "A matrix here has at most " + MAX_ROWS + " rows." };
    const matrix = [];
    for (let i = 0; i < lines.length; i += 1) {
      const cells = lines[i].split(",");
      const row = [];
      for (let j = 0; j < cells.length; j += 1) {
        const parsed = parseNumber(cells[j]);
        if (!parsed.value) return { error: "Row " + (i + 1) + ", entry " + (j + 1) + ": " + numberProblem(parsed, cells[j]) };
        row.push(parsed.value);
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
    if (k.d === 1n) return [{ text: k.n === -1n ? "−" : shown(k) }];
    const tokens = k.n < 0n ? [{ text: "−" }] : [];
    tokens.push({ fraction: [String(abs(k.n)), String(k.d)] });
    return tokens;
  }
  function operationTokens(operation) {
    if (operation.type === "interchange") return [{ text: rowName(operation.first) + " ↔ " + rowName(operation.second) }];
    if (operation.type === "scaling") return scalarTokens(operation.k, false).concat({ text: rowName(operation.row) });
    return scalarTokens(operation.k, true).concat({ text: rowName(operation.source) + " + " + rowName(operation.target) });
  }
  /** "r₁ ↔ r₂", "(1/3)r₂", "−2r₁ + r₃": the step on one line, for text that cannot stack a fraction. */
  const operationText = (operation) => operationTokens(operation)
    .map((token) => (token.fraction ? "(" + token.fraction.join("/") + ")" : token.text)).join("");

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
    parseNumber, numberProblem, parseMatrix, matrixParam, numberText,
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
    function fractionNode(top, bottom) {
      const node = element("span", "fraction");
      node.append(element("span", "numerator", top), element("span", "visually-hidden", "/"), element("span", "denominator", bottom));
      return node;
    }
    function numberNode(value) {
      const node = element("span", "number");
      if (value.d === 1n) node.textContent = shown(value);
      else {
        if (value.n < 0n) node.append("−");
        node.append(fractionNode(String(abs(value.n)), String(value.d)));
      }
      return node;
    }
    function operationNode(operation) {
      const node = element("span", "step");
      operationTokens(operation).forEach((token) => {
        node.append(token.fraction ? fractionNode(token.fraction[0], token.fraction[1]) : math(token.text));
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
      items.push(start);
      steps.forEach((step, index) => {
        // An operation stays on the same line as the matrix it gives.
        const item = element("li", "process-step");
        const arrow = element("span", "process-op");
        item.dataset.operation = operationText(step.operation);
        arrow.append(element("span", "visually-hidden", "Step " + (index + 1) + ": "), operationNode(step.operation),
          element("span", "process-arrow", "⟶"));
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
      syncRowSelects(matrix.length);
    }

    /* ----- loading a system ----- */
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
      steps.push({ operation, matrix, made: zeros.made, reached });
      render(changedRows);

      const parts = ["Step " + steps.length + ": ", operationNode(operation), "."];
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
      const parsed = parseNumber(input.value);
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
    function reason(result, matrix) {
      const variables = matrix[0].length - 1;
      if (result.kind === "none") {
        return "Row " + (result.row + 1) + " reads $0 = " + shown(result.constant) + "$, so the augmented column is a pivot column. " +
          "By the existence part of the theorem the system is inconsistent: it has no solution.";
      }
      const consistent = "No row reads $0 = d$ with $d ≠ 0$, so the system is consistent. ";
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
        fillGrid(matrix.map((row) => row.map(shown)));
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
      customGrid.querySelectorAll("input").forEach((input) => {
        const parsed = parseNumber(input.value);
        const i = Number(input.dataset.row), c = Number(input.dataset.column);
        if (parsed.value) { matrix[i][c] = parsed.value; return; }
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
    const given = params.get("mat");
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
