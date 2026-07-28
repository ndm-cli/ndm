#!/usr/bin/env node
import { Command } from "commander";
import { infoCommand } from "./commands/info";
import { analyzeCommand } from "./commands/analyze";

const program = new Command();

program
  .name("ndm")
  .description("NDM CLI Tool – understand how packages work.")
  .version("0.1.0");

// Commands register
program.addCommand(infoCommand);
program.addCommand(analyzeCommand);

program.parse(process.argv);
