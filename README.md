<p align="center">
  <img src="NDM_titel.png" alt="Headline" width="300">
</p>

![NDM Badge](https://custom-icon-badges.demolab.com/badge/Node_Dependency_Monitor-NDM?style=for-the-badge&logo=ndm&label=NDM&labelColor=white&color=gray)

---

**A Tool for Developers**

**Built for npm packages**

## Contents

* [About](#about-the-project)
* [Features](#features)
* [Built With](#built-with)
* [Getting Started](#getting-started)
* [Installation](#installation-development)
* [Roadmap](#roadmap)
* [Contributing](#contributing)
* [License](#license)
* [Contact](#contact)

# Node Dependency Monitor

Welcome to **Node Dependency Monitor (NDM)**!

NDM is a security-focused tool for analyzing Node.js and npm packages. It combines static analysis with dynamic sandbox execution to help developers identify potentially suspicious package behavior and also understand how a package works.

## About The Project

<!-- Product Screenshot here -->

Node Dependency Monitor is designed to give developers deeper insight into what npm packages do during installation and runtime.

NDM analyzes packages, observes their behavior in an isolated environment, and generates information that can help developers identify potential security risks in their dependencies.

The project consists of a CLI, a sandbox-based analysis backend, a behavior engine, and a report generation system.

## Features

* Static npm package analysis (`ndm check`)
* Dynamic sandbox execution (`ndm analyze`)
* Isolated package execution
* Behavior scoring engine
* Event and activity timeline
* Risk reports
* Filesystem, network, process and other behavior monitoring
* CLI interface
* Python-powered sandbox backend

### Built With

![NodeJS](https://img.shields.io/badge/node.js-6DA55F.svg?style=for-the-badge\&logo=node.js\&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge\&logo=typescript\&logoColor=white)
![Git](https://img.shields.io/badge/git-%23F05033.svg?style=for-the-badge\&logo=git\&logoColor=white)
![PNPM](https://img.shields.io/badge/pnpm-%234a4a4a.svg?style=for-the-badge\&logo=pnpm\&logoColor=f69220)

#### Packages

* [Commander](https://github.com/tj/commander.js)
* [chalk](https://github.com/chalk/chalk)
* [inquirer](https://github.com/SBoudrias/Inquirer.js/)
* [configstore](https://github.com/sindresorhus/configstore)
* [figlet](https://github.com/patorjk/figlet-cli)
* [ora](https://github.com/sindresorhus/ora)

## Getting Started

### Prerequisites

Make sure you have the following installed:

* [Node.js](https://nodejs.org/)
* [pnpm](https://pnpm.io/)
* Git

### Installation (Development)

If you want to contribute to NDM, **fork this repository first**.

Then clone your fork:

```bash
git clone https://github.com/<YOUR-USERNAME>/ndm.git
cd ndm
pnpm install
```

### Create a Branch

Create a separate branch for your changes:

```bash
git checkout -b feature/my-change
```

Use a descriptive branch name that explains what you are working on.

For example:

```text
feature/add-analysis-command
fix/cli-output
docs/update-readme
refactor/behavior-engine
```

### Build and Link the CLI

Build the CLI:

```bash
pnpm build
```

Then link it globally for local development:

```bash
pnpm link --global
```

Verify the installation:

```bash
ndm info
```

## Roadmap

* [x] Define initial CLI commands
* [ ] Develop the Python-powered sandbox backend

  * [ ] Start CubeSandbox and install packages inside it

    * [ ] Sandbox hardening
    * [ ] Intercept network traffic with mitmproxy
  * [ ] Execute installed packages

    * [ ] Run `npm install` and capture lifecycle scripts
    * [ ] Run a dynamic fuzzing harness
  * [ ] Collect system activity and logs

    * [ ] Collect system calls with `strace`
    * [ ] Process and analyze collected logs
  * [ ] Build an activity timeline
  * [ ] Define behavior rules and scoring
  * [ ] Integrate the Behavior Engine
  * [ ] Create a report generator
  * [ ] Send analysis results to the Node.js CLI in a structured format
* [ ] Improve CLI output
* [ ] Make installation easy for users
* [ ] Expand automated testing

See the [open issues](https://github.com/ndm-cli/ndm/issues) for a full list of proposed features, improvements, and known issues.

## Contributing

Contributions are greatly appreciated and help improve NDM.

### Contribution Workflow

1. **Fork** this repository.
2. **Clone** your fork locally.
3. **Create a branch** for your changes.
4. **Make and test** your changes.
5. **Commit** your changes with a clear commit message.
6. **Push** your branch to your fork.
7. **Open a Pull Request** against the `main` branch of this repository.

Please do not make changes directly to the `main` branch.

Before opening an issue or submitting a Pull Request, please read our **[CONTRIBUTING.md](CONTRIBUTING.md)**.

## License

Distributed under the **Apache License 2.0**.

See the **[LICENSE](LICENSE)** file for details.

## Contact

* [ndm-cli@protonmail.com](mailto:ndm-cli@protonmail.com)

## Credits

* [README Template](https://github.com/othneildrew/Best-README-Template)
* [Markdown Badges](https://github.com/Ileriayo/markdown-badges)
* [Snyk Database](https://security.snyk.io/)
* [npm](https://www.npmjs.com/)
