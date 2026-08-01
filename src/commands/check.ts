import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";

import { askForPackageName } from "../utils/askForPackageName";

import { checkLastUpdate } from "../utils/checks/checkLastUpdate";
import { checkMaintainerChange } from "../utils/checks/checkMaintainerChange";
import { checkRepoAge } from "../utils/checks/checkRepoAge";
import { checkSnykVulns } from "../utils/checks/checkSnykVulns";
import { calculateRiskScore } from "../utils/checks/calculateRiskScore";

import { checkPopularity } from "../utils/checks/checkPopularity";
import { calcHealthScore } from "../utils/checks/calcHealthScore";
import { renderBar } from "../utils/checks/renderBar";

export const checkCommand = new Command()
  .name("check")
  .description("The package is checked for any suspicious data.")
  .argument("[package]", "The package to check")
  .action(async (pkg) => {
    // Ask for package if missing
    if (!pkg) {
      console.log(
        chalk.yellow(
          "You can also run this command directly as: ndm check <package>\n",
        ),
      );
      
      pkg = await askForPackageName("Which package should be checked?");
    }
    pkg = pkg.trim();

    const spinner = ora(`Checking ${pkg}...`).start();
    const res = await fetch(`https://registry.npmjs.org/${pkg}`);

    if (!res.ok) {
      spinner.fail("Package not found");
      return;
    }

    const data = await res.json();
    spinner.succeed("Package found");

    // --- RUN CHECKS ---
    const repoAge = checkRepoAge(data.time?.created);
    const lastUpdate = checkLastUpdate(data.time?.modified);
    const maintainerChangeRaw = checkMaintainerChange(data);

    // Fallback, falls null
    const maintainerChange = maintainerChangeRaw ?? {
      level: "ok",
      message: chalk.green(
        "Maintainer data unavailable or insufficient versions",
      ),
    };

    const security = await checkSnykVulns(pkg);
    const popularity = await checkPopularity(pkg);

    // Maintenance = combination of repoAge + lastUpdate
    const maintenance = {
      level:
        repoAge?.level === "warning" || lastUpdate?.level === "warning"
          ? "warning"
          : "ok",
      message: `${repoAge?.message}\n  ${lastUpdate?.message}`,
    };

    // Community = maintainer stability
    const community = {
      level: maintainerChange.level,
      message: maintainerChange.message,
    };

    // --- SCORES ---
    const riskScore = calculateRiskScore([
      repoAge,
      lastUpdate,
      maintainerChange,
      security,
    ]);

    const healthScore = calcHealthScore({
      security,
      popularity,
      maintenance,
      community,
    });

    // --- OUTPUT ---
    console.log("\n" + chalk.bold("=== SECURITY REPORT ===") + "\n");

    console.log(repoAge?.message);
    console.log(lastUpdate?.message);
    console.log(maintainerChange?.message);
    console.log(security?.message);

    if (security.vulns.length > 0) {
      console.log(chalk.red("Known vulnerabilities:"));
      security.vulns.forEach((v: string) => console.log(" - " + v));
    }

    console.log(`\nRisk Score: ${riskScore}/100\n`);
    console.log(chalk.bold(`Overall ${chalk.redBright("Risk")} Score:`));
    console.log("  " + renderBar(riskScore) + "\n");

    console.log("\n" + chalk.bold("=== PACKAGE HEALTH REPORT ===") + "\n");

    console.log(chalk.bold("Security:"));
    console.log("  " + security.message + "\n");

    console.log(chalk.bold("Popularity:"));
    console.log("  " + popularity.message + "\n");

    console.log(chalk.bold("Maintenance:"));
    console.log("  " + maintenance.message + "\n");

    console.log(chalk.bold("Community:"));
    console.log("  " + community.message + "\n");

    console.log(chalk.bold(`Overall ${chalk.rgb(183, 85, 253)("Health")} Score:`));
    console.log("  " + renderBar(healthScore) + "\n");
  });
