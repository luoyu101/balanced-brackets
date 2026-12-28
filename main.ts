// Checks each input line for matching bracket pairs.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inputDir).find((file) => file.endsWith(".in")) as string;
const data = readFileSync(`${inputDir}/${name}`);
const output: string[] = [];
const expected: number[] = [];
let invalid = false;

for (const byte of data) {
  if (byte === 10) {
    output.push(!invalid && expected.length === 0 ? "true\n" : "false\n");
    expected.length = 0;
    invalid = false;
  } else if (!invalid && (byte === 40 || byte === 91 || byte === 123)) {
    expected.push(byte === 40 ? 41 : byte + 2);
  } else if (!invalid && (byte === 41 || byte === 93 || byte === 125)) {
    if (expected.pop() !== byte) invalid = true;
  }
}

if (data.length && data[data.length - 1] !== 10)
  output.push(!invalid && expected.length === 0 ? "true\n" : "false\n");

mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/${name.slice(0, -3)}.out`, output.join(""));
