// How well the companion finds things: run sample questions and problems
// against a built index and see where the expected units land.
//
//   node scripts/companion/check.js output/full/companion [MODEL_ROOT]
//
// The folder is the companion folder of a build (it holds index.json and
// model/).  MODEL_ROOT defaults to its model/ folder.  For each query the
// table gives the rank of the first expected unit (1 is best; "-" means not
// in the top 5) and the best match.  Off-topic queries should come out weak.
//
// The expected units are a teacher's judgment of what a student asking that
// should be shown; more than one is often acceptable.  While only Chapter 1
// is searched, questions about later chapters count as off-topic; move them
// to ASK and SIMILAR (with their expected units) as chapters are added.  Exit status 1 if fewer than 80% of the queries find
// an expected unit in their top 3, or if an off-topic query is not weak.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pipeline, env } from "@huggingface/transformers";
import { MODEL, Keywords, search, queryText, fromBase64, KEYWORD_WEIGHT } from "./site/core.js";

const ASK = [
    ["What does it mean for a system to be consistent?", ["def-consistent"]],
    ["what's the difference between row echelon form and reduced row echelon form", ["def-reduced-row-echelon", "def-row-echelon"]],
    ["How can I tell if a system has infinitely many solutions?", ["rem-free-variables-count", "rem-free-variables-count-3", "thm-zero-one-infinitely-many", "subsec-three-outcomes-13", "subsec-three-outcomes-14"]],
    ["what is a free variable", ["def-pivot"]],
    ["Can a linear system have exactly two solutions?", ["thm-zero-one-infinitely-many", "thm-zero-one-infinitely-many-3"]],
    ["why don't row operations change the solution set", ["rem-operations-reversible", "rem-operations-reversible-3", "sec-elementary-operations-7"]],
    ["what is a pivot position", ["def-pivot"]],
    ["Is the reduced echelon form of a matrix unique?", ["thm-rref-unique", "subsec-pivots-5"]],
    ["how do I recognize an inconsistent system from the augmented matrix", ["rem-inconsistency-test", "rem-free-variables-count", "rem-free-variables-count-3"]],
    ["what are the steps of the row reduction algorithm", ["alg-row-reduction", "rem-forward-backward"]],
    ["what does parametric form mean", ["def-parameter"]],
    ["what are the three elementary row operations", ["def-elementary-operations", "p-row-operation-shorthand"]],
    ["what is an augmented matrix", ["def-augmented-matrix"]],
    ["how many polynomials go through n data points", ["thm-interpolating-polynomial", "thm-interpolating-polynomial-3"]],
    ["what does it mean for two matrices to be row equivalent", ["def-row-equivalent"]],
    ["what makes an equation linear", ["def-linear-equation"]],
    ["what does a system with no solution look like geometrically", ["rem-geometric-interpretation", "subsec-graphical-solutions-4", "subsec-graphical-solutions-9"]],
    ["what is the backward phase of row reduction", ["rem-forward-backward"]],
    ["when are two systems equivalent", ["def-equivalent-systems"]],
    ["what is a basic variable", ["def-pivot"]],
];

const SIMILAR = [
    ["Solve the system x1 - 2x2 = -1, -x1 + 3x2 = 3", ["eg-two-lines", "eg-unique-solution"]],
    ["Determine if the system is consistent: x2 + 4x3 = -5, x1 + 3x2 + 5x3 = -2, 3x1 + 7x2 + 7x3 = 6", ["eg-no-solution-rr", "eg-inconsistent", "eg-unique-solution", "eg-infinitely-many-rr"]],
    ["Find the general solution of the system whose augmented matrix is [1 -3 -5 0; 0 1 1 3]", ["eg-infinitely-many-rr", "eg-identifying-pivots", "eg-parametric-solution"]],
    ["Choose h and k such that the system has (a) no solution, (b) a unique solution, (c) many solutions: x1 + h x2 = 2, 4x1 + 8x2 = k", ["eg-family-of-lines", "eg-parameters-abc", "eg-echelon-parameters"]],
    ["Determine the value(s) of h such that the matrix is the augmented matrix of a consistent linear system: [1 h 4; 3 6 8]", ["eg-family-of-lines", "eg-parameters-abc", "eg-echelon-parameters"]],
    ["Find the interpolating polynomial p(t) = a0 + a1 t + a2 t^2 for the data (1, 12), (2, 15), (3, 16)", ["eg-interpolation-quadratic", "eg-interpolation-cubic"]],
    ["Row reduce the matrix to reduced echelon form. Circle the pivot positions and list the pivot columns.", ["eg-identifying-pivots", "eg-echelon-parameters"]],
    ["Is (3, 4, -2) a solution of the system 5x1 - x2 + 2x3 = 7, -2x1 + 6x2 + 9x3 = 0, -7x1 + 5x2 - 3x3 = -7?", ["eg-checking-solutions"]],
    ["Find an equation involving g, h, and k that makes this augmented matrix correspond to a consistent system: [1 -4 7 g; 0 3 -5 h; -2 5 -9 k]", ["eg-parameters-abc"]],
    ["Do the three lines x1 - 4x2 = 1, 2x1 - x2 = -3, and -x1 - 3x2 = 4 have a common point of intersection?", ["eg-two-lines", "eg-inconsistent", "eg-no-solution-rr", "eg-family-of-lines"]],
    ["Which of these equations are linear? x1 + 5x2 = sqrt(2) x3, x1 x2 + x3 = 4, 3 sin x1 + x2 = 0", ["eg-linear-nonlinear"]],
    ["Write the augmented matrix and the coefficient matrix of the system 3x1 - 2x2 = 7, x1 + 4x3 = -1", ["eg-augmented-matrix", "eg-standard-form"]],
    ["Are these two systems equivalent? Explain.", ["eg-equivalent-systems", "eg-shared-versus-equivalent"]],
    ["The temperature at each interior point of a metal plate is the average of its four neighbors. Find T1, T2, T3, T4.", ["eg-heat-plate"]],
    ["Determine whether the matrices A and B are row equivalent", ["eg-row-equivalence-test"]],
    ["Use elementary row operations to transform the augmented matrix and solve the system", ["eg-row-operations", "eg-elementary-operations", "eg-unique-solution"]],
    ["Describe the solution set of x1 + 2x2 - x3 = 4 in parametric form", ["eg-parametric-solution", "eg-infinitely-many-rr"]],
    ["Fill in the missing entries so that the 3 by 3 square is magic", ["eg-magic-square-three"]],
    ["Weights hang from a mobile at different distances. Find the weights so that it balances.", ["eg-lever-mobile"]],
    ["Three planes in R^3 with no point in common: what can they look like?", ["eg-inconsistent-configurations"]],
];

const OFF_TOPIC = [
    ["ask", "How do I compute the determinant of a 3x3 matrix?"],
    ["ask", "what is an eigenvector"],
    ["ask", "how do I find the inverse of a matrix"],
    ["ask", "what is the dot product"],
    ["ask", "What is the derivative of sin x?"],
    ["ask", "Who wrote Hamlet?"],
    ["similar", "Find the eigenvalues of A = [2 1; 1 2]"],
    ["similar", "Determine if the vectors (1,2,3), (4,5,6), (7,8,9) are linearly independent"],
    ["similar", "Find the inverse of the matrix [1 2; 3 4]"],
    ["similar", "Compute the integral of x^2 from 0 to 1"],
    ["similar", "Write me a poem about the ocean"],
];

const folder = process.argv[2];
if (!folder) {
    console.error("usage: node check.js COMPANION_FOLDER [MODEL_ROOT]");
    process.exit(2);
}
const modelRoot = process.argv[3] || join(folder, "model");
const data = JSON.parse(readFileSync(join(folder, "index.json"), "utf8"));
const index = { units: data.units, vectors: data.units.map((u) => fromBase64(u.v)) };
const keywords = new Keywords(data.units);

env.allowRemoteModels = false;
env.localModelPath = modelRoot.endsWith("/") ? modelRoot : modelRoot + "/";
const extractor = await pipeline("feature-extraction", MODEL, { dtype: data.dtype || "q8" });
async function embed(job, q) {
    const out = await extractor(queryText(job, q), { pooling: "cls", normalize: true });
    return Float32Array.from(out.tolist()[0]);
}

const weights = (process.env.WEIGHTS || "").split(",").filter(Boolean).map(Number);
let failed = false;

async function run(job, cases, weight) {
    if (weight !== undefined) KEYWORD_WEIGHT[job] = weight;
    let top1 = 0, top3 = 0;
    const rows = [];
    for (const [q, expected] of cases) {
        const qvec = await embed(job, q);
        const { results, weak } = search(index, keywords, job, q, qvec, 5);
        const rank = results.findIndex((r) => expected.includes(r.unit.id)) + 1;
        if (rank === 1) top1++;
        if (rank >= 1 && rank <= 3) top3++;
        const best = results[0];
        rows.push(`${rank ? String(rank) : "-"}  ${weak ? "weak " : "     "}${best.meaning.toFixed(3)}  ${(best.unit.label + " " + best.unit.title).slice(0, 46).padEnd(46)}  ${q.slice(0, 70)}`);
    }
    return { top1, top3, n: cases.length, rows };
}

const sweep = weights.length ? weights : [undefined];
for (const w of sweep) {
    for (const [job, cases] of [["ask", ASK], ["similar", SIMILAR]]) {
        const r = await run(job, cases, w);
        console.log(`\n== ${job}  (keyword weight ${KEYWORD_WEIGHT[job]})  top 1: ${r.top1}/${r.n}  top 3: ${r.top3}/${r.n}`);
        if (!weights.length || process.env.VERBOSE) for (const row of r.rows) console.log(row);
        if (r.top3 < 0.8 * r.n) failed = true;
    }
}

console.log("\n== off-topic (should be weak)");
for (const [job, q] of OFF_TOPIC) {
    const qvec = await embed(job, q);
    const { results, weak } = search(index, keywords, job, q, qvec, 3);
    console.log(`${weak ? "weak " : "NOT WEAK"}  ${results[0].meaning.toFixed(3)}  ${job.padEnd(7)}  ${q}`);
    if (!weak) failed = true;
}
process.exit(failed ? 1 : 0);
