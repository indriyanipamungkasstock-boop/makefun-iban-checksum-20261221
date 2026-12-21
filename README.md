[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/indriyanipamungkasstock-boop/makefun-iban-checksum-20261221/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/indriyanipamungkasstock-boop/makefun-iban-checksum-20261221/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Entry for [make.fun's bounty](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

# Fastest Bulk IBAN Checksum Validator in Node

Entry for make.fun's "Fastest Bulk IBAN Checksum Validator in Node" bounty
($2, free entry). Validates one IBAN per input line, exactly as the brief
says: spaces removed, upper-cased, country code from the first two letters
(XX when they are not both A-Z), valid when 15–34 characters, matching
`/^[A-Z]{2}\d{2}[A-Z0-9]+$/`, and 1 mod 97 after moving the first four
characters to the end.

## How it works

`main.ts` (Node 22, standard library only) reads the single `.in` file from
`$MAKEFUN_INPUT_DIR` (or `/input`) and writes one `CC VALID` / `CC INVALID`
line per input line to `$MAKEFUN_OUTPUT_DIR` (or `/output`).

Speed comes from a single pass over the raw bytes: no cleaned string is
ever built, the checksum is a running mod-97 reduced past ten million, and
no BigInt is used. On this machine the 95,000-line practice case finishes
in about 0.3 s including Node's start, against a 1.9 s cap.

## Local test

```sh
node cli/makefun.mjs grade-local --kit <kit-dir> --bot . --driver process
```

Scores 100 of 100 points on the three public examples.
