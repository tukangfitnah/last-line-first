const fs = require("node:fs");

// Intent: the last line written down is the first line read back,
// and not one byte inside any line moves relative to its neighbours.

// Reverse the lines of the grader's input file, byte for byte.
//
// Only the LF byte (10) ends a line. Everything else -- a CR before
// an LF or standing alone, a byte-order mark at the very start, NUL
// and other control bytes, the UTF-8 bytes of U+0085 / U+2028 /
// U+2029, spaces and tabs at either end of a line -- is ordinary
// line content and must come back exactly where it was, inside its
// own line. Working on the raw Buffer, never decoding the text,
// keeps all of that true by construction: no UTF-8 sequence can
// contain the byte 10, so LF bytes are exactly the line endings.
//
// A trailing LF ends the last line; it does not start a further
// empty one. A last line with no LF after it is still a line, and
// in the answer it gains the LF every line ends with. An empty
// file holds no line at all and answers with an empty file.
const inputName = fs.readdirSync("/input").find((entry) => entry.endsWith(".in"));
const data = fs.readFileSync("/input/" + inputName);

let answer;
if (data.length === 0) {
  answer = data;
} else {
  const endsWithNewline = data[data.length - 1] === 10;
  // The answer holds the same bytes as the input, plus one LF when
  // the input's last line had none: every line keeps its bytes and
  // each is followed by exactly one LF.
  answer = Buffer.allocUnsafe(data.length + (endsWithNewline ? 0 : 1));

  // Walk the lines from last to first, copying each into the answer
  // in that order. `lineEnd` is the index just past the current
  // line's content; the LF before it (if any) marks where the line
  // starts. Searching backwards with lastIndexOf keeps this one
  // linear pass with no per-line allocation, however many lines
  // there are.
  let writeAt = 0;
  let lineEnd = endsWithNewline ? data.length - 1 : data.length;
  for (;;) {
    const newlineBefore = lineEnd === 0 ? -1 : data.lastIndexOf(10, lineEnd - 1);
    const lineStart = newlineBefore + 1;
    data.copy(answer, writeAt, lineStart, lineEnd);
    writeAt += lineEnd - lineStart;
    answer[writeAt++] = 10;
    if (newlineBefore === -1) break;
    lineEnd = newlineBefore;
  }
}

fs.mkdirSync("/output", { recursive: true });
fs.writeFileSync("/output/" + inputName.slice(0, -2) + "out", answer);
