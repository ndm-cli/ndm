<div align="center">

  <img src="NDM_titel.png" alt="Headline" width="70%">

  <p><strong>Understand what your npm packages actually do.</strong></p>

</div>

- <p><strong>Static analyze - `ndm check`</strong></p>
- <p><strong>Dynamic analyze - `ndm analyze`</strong></p>
- <p><strong>Everything executed on a secure sandbox server</strong></p>
- <p><strong>Find out exactly what your packages do during the runtime</strong></p>

---

<div align="center">

![NDM Badge](https://custom-icon-badges.demolab.com/badge/Node_Dependency_Monitor-NDM?style=for-the-badge&logo=ndm&label=NDM&labelColor=white&color=gray)

![stars](https://custom-icon-badges.demolab.com/github/stars/ndm-cli/ndm?logo=star&style=flat) ![issues](https://custom-icon-badges.demolab.com/github/issues-raw/ndm-cli/ndm?logo=issue) ![LISENCE](https://custom-icon-badges.demolab.com/github/license/ndm-cli/ndm?logo=law)

</div>

# Node Dependency Monitor | NDM

## Background

Welcome to **Node Dependency Monitor (NDM)**!

Due to the large-scale attacks on the supply chain infrastructure in NPM, we have developed software that shows developers what their dependencies are actually doing.

| Attack                                                                                                                                                      | Numbers                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| [Tanstack Hack ](https://www.stepsecurity.io/blog/mini-shai-hulud-is-back-a-self-spreading-supply-chain-attack-hits-the-npm-ecosystem#compromised-packages) | 172 packages                                 |
| [Axios Hack ](https://www.stepsecurity.io/blog/axios-compromised-on-npm-malicious-versions-drop-remote-access-trojan)                                       | over 100 million downloads a week            |
| [Megalodon](https://www.stepsecurity.io/blog/megalodon-mass-github-actions-secret-exfiltration-across-5-500-public-repositories)                            | +5500 Repositoreis injected                  |
| [Red Hat](https://www.golem.de/news/wurm-im-npm-oekosystem-mehrere-softwarepakete-von-red-hat-kompromittiert-2606-209295.html)                              | over 117.000 downloads a week in 32 packages |

NDM is a security-focused tool for analyzing Node.js and npm packages. It combines static analysis with dynamic sandbox execution to help developers identify potentially suspicious package behavior and also understand how a package works.

## About The Project

<!-- Product Screenshot here -->

Node Dependency Monitor is designed to give developers deeper insight into what npm packages do during installation and runtime.

NDM analyzes packages, observes their behavior in an isolated environment, and generates information that can help developers identify potential security risks in their dependencies.

The project consists of a CLI, a sandbox-based analysis backend, a behavior engine, and a report generation system.

### Built With

![NodeJS](https://ziadoua.github.io/m3-Markdown-Badges/badges/NodeJS/nodejs1.svg)
![TypeScript](https://ziadoua.github.io/m3-Markdown-Badges/badges/TypeScript/typescript1.svg)
![Git](https://ziadoua.github.io/m3-Markdown-Badges/badges/Git/git2.svg)
![Github](https://ziadoua.github.io/m3-Markdown-Badges/badges/Github/github1.svg)
![PNPM](https://img.shields.io/badge/pnpm-%234a4a4a.svg?style=for-the-badge&logo=pnpm&logoColor=f69220)

#### Packages

- [Commander](https://github.com/tj/commander.js)
- [chalk](https://github.com/chalk/chalk)
- [inquirer](https://github.com/SBoudrias/Inquirer.js/)
- [configstore](https://github.com/sindresorhus/configstore)
- [figlet](https://github.com/patorjk/figlet-cli)
- [ora](https://github.com/sindresorhus/ora)

## Getting Started

This package is (or will be) published on ![npm](https://ziadoua.github.io/m3-Markdown-Badges/badges/npm/npm1.svg)

![install](https://custom-icon-badges.demolab.com/badge/-Install%20Package-gold?style=for-the-badge&logo=package&logoColor=black)

For npm:
`npm install -g @node-dependency-monitor/ndm`

For pnpm:
`pnpm add -g @node-dependency-monitor/ndm`

For bun:
`bun add -g @node-dependency-monitor/ndm`

For Yarn:
`yarn add -g @node-dependency-monitor/ndm`

### Features

- Static npm package analysis (`ndm check`)
- Dynamic sandbox execution (`ndm analyze`)
- Isolated package execution
- Behavior scoring engine
- Event and activity timeline
- Risk reports
- Filesystem, network, process and other behavior monitoring
- CLI interface
- Python-powered sandbox backend

### Commands

- `ndm check` for static analysis
- `ndm analyze` for dynamic analysis
- `ndm config` to change the configurations

Read our [documentation](https://docs.ndm-cli.dev) to understand what the commands are doing and how NDM was built.

---

## For Future Developers

We would be very pleased if other open-source developers helped with the further development of NDM. Only when multiple sets of eyes review the code can we guarantee that it remains secure.

Our goal is to provide a functional and reliable security tool in the future.

Thank you to everyone contributing to the NDM project.

### Prerequisites

When you want to contribute to ndm:

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [pnpm](https://pnpm.io/)
- Git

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

- [x] Define initial CLI commands
- [ ] Develop the Python-powered sandbox backend

  - [ ] Start Open Sandbox and install packages inside it

    - [ ] Sandbox hardening
    - [ ] Intercept network traffic with mitmproxy

  - [ ] Execute installed packages

    - [ ] Run `npm install` and capture lifecycle scripts
    - [ ] Run a script, that gets the functions of a package

  - [ ] Collect system activity and logs

    - [ ] Collect system calls with `strace`
    - [ ] Process and analyze collected logs

  - [ ] Build an activity timeline
  - [ ] Define behavior rules and scoring
  - [ ] Integrate the Behavior Engine
  - [ ] Create a report generator
  - [ ] Send analysis results to the Node.js CLI in a structured format

- [ ] Improve CLI output
- [ ] Make installation easy for users
- [ ] Expand automated testing

![issue](https://custom-icon-badges.demolab.com/badge/Issue-red.svg?logo=issue-opened&logoColor=fff) See the [open issues](https://github.com/ndm-cli/ndm/issues) for a full list of proposed features, improvements, and known issues.

## Contributing

Contributions are greatly appreciated and help improve NDM.

### Contribution Workflow

1. ![fork](https://custom-icon-badges.demolab.com/badge/Fork-orange.svg?logo=fork) **Fork** this repository.
2. **Clone** your fork locally.
3. **Create a branch** for your changes.
4. **Make and test** your changes.
5. **Commit** your changes with a clear commit message.
6. **Push** your branch to your fork.
7. ![pr](https://custom-icon-badges.demolab.com/badge/Pull%20Request-purple.svg?logo=pr) **Open a Pull Request** against the `main` branch of this repository.

Please do not make changes directly to the `main` branch.

Before opening an issue or submitting a Pull Request, please read our **[CONTRIBUTING.md](CONTRIBUTING.md)**.

## Related Repositories

| Repository                                                | Description                  |
| --------------------------------------------------------- | ---------------------------- |
| **[NDM CLI](https://github.com/ndm-cli/ndm)**             | This NDM command-line tool   |
| **[NDM Frontend](https://github.com/ndm-cli/frontend)**   | The official NDM website     |
| **[NDM Docs](https://github.com/ndm-cli/docs)**           | The documentation repository |
| **[NDM Backend](https://github.com/ndm-cli/ndm-backend)** | The NDM Backend for the CLI  |

## License

Distributed under the **Apache License 2.0**.

See the **[LICENSE](LICENSE)** file for details.

## Contact

![mail](https://img.shields.io/badge/Mail-162833?style=for-the-badge&logo=maildotcom&logoColor=white)

[support@ndm-cli.dev](mailto:support@ndm-cli.dev)

## Credits

- [README Template](https://github.com/othneildrew/Best-README-Template)
- [Markdown Badges](https://github.com/Ileriayo/markdown-badges)
- [Badges](https://github.com/ziadOUA/m3-Markdown-Badges)
- [Awesome Badges](https://github.com/envoy1084/awesome-badges)
- [![Snyk](https://img.shields.io/badge/Snyk-4C4A73?style=for-the-badge&logo=snyk&logoColor=white)](https://security.snyk.io/)
- [![npm](https://ziadoua.github.io/m3-Markdown-Badges/badges/npm/npm1.svg)](https://www.npmjs.com/)
