import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import { confirm } from "@inquirer/prompts";

import { askForPackageName } from "../utils/askForPackageName";
import { analyzePackage } from "../utils/existsPackage";
import { askForPackageVersion } from "../utils/askForPackageVersion";
import { getNewestVersion } from "../utils/getNewestVersion";

import { checkLastUpdate } from "../utils/checks/checkLastUpdate";
import { checkMaintainerChange } from "../utils/checks/checkMaintainerChange";
import { checkRepoAge } from "../utils/checks/checkRepoAge";
import { checkSnykVulns } from "../utils/checks/checkSnykVulns";
import { calculateRiskScore } from "../utils/checks/calculateRiskScore";

import { checkVersionVulns } from "../utils/checks/checkVersionVulns";

import { checkPopularity } from "../utils/checks/checkPopularity";
import { calcHealthScore } from "../utils/checks/calcHealthScore";
import { renderBar } from "../utils/checks/renderBar";

import { checkTyposquatting } from "../utils/checks/checkTyposquatting";
import { checkInstallScripts } from "../utils/checks/checkInstallScripts";
import { checkDependencyRisk } from "../utils/checks/checkDependencyRisk";
import { checkPackageSize } from "../utils/checks/checkPackageSize";

import { checkOSV } from "../utils/checks/checkOSV";

export const checkCommand = new Command()
  .name("check")
  .description("The package is checked for any suspicious data.")
  .argument("[package]", "The package to check")
  .argument("[version]", "The version to check")
  .option("-n, --newest-version", "directly use the newest version of the package")
  .option(
    "-d, --direct-execution",
    "the CLI doesn't ask again if you want to run the analyze. You still need to enter a version or use the newest-version flag."
  )
  .action(async (pkg, version, options) => {
    if (!pkg) {
      console.log(
        chalk.yellow(
          `You can also run this command directly as: ${chalk.rgb(183, 85, 253)("ndm check <package> <version>")}\n`
        )
      );

      pkg = await askForPackageName("Which package should be checked?");
    }

    // check if package exist:
    try {
      const answ = await fetch(`https://registry.npmjs.org/${pkg}`);

      if (!answ.ok) {
        console.log(chalk.red(`Package '${pkg}' not found on npm.\n`));
        pkg = await askForPackageName("Which package should be checked?");
      }
    } catch {
      console.log(chalk.redBright("An error has occurred"));
    }
    pkg = pkg.trim();

    // VERSION INPUT
    let selectedVersion = version?.trim();

    if (options.newestVersion) {
      selectedVersion = await getNewestVersion(pkg);
    } else if (!selectedVersion) {
      selectedVersion = await askForPackageVersion(pkg);
    }

    const result = await analyzePackage(pkg, selectedVersion);

    const spinner = ora(`Preparing check for ${chalk.cyan(pkg)}...`).start();
    if (!result) {
      spinner.fail(chalk.red("Package not found."));
      process.exit(1);
    }

    spinner.succeed(chalk.green("Check request accepted"));

    if (!options.directExecution) {
      const carryOn = await confirm({
        message: "Should ndm proceed? Is this the right package?",
      });

      if (!carryOn) {
        console.log(
          chalk.redBright(
            `${chalk.cyanBright("ndm")} stopped checking package: '${chalk.yellowBright(pkg)}'`
          )
        );
        process.exit(1);
      }
    }

    const timeStart = Date.now();

    spinner.text = `Checking ${pkg}...`;
    spinner.start();

    const res = await fetch(`https://registry.npmjs.org/${pkg}`);

    if (!res.ok) {
      spinner.fail("Package not found");
      return;
    }

    const data = await res.json();

    const selectedMeta = data.versions?.[selectedVersion];

    if (!selectedMeta) {
      //because of this we don't need so many try and catches, because this blocks the most
      spinner.fail(chalk.red(`Version '${selectedVersion}' not found for ${pkg}.`));
      process.exit(1);
    }

    spinner.succeed("Package found");

    try {
      spinner.start("Getting 'RepoAge' ...");
      const repoAge = checkRepoAge(data.time?.created);

      if (repoAge?.er) {
        ErrorOccurred(repoAge, spinner);
      }

      spinner.text = "Getting 'LastUpdate' ...";
      const lastUpdate = checkLastUpdate(data.time?.[selectedVersion]);

      spinner.text = "Getting 'MaintainerChanges' ...";
      const maintainerChangeRaw = checkMaintainerChange(data, selectedVersion);

      const maintainerChange = maintainerChangeRaw ?? {
        level: "ok",
        message: chalk.yellowBright("Maintainer data unavailable or insufficient versions"),
      };

      spinner.text = "Getting 'Security Information' from Snyk ...";
      const security = await checkSnykVulns(pkg);

      if (security?.er) {
        ErrorOccurred(security, spinner);
      }

      spinner.text = "Getting 'Security Information' from npmjs.org ...";
      const versionSecurity = await checkVersionVulns(pkg, selectedVersion);

      spinner.text = "Getting 'Security Information' from OSV ...";
      const osv = await checkOSV(pkg, selectedVersion);

      spinner.text = "Getting 'Popularity' ...";
      const popularity = await checkPopularity(pkg);
      //there is already a check for this in the file itself

      spinner.text = "Checking 'Typosquatting' ...";
      const typosquatting = checkTyposquatting(pkg, popularity.downloads);

      if (typosquatting?.er) {
        ErrorOccurred(typosquatting, spinner);
      }

      spinner.text = "Checking 'Install Scripts' ...";
      const installScripts = checkInstallScripts(selectedMeta);

      spinner.text = "Checking 'Dependency Risk' ...";
      const dependencyRisk = checkDependencyRisk(selectedMeta);

      spinner.text = "Checking 'Package Size' ...";
      const packageSize = checkPackageSize(selectedMeta);

      spinner.succeed("Got all the needed information");

      spinner.start("Checking the Data for suspicious patterns ...");

      const maintenance = {
        level:
          repoAge?.level === "critical" || lastUpdate?.level === "critical"
            ? "critical"
            : repoAge?.level === "warning" || lastUpdate?.level === "warning"
              ? "warning"
              : "ok",
        message: `${repoAge?.message}\n  ${lastUpdate?.message}`,
      };

      const community = {
        level: maintainerChange.level,
        message: maintainerChange.message,
      };

      spinner.succeed("The check has been completed.");
      spinner.start("generating output");

      const riskScore = calculateRiskScore({
        repoAge,
        lastUpdate,
        maintainerChange,
        security,
        versionSecurity,
        popularity,
        maintenance,
        dependencyRisk,
        packageSize,
        installScripts,
        typosquatting,
        osv,
      });

      const healthScore = calcHealthScore({
        repoAge,
        lastUpdate,
        maintainerChange,
        security,
        versionSecurity,
        popularity,
        maintenance,
        dependencyRisk,
        packageSize,
        installScripts,
        typosquatting,
        osv,
      });

      console.log(
        chalk.bold.rgb(183, 85, 253)(`=== SECURITY REPORT for ${pkg}@${selectedVersion} ===\n`)
      );

      console.log(repoAge?.message);
      console.log(lastUpdate?.message);
      console.log(maintainerChange?.message);
      console.log(security?.message);

      if (security.snykScore !== null) {
        console.log(
          chalk.bold(`Snyk Health Score:`) + " " + chalk.cyan(`${security.snykScore}/100 \n`)
        );
      }

      console.log(`For more information visit:`);
      console.log(`  ${security.moreInfo}\n`);

      console.log(versionSecurity.message);

      if (versionSecurity.vulns.length > 0) {
        console.log(chalk.red("Version-specific vulnerabilities:"));
        versionSecurity.vulns.forEach((v: any) => console.log(" - " + v.title));
      }

      console.log(chalk.bold("\nOSV Data:"));
      console.log(osv.message);
      if (osv.vulns.length > 0) {
        console.log(chalk.red("Vulnerabilities in OSV:"));
        console.log(`${osv.vulns}`);
      }
      if (osv?.moreInfo) {
        console.log(`For more information visit:`);
        console.log(`  ${osv.moreInfo}`);
      }

      console.log(`\n${typosquatting.message}`);
      console.log(installScripts.message);
      console.log(dependencyRisk.message);
      console.log(packageSize.message);
      if (security?.vulns == undefined) {
        console.log(chalk.redBright("An error occurred!"));
        process.exit(1);
      }
      if (security.vulns.length > 0) {
        console.log(chalk.red("Known vulnerabilities:"));
        security.vulns.forEach((v: string) => console.log(" - " + v));
      }

      console.log(`\nRisk Score: ${riskScore}/100\n`);
      console.log(chalk.bold(`Overall ${chalk.redBright("Risk")} Score:`));
      console.log("  " + renderBar(riskScore, "red") + "\n");

      console.log("\n" + chalk.bold("=== PACKAGE HEALTH REPORT ===") + "\n");

      console.log(chalk.bold("Security:"));
      console.log("  " + security.message);
      console.log("  OSV Data:");
      console.log("  " + osv.message + "\n");

      console.log(chalk.bold("Popularity:"));
      console.log("  " + popularity.message + "\n");

      console.log(chalk.bold("Maintenance:"));
      console.log("  " + maintenance.message + "\n");
      console.log("  " + community.message + "\n");

      console.log(chalk.bold("Typosquatting:"));
      console.log("  " + typosquatting.message + "\n");

      console.log(chalk.bold("Install Scripts:"));
      console.log("  " + installScripts.message + "\n");

      console.log(chalk.bold("Dependency Risk:"));
      console.log("  " + dependencyRisk.message + "\n");

      console.log(chalk.bold("Package Size:"));
      console.log("  " + packageSize.message + "\n");

      console.log(chalk.bold(`Overall ${chalk.green("Health")} Score:`));
      console.log("  " + renderBar(healthScore, "green") + "\n");

      const timeEnd = Date.now();

      const timeTotal = timeEnd - timeStart;
      const formattedTime =
        timeTotal < 1000 ? `${timeTotal}ms` : `${(timeTotal / 1000).toFixed(2)}s`;

      spinner.succeed(
        `${chalk.rgb(183, 85, 253)("ndm check finished")} in ${chalk.cyan.bold(formattedTime)} `
      );
    } catch {
      console.log(chalk.redBright("An error has occurred"));
      process.exit(1);
    }
    process.exit(0);
  });

function ErrorOccurred(step: any, spinner: any) {
  //FIXME: should not be any type
  console.log(chalk.redBright(step.er));
  spinner.fail("An error occurred!");
  process.exit(1);
}
