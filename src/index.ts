#!/usr/bin/env node
import { Command } from "commander";
import { Info } from "./commands/info";

const program = new Command();

program
  .name("ndm")
  .description("NDM CLI Tool – understand how packages work.")
  .version("0.1.0");

// Commands register
Info(program);

program.parse(process.argv);
