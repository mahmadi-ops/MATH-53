// The order in which the choices of a multiple-choice question are shown:
// the concept questions of "Test my understanding", and the predictions and
// follow-up questions of the Predict-Explore-Explain activities.
//
// The choices are written in the content files in a fixed order, and the
// right answer was most often the second choice and never the fourth (the
// instructional content audit of December 12, 2026).  So the choices are
// shuffled each time a question is shown, and kept in that order while the
// student tries again.  Each shown choice keeps its index in the content,
// and everything else goes by that index: whether it is right, its
// feedback, the highlighting of the right answer, and what is recorded.
// The order changes nothing but the order.  Tested by engine-test.js.

// A random permutation of 0, 1, ..., n - 1 (Fisher-Yates), from a function
// returning numbers in [0, 1).
export function shuffledOrder(n, random = Math.random) {
    const order = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
        const j = Math.min(i, Math.floor(random() * (i + 1)));
        [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
}

// The choices of a question as they are shown, in the given order: each
// with its index in the content, its text, its feedback, and whether it is
// the right answer.  (q has choices, feedback and answer, an index.)
export function presentChoices(q, order = shuffledOrder(q.choices.length)) {
    const n = q.choices.length;
    if (order.length !== n || new Set(order).size !== n || order.some((i) => !Number.isInteger(i) || i < 0 || i >= n)) {
        throw new Error("presentChoices: the order is not a permutation of the choices");
    }
    return order.map((index) => ({ index, text: q.choices[index], feedback: q.feedback[index], right: index === q.answer }));
}
