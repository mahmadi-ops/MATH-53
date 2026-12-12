// Embed the search units: called by build.py, not by hand.
//
//   node scripts/companion/embed.js UNITS.json INDEX.json MODEL_ROOT DTYPE
//
// UNITS.json  what extract.py found, plus the macros, the chapters, and the
//             terms of every chapter (to name the chapter a question belongs
//             to when it is not searched)
// INDEX.json  the same units with a vector each, for the companion page
// MODEL_ROOT  a folder holding Xenova/bge-small-en-v1.5/ (config, tokenizer,
//             onnx/...), the very files the companion page will load, so the
//             book and the reader's question are embedded by the same model
// DTYPE       q8 (onnx/model_quantized.onnx) or fp32 (onnx/model.onnx)

import { readFileSync, writeFileSync } from "node:fs";
import { pipeline, env } from "@huggingface/transformers";
import { MODEL, unitText, packVector, toBase64, laterTerms } from "./site/core.js";

const [unitsPath, outPath, modelRoot, dtype = "q8"] = process.argv.slice(2);
if (!unitsPath || !outPath || !modelRoot) {
    console.error("usage: node embed.js UNITS.json INDEX.json MODEL_ROOT [q8|fp32]");
    process.exit(2);
}

env.allowRemoteModels = false;
env.localModelPath = modelRoot.endsWith("/") ? modelRoot : modelRoot + "/";

const data = JSON.parse(readFileSync(unitsPath, "utf8"));
const extractor = await pipeline("feature-extraction", MODEL, { dtype });

const texts = data.units.map(unitText);
const started = Date.now();
const vectors = [];
const BATCH = 16;
for (let i = 0; i < texts.length; i += BATCH) {
    const out = await extractor(texts.slice(i, i + BATCH), { pooling: "cls", normalize: true });
    for (const row of out.tolist()) vectors.push(row);
}

// Terms of the chapters that are not searched (data.terms: [term, chapter]).
data.later = laterTerms(data.units, data.terms || [], data.chapters || []);
delete data.terms;

data.units.forEach((u, i) => {
    u.v = toBase64(packVector(vectors[i]));
    delete u.extra;   // the solution's text was for the term counts only
});
data.model = MODEL;
data.dtype = dtype;
data.dimensions = vectors[0] ? vectors[0].length : 0;
writeFileSync(outPath, JSON.stringify(data));
console.log(`embedded ${texts.length} units in ${((Date.now() - started) / 1000).toFixed(1)} s (${dtype}); ${data.later.length} terms of other chapters`);
