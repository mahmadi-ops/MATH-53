// PreFigure currently fixes its SVG math font to New Computer Modern.
// Scope this supported Node preload to that converter and use the same
// official MathJax Pagella font package as the book's browser output.
//
// Since version 4.1 of that package, the arrow of \vec is measured in a way
// that leaves a gap in front of the letter under it. Give the arrow the
// measure it had before, as assets/custom.js does for the web pages: it stays
// where it is over the letter, and the gap closes.
const {createRequire} = require('node:module');
const {resolve, basename} = require('node:path');
if (process.argv[1] && basename(process.argv[1]) === 'mj-sre-page.js') {
  const load = createRequire(resolve(process.argv[1]));
  const fonts = load('@mathjax/mathjax-newcm-font/js/svg.js');
  const Pagella = load('@mathjax/mathjax-pagella-font/js/svg.js').MathJaxPagellaFont;
  fonts.MathJaxNewcmFont = class extends Pagella {
    constructor(...args) {
      super(...args);
      const arrow = this.getChar('normal', 0x20D7);
      const options = arrow && arrow[3];
      if (options && options.sk && options.dx && !arrow[2]) {
        options.dx -= options.sk;
        options.sk = 0;
      }
    }
  };
}
