#!/usr/bin/env node
/**
 * ERC-1155 crafting assessment — Node CLI (no browser).
 * Run once: `node src/index.js` opens an interactive shell (same process for all commands).
 */
import "dotenv/config";
import Table from "cli-table3";
import dedent from "dedent";
import pc from "picocolors";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output, exit } from "node:process";
import {
  craft,
  getInventory,
  getOpsLog,
  getPair,
  reset,
  setPair,
  submit,
} from "./bench.js";
import { aggregateScore, scoringBuildInfo, totalAssessmentMax } from "./lib/submission.js";

function printBalances(title) {
  const inv = getInventory();
  const ids = Object.keys(inv)
    .map(Number)
    .sort((a, b) => a - b);
  console.log(`\n${pc.bold(title)}`);
  for (const id of ids) {
    console.log(`  id ${id}: ${inv[String(id)] ?? 0}`);
  }
}

function printStatusTable() {
  const inv = getInventory();
  const ids = Object.keys(inv)
    .map(Number)
    .sort((a, b) => a - b);
  const table = new Table({
    head: [pc.cyan("Token id"), pc.cyan("Balance")],
    colWidths: [12, 12],
  });
  for (const id of ids) {
    table.push([String(id), String(inv[String(id)] ?? 0)]);
  }
  console.log(`\n${pc.bold("Balances")}`);
  console.log(table.toString());
  const pair = getPair();
  console.log(`\n${pc.bold("Pair")}: ${pair.tokenA} + ${pair.tokenB}`);
  console.log(`${pc.bold("Operations logged")}: ${getOpsLog().length}`);
}

function printHelp() {
  const meta = scoringBuildInfo();
  console.log(
    dedent`
      ${pc.bold("ERC-1155 crafting bench")} (${meta.label} · ${meta.channel} · engine ${meta.engineVersion})
      Max score: ${totalAssessmentMax()}

      Interactive (default):  node src/index.js
        Then type commands at the bench> prompt. Type exit or quit to leave.

      Commands (same in REPL or after "run"):
        help              This message
        status            Balances + pair + op count
        pair <a> <b>      Set token pair
        craft             One craft with current pair
        reset             Starter inventory + clear op log
        submit            JSON score from validator (sets exit code on failure if batch)

      Non-interactive one process:
        node src/index.js run reset pair 1 2 craft submit

      Optional: place defaults in ${pc.dim(".env")} (loaded via dotenv).
    `
  );
}

/**
 * @returns {number} exit code (0 or 1)
 */
function runCommand(cmd, parts) {
  switch (cmd) {
    case "help":
    case "?":
      printHelp();
      return 0;

    case "status":
      printStatusTable();
      return 0;

    case "pair": {
      const a = Number(parts[0]);
      const b = Number(parts[1]);
      if (!Number.isFinite(a) || !Number.isFinite(b)) {
        console.error(pc.red("Usage: pair <tokenA> <tokenB>"));
        return 1;
      }
      setPair(a, b);
      console.log(`Pair set to ${a} + ${b}`);
      return 0;
    }

    case "craft": {
      const crafted = craft();
      if (!crafted) {
        console.error(pc.red("Craft failed: unknown recipe or insufficient balance."));
        return 1;
      }
      printBalances("Balances after craft()");
      console.log(`Ops logged: ${getOpsLog().length}`);
      return 0;
    }

    case "reset":
      reset();
      printBalances("Balances after reset()");
      console.log(`Ops logged: ${getOpsLog().length}`);
      return 0;

    case "submit": {
      const outcome = submit();
      const agg = aggregateScore([outcome]);
      console.log(JSON.stringify({ outcome, aggregate: agg }, null, 2));
      return outcome.passed ? 0 : 1;
    }

    default:
      console.error(pc.red(`Unknown command: ${cmd}`));
      printHelp();
      return 1;
  }
}

async function interactiveLoop() {
  printHelp();
  console.log(
    pc.dim("\nInteractive mode — type commands at the prompt (exit to quit).\n")
  );
  const rl = readline.createInterface({ input, output, terminal: true });
  let lastExit = 0;
  try {
    while (true) {
      const line = (await rl.question(pc.cyan("bench> "))).trim();
      if (!line) continue;
      const lower = line.toLowerCase();
      if (lower === "exit" || lower === "quit" || lower === "q") break;
      const [cmd, ...parts] = line.split(/\s+/);
      lastExit = runCommand(cmd, parts);
    }
  } finally {
    rl.close();
  }
  exit(lastExit);
}

function runBatch(argv) {
  /** @type {string[]} */
  const tokens = [...argv];
  let code = 0;
  while (tokens.length) {
    const cmd = tokens.shift();
    if (!cmd) break;
    const parts = [];
    if (cmd === "pair") {
      parts.push(tokens.shift(), tokens.shift());
    }
    code = runCommand(cmd, parts);
    if (code !== 0 && cmd === "submit") break;
  }
  exit(code);
}

function main() {
  const [, , a, ...rest] = process.argv;

  if (!a || a === "repl" || a === "i" || a === "interactive") {
    interactiveLoop().catch((err) => {
      console.error(err);
      exit(1);
    });
    return;
  }

  if (a === "run") {
    runBatch(rest);
    return;
  }

  const code = runCommand(a, rest);
  exit(code);
}

main();
