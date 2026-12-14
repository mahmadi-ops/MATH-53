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
// should be shown; more than one is often acceptable.  Questions about
// chapters that are not searched yet count as off-topic; move them to ASK
// and SIMILAR (with their expected units) as chapters are added.  Chapters
// 1 to 10 (the whole book) are searched
// (December 2026).  Exit status 1 if fewer than 80% of the queries find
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
    // Chapter 2
    ["What is a linear combination?", ["def-linear-combination"]],
    ["what is the span of a set of vectors", ["def-span"]],
    ["What does it mean for vectors to be linearly independent?", ["def-linear-independence", "thm-independence-trivial-solution"]],
    ["how do I check if a set of vectors is linearly independent", ["thm-independence-trivial-solution", "thm-independence-trivial-solution-3", "subsec-independence-as-combination-2", "def-linear-independence"]],
    ["if there are more vectors than entries, are they dependent?", ["thm-too-many-vectors", "rem-too-many-vectors"]],
    ["What is a homogeneous system?", ["def-homogeneous"]],
    ["what is the trivial solution", ["rem-trivial-solution", "def-homogeneous"]],
    ["How are the solutions of Ax = b related to the solutions of Ax = 0?", ["thm-particular-plus-homogeneous"]],
    ["How do you multiply a matrix by a vector?", ["def-matrix-vector-product"]],
    ["what is the vector form of a system of equations", ["def-vector-form", "rem-three-forms"]],
    ["what are the basic solutions of a homogeneous system", ["def-basic-solutions"]],
    ["what does the span of two vectors in R3 look like", ["subsec-seeing-a-span-2", "rem-span-normal", "def-span"]],
    ["what is the geometric meaning of adding two vectors", ["subsec-geometry-of-addition-2"]],
    ["Is vector addition commutative?", ["thm-vector-addition-properties"]],
    ["Does a homogeneous system always have a solution?", ["sec-homogeneous-systems-2-1", "rem-trivial-solution", "def-homogeneous"]],
    // Chapter 3
    ["what is a linear transformation", ["def-linear-transformation"]],
    ["what does it mean for a transformation to be one-to-one", ["def-injective", "thm-injective-iff-trivial"]],
    ["what does onto mean", ["def-surjective"]],
    ["how do I find the standard matrix of a linear transformation", ["thm-linear-is-matrix-transformation", "eg-matrix-of-linear-transformation"]],
    ["why is every matrix transformation linear", ["thm-matrix-transformations-linear", "thm-matrix-transformations-linear-3"]],
    ["Does a linear transformation send zero to zero?", ["thm-linear-transformation-properties", "eg-incomplete-linearity-test"]],
    ["can a 2 by 3 matrix give a one-to-one transformation", ["rem-wide-never-injective"]],
    ["why can't a tall matrix be onto", ["rem-tall-never-surjective"]],
    ["for a square matrix is one-to-one the same as onto", ["rem-square-injective-iff-surjective"]],
    ["what is the matrix of a rotation by an angle theta", ["def-rotation", "rem-rotation-is-linear"]],
    ["how do you test if T is injective using the homogeneous equation", ["thm-injective-iff-trivial"]],
    ["what is a shear", ["eg-vertical-shear", "eg-horizontal-shear", "fig-shear-interactive"]],
    ["what is the codomain and range of a transformation", ["def-transformation", "rem-what-is-a-function"]],
    // Chapters 4 to 10
    ["how do I find the inverse of a matrix", ["alg-matrix-inversion", "thm-two-by-two-inverse", "thm-matrix-inverses-equivalences"]],
    // From the student walkthrough of December 13, 2026: "3x3" is the 3 × 3 of the notes.
    ["How do you compute the inverse of a 3x3 matrix", ["alg-matrix-inversion", "eg-inversion-algorithm-3x3", "thm-matrix-inverses-equivalences"]],
    ["is matrix multiplication commutative", ["def-commute", "mc4-commute", "rem-images-noncommutative", "thm-matrix-product-properties"]],
    ["what is a symmetric matrix", ["def-symmetric"]],
    ["what is the transpose of a product of two matrices", ["thm-transpose-properties", "rem-transpose-reverses-order"]],
    ["what does the invertible matrix theorem say", ["thm-invertible-matrix-theorem", "thm-imt-continued"]],
    ["what is an elementary matrix", ["def-elementary-matrix", "obs-left-multiplication"]],
    ["what is a subspace", ["def-subspace", "def-general-subspace"]],
    ["what is a basis", ["def-basis"]],
    ["what is the rank of a matrix", ["def-column-space", "obs-rank-is-pivots"]],
    ["what is the null space of a matrix", ["def-null-space"]],
    ["what does the rank nullity theorem say", ["thm-rank-nullity"]],
    ["what is the difference between the kernel and the null space", ["obs-kernel-is-null-space", "def-kernel"]],
    ["How do I compute the determinant of a 3x3 matrix?", ["def-cofactor-expansion", "rem-choose-row-with-zeros", "def-minor-cofactor"]],
    ["what happens to the determinant when I swap two rows", ["thm-row-ops-determinant"]],
    ["what is the determinant of a product", ["thm-det-product"]],
    ["what does the determinant mean geometrically", ["thm-volume-det", "lem-image-parallelepiped", "mc6-negative-volume"]],
    ["what is a vector space", ["def-vector-space"]],
    ["what is an isomorphism", ["def-isomorphism", "rem-isomorphic-same"]],
    ["what is a change of basis matrix", ["def-change-of-basis", "thm-change-of-basis-formula"]],
    ["what are the coordinates of a vector relative to a basis", ["def-coordinate-vector", "thm-coordinates-unique"]],
    ["what is an eigenvector", ["def-eigenvalue"]],
    ["what is the characteristic polynomial", ["def-characteristic-polynomial"]],
    ["when is a matrix diagonalizable", ["thm-diagonalizable-iff", "thm-characterizing-diagonalizable", "rem-distinct-eigenvalues-diagonalizable"]],
    ["what are similar matrices", ["def-similar", "thm-similar-same-eigenvalues"]],
    ["what is a Markov chain", ["def-markov-chain"]],
    ["what is a steady state vector", ["rem-steady-state-questions", "thm-finding-steady-state", "thm-unique-steady-state"]],
    ["what is a regular matrix", ["def-regular-matrix"]],
    ["what is the dot product", ["def-dot-product-rn", "def-dot-product"]],
    ["what is an orthogonal complement", ["def-orthogonal-complement"]],
    ["what is the Gram-Schmidt process", ["alg-gram-schmidt", "thm-gram-schmidt"]],
    ["what are the normal equations", ["def-normal-equations"]],
    ["what is an orthogonal matrix", ["def-orthogonal-matrix", "rem-orthogonal-matrix-name"]],
    ["what is the Cauchy-Schwarz inequality", ["thm-cauchy-schwarz"]],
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
    // Chapter 2
    ["Compute u + v and u - 2v for u = (-1, 2) and v = (-3, -1)", ["eg-vector-scalar"]],
    ["Write a system of equations equivalent to the vector equation x1 [6, -1, 5] + x2 [-3, 4, 0] = [1, -7, -5]", ["eg-vector-form", "eg-matrix-form"]],
    ["Write the system 3x1 + x2 - 5x3 = 9, x2 + 4x3 = 0 as a vector equation and as a matrix equation", ["eg-vector-form", "eg-matrix-form"]],
    ["Determine if b = [2, -1, 6] is a linear combination of a1 = [1, -2, 0], a2 = [0, 1, 2], a3 = [5, -6, 8]", ["eg-express-as-combination", "eg-same-span-more-ways"]],
    ["For what value of h is y = [4, 1, h] in the plane spanned by v1 = [1, 4, -2] and v2 = [-2, -3, 7]?", ["eg-span-parameter", "eg-same-span-more-ways"]],
    ["Describe geometrically the span of the vectors [1, 0, 0] and [0, 1, 0]", ["eg-span-plane"]],
    ["Determine if the system has a nontrivial solution: x1 - 3x2 + 7x3 = 0, -2x1 + x2 - 4x3 = 0, x1 + 2x2 + 9x3 = 0", ["eg-homogeneous-basic", "eg-homogeneous-parameter"]],
    ["Write the solution set of the homogeneous system in parametric vector form", ["eg-basic-solutions", "eg-homogeneous-basic"]],
    ["Describe the solution set of Ax = b in parametric vector form and compare it with the solution set of Ax = 0", ["eg-structure-comparison"]],
    ["Determine if the vectors (1,2,3), (4,5,6), (7,8,9) are linearly independent", ["eg-independence-by-definition", "eg-one-check-enough"]],
    ["Find the values of h for which the vectors [1, -1, 4], [3, -5, 7], [-1, 5, h] are linearly dependent", ["eg-span-parameter", "eg-homogeneous-parameter", "eg-independence-by-definition"]],
    ["Show that if u, v, w are linearly independent, then u + v, v + w, u + w are linearly independent", ["eg-independence-sums"]],
    ["For which right-hand sides b1, b2, b3 is the system consistent?", ["eg-compatible-right-hand-sides", "eg-parameters-abc"]],
    ["Given u + v = p and u - v = q, find the vectors u and v", ["eg-recovering-two-vectors"]],
    ["Does adding a third vector change the span of two vectors?", ["eg-span-adding-vector", "eg-span-parameter"]],
    // Chapter 3
    ["Find the standard matrix of T(x, y) = (x + 2y, 3x - y, y)", ["eg-matrix-of-linear-transformation", "eg-matrix-transformation"]],
    ["Is T(x, y) = (x + 1, y) a linear transformation?", ["eg-linear-or-not", "eg-not-a-matrix-transformation", "eg-incomplete-linearity-test"]],
    ["Determine whether T(x) = Ax is one-to-one where A = [1 2; 2 4]", ["eg-which-are-injections", "eg-not-injective-geometric", "eg-neither-injective-nor-surjective"]],
    ["Is the transformation with matrix [1 0 2; 0 1 3] onto R2?", ["eg-which-are-surjections", "eg-surjection-simple", "eg-surjective-geometric"]],
    ["Find the matrix that rotates vectors in the plane by 90 degrees counterclockwise", ["eg-rotation-quarter-turn"]],
    ["Find the matrix of the reflection across the line y = x", ["eg-reflection-x-axis", "eg-reflection-y-mx"]],
    ["T(e1) = (1, 2) and T(e2) = (3, 4). Find T(5, -1).", ["eg-transformation-from-values", "eg-matrix-of-linear-transformation"]],
    ["Is b = (1, 2, 3) in the range of T(x) = Ax? Find an x with T(x) = b.", ["eg-attainable-outputs", "eg-recovering-the-input"]],
    ["Compute T(u) for the matrix transformation T(x) = Ax with A = [1 2 0; 0 1 -1]", ["eg-transformation-by-multiplication", "eg-matrix-transformation"]],
    ["Find the matrix of the projection onto the x-axis", ["eg-projection-x-axis", "eg-projection-from-directions"]],
    ["What is the matrix of a horizontal shear by a factor of 2?", ["eg-horizontal-shear", "eg-vertical-shear"]],
    ["Find the matrix of the reflection in the line y = 2x", ["eg-reflection-y-mx", "eg-mirror-from-pair"]],
    // Chapters 4 to 10
    ["Find the inverse of the matrix [1 2; 3 4]", ["eg-inversion-algorithm-2x2", "eg-ab-equals-i", "eg-no-inverse"]],
    ["Compute AB where A = [1 2 0; -1 3 1] and B = [2 1; 0 1; 1 -1]", ["eg-product-by-columns", "eg-ab-exists-ba-does-not", "eg-single-entry"]],
    ["Find the transpose of [1 2 3; 4 5 6]", ["eg-transpose"]],
    ["Write A = [1 2; 3 7] as a product of elementary matrices", ["eg-product-of-elementary"]],
    ["Find a basis for the column space and the null space of A = [1 2 3; 2 4 6]", ["eg-rank-column-space", "eg-null-space", "eg-null-space-and-kernel"]],
    ["Is the set of vectors (x, y, z) with x + y + z = 1 a subspace of R3?", ["eg-not-subspace-affine", "eg-subspace-or-not"]],
    ["Find the dimension of the plane x - 2y + z = 0 in R3", ["eg-dimension", "eg-subspaces-of-r3"]],
    ["Compute the determinant of [1 2 3; 0 1 4; 5 6 0]", ["eg-cofactor-expansion", "eg-det-by-row-reduction", "eg-minor-cofactor"]],
    ["A is 3 by 3 with det A = 3. Find det(2A^-1)", ["eg-det-scalar-multiple", "eg-det-big-expression"]],
    ["Find the coordinates of x = (5, 1) relative to the basis (1, 1), (1, -1)", ["eg-change-of-basis-three-ways", "eg-coordinates-two-bases"]],
    ["Find the matrix of the derivative on polynomials of degree at most 2 in the basis 1, x, x^2", ["eg-derivative-linear", "eg-four-matrices-p2"]],
    ["Find the eigenvalues of A = [2 1; 1 2]", ["eg-characteristic-polynomial", "eg-finding-eigenvectors"]],
    ["Diagonalize A = [4 1; 2 3]", ["eg-power-motivation", "eg-finding-eigenvectors", "eg-characteristic-polynomial"]],
    ["Is (1, 2) an eigenvector of [3 1; 2 2]?", ["eg-eigenvector-check"]],
    ["Find the steady state of the Markov chain with transition matrix [0.8 0.3; 0.2 0.7]", ["eg-steady-state-alice", "eg-truck-rental"]],
    ["Show that the matrix [0 1; 1 0] is not regular", ["eg-not-regular", "eg-regular"]],
    ["Find the projection of b = (1, 2, 3) onto the line spanned by (1, 1, 1)", ["eg-projecting-onto-line-r3", "eg-projecting-onto-plane"]],
    ["Apply Gram-Schmidt to the vectors (1, 1, 0) and (1, 0, 1)", ["eg-gram-schmidt-r3", "eg-gram-schmidt-3d-picture", "eg-gram-schmidt-r4"]],
    ["Find the least squares line through the points (0, 1), (1, 3), (2, 4)", ["eg-least-squares-line-four-points"]],
    ["Find the angle between (1, 0, 1) and (0, 1, 1)", ["eg-angle-r4", "eg-computing-r4"]],
    ["Find a basis for the orthogonal complement of the span of (1, 2, 1) in R3", ["eg-complement-plane-r3", "eg-lines-planes-r3", "eg-complement-r4"]],
];

const OFF_TOPIC = [
    // A known miss with the whole book searched (December 12, 2026): its best
    // match scores 0.66, above the "weak" line of 0.58, because Chapter 7
    // treats differentiation as a linear transformation; the lowest-scoring
    // real question scores 0.67, too close to move the line safely.
    ["ask", "What is the derivative of sin x?"],
    ["ask", "Who wrote Hamlet?"],
    ["ask", "What is the capital of France?"],
    ["ask", "How do I bake bread?"],
    ["similar", "Compute the integral of x^2 from 0 to 1"],
    ["similar", "Write me a poem about the ocean"],
    ["similar", "Prove that there are infinitely many prime numbers"],
];

const folder = process.argv[2];
if (!folder) {
    console.error("usage: node check.js COMPANION_FOLDER [MODEL_ROOT]");
    process.exit(2);
}
const modelRoot = process.argv[3] || join(folder, "model");
const data = JSON.parse(readFileSync(join(folder, "index.json"), "utf8"));
const index = { units: data.units, vectors: data.units.map((u) => fromBase64(u.v)), later: data.later };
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
    const { results, weak, later } = search(index, keywords, job, q, qvec, 3);
    const where = later.length ? `  [${later[0].term}: chapter ${later[0].chapters.join(", ")}]` : "";
    console.log(`${weak ? "weak " : "NOT WEAK"}  ${results[0].meaning.toFixed(3)}  ${job.padEnd(7)}  ${q}${where}`);
    if (!weak) failed = true;
}
process.exit(failed ? 1 : 0);
