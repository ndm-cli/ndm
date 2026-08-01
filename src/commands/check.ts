import { Command } from "commander";
import chalk from "chalk";

export const checkCommand = new Command()
    .name("check")
    .description("The package is checked for any suspicious data.")
    .argument("[package]", "The package to check")
    .action(async (pkg) =>{
        if(pkg){
            console.log(
                chalk.greenBright(`This package: '${pkg}' will be checked`)
            );
        }
    })