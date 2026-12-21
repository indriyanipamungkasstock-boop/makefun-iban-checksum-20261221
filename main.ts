// Fastest Bulk IBAN Checksum Validator in Node.
//
// One pass over the input bytes: spaces are skipped and a-z is upper-cased
// as the bytes come in, so no cleaned string is ever built. The first two
// cleaned bytes give the country code (or XX when they are not both A-Z);
// the check digits and the rest are validated against the brief's pattern
// as they arrive; the checksum is a running mod-97 over the rearranged
// digits, reduced whenever it passes ten million, so no BigInt is needed
// and the whole run stays far inside the 1.9-second cap.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SPACE = 0x20;
const LF = 0x0a;

// One IBAN line, validated exactly as the brief says:
//   - remove every space, upper-case the rest
//   - if the first two characters are not both A-Z, the answer is XX INVALID
//   - otherwise the country code is those two letters, and the line is valid
//     when it is 15 to 34 characters long, matches /^[A-Z]{2}\d{2}[A-Z0-9]+$/
//     and, with its first 4 characters moved to the end and each letter
//     replaced by its number (A=10 .. Z=35), the number is 1 mod 97.
// No list of countries or country lengths is checked.
function solveLine(data: Buffer, start: number, end: number): string {
  const first4 = new Uint8Array(4);
  let len = 0;
  let c0 = 0;
  let c1 = 0;
  let acc = 0;

  const feedDigit = (d: number): void => {
    acc = acc * 10 + d;
    if (acc >= 10000000) acc %= 97;
  };
  const feedChar = (b: number): void => {
    if (b >= 0x30 && b <= 0x39) {
      feedDigit(b - 0x30);
    } else {
      const v = b - 55; // 'A' (65) stands for 10
      feedDigit((v / 10) | 0);
      feedDigit(v % 10);
    }
  };

  for (let i = start; i < end; i++) {
    const raw = data[i];
    if (raw === SPACE) continue;
    const b = raw >= 0x61 && raw <= 0x7a ? raw - 32 : raw;
    if (len === 0) {
      c0 = b;
    } else if (len === 1) {
      c1 = b;
      if (!(c0 >= 0x41 && c0 <= 0x5a && c1 >= 0x41 && c1 <= 0x5a)) {
        return 'XX INVALID';
      }
    } else if (len === 2 || len === 3) {
      if (b < 0x30 || b > 0x39) {
        return String.fromCharCode(c0, c1) + ' INVALID';
      }
      first4[len] = b;
    } else {
      if (len >= 34) {
        // This would be the 35th character: too long to ever be valid.
        return String.fromCharCode(c0, c1) + ' INVALID';
      }
      if (
        (b >= 0x30 && b <= 0x39) ||
        (b >= 0x41 && b <= 0x5a)
      ) {
        feedChar(b);
      } else {
        return String.fromCharCode(c0, c1) + ' INVALID';
      }
    }
    if (len < 4) first4[len] = b;
    len++;
  }

  if (len < 2) return 'XX INVALID';
  if (len < 15) return String.fromCharCode(c0, c1) + ' INVALID';

  // The first four characters go last in the checksum.
  for (let k = 0; k < 4; k++) feedChar(first4[k]);
  return (
    String.fromCharCode(c0, c1) + (acc % 97 === 1 ? ' VALID' : ' INVALID')
  );
}

function main(): void {
  const inFiles = readdirSync(INPUT_DIR).filter((f) => f.endsWith('.in'));
  const inFile = inFiles[0];
  const data = readFileSync(join(INPUT_DIR, inFile));
  const outFile = inFile.replace(/\.in$/, '.out');

  const answers: string[] = [];
  let pos = 0;
  const n = data.length;
  while (pos < n) {
    let end = data.indexOf(LF, pos);
    if (end === -1) end = n;
    answers.push(solveLine(data, pos, end));
    pos = end + 1;
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(
    join(OUTPUT_DIR, outFile),
    answers.length === 0 ? '' : answers.join('\n') + '\n',
  );
}

main();
