// Balanced brackets checker: byte-level stack scan.
// Reads the only .in file in $MAKEFUN_INPUT_DIR (default /input) and
// writes the same-name .out to $MAKEFUN_OUTPUT_DIR (default /output).
// Lines split on LF only; empty lines kept. Only ()[]{} count; every
// other byte (quotes, backslash, BOM, NUL, emoji) is ignored.
// Output: one "true"/"false" + LF per input line. Nothing to stdout.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).find((n) => n.endsWith(".in")) as string;
const d = readFileSync(inDir + "/" + name);

// Output buffer: at most 500k lines x 6 bytes; grows if ever needed.
let out = Buffer.alloc(3000000);
let o = 0;
function emit(ok: boolean): void {
  if (o + 6 > out.length) {
    const bigger = Buffer.alloc(out.length * 2);
    out.copy(bigger);
    out = bigger;
  }
  const s = ok ? "true\n" : "false\n";
  for (let k = 0; k < s.length; k++) out[o++] = s.charCodeAt(k);
}

// Stack of expected closers; depth cap is 10800, brackets/line 40000.
let stack = new Uint8Array(40000);
let sp = 0;
let bad = false;
for (let i = 0; i < d.length; i++) {
  const c = d[i];
  if (c === 10) { // LF: end of line
    emit(!bad && sp === 0);
    sp = 0;
    bad = false;
  } else if (!bad && (c === 40 || c === 91 || c === 123)) {
    if (sp === stack.length) { // grow beyond the stated caps
      const bigger = new Uint8Array(stack.length * 2);
      bigger.set(stack);
      stack = bigger;
    }
    stack[sp++] = c === 40 ? 41 : c + 2; // ( -> )   [ -> ]   { -> }
  } else if (!bad && (c === 41 || c === 93 || c === 125)) {
    if (sp === 0 || stack[sp - 1] !== c) {
      bad = true;
      const j = d.indexOf(10, i);
      i = j < 0 ? d.length : j - 1;
    }
    else sp--;
  }
}
// Spec: file ends with LF. If it ever does not, judge the tail line too.
if (d.length > 0 && d[d.length - 1] !== 10) emit(!bad && sp === 0);

mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + "/" + name.slice(0, -3) + ".out", out.subarray(0, o));
