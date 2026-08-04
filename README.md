<p align="center">
  <img src="Headline.png" alt="Headline" width="300">
</p>
<h1 align="center">
Node Dependency Monitor
</h1>

---

A Tool for Developers

Built for npm packages

## Contents

- About
- Features
- Built With
- Getting Started
- Installation
- Roadmap
- Contributing
- License

# Node Dependency Monitor

Welcome to the Node Dependency Monitor! This tool helps you analyze and manage your npm dependencies efficiently.

## About The Project

<!-- Product Screenshot here --!-->

Node Dependency Monitor is a powerful tool designed to help developers monitor and manage their npm packages. It provides detailed insights into package usage, versions, and potential issues.

## Features

- Static npm package analysis (ndm check)
- Dynamic sandbox execution (ndm analyze)
- Behavior scoring engine
- Timeline generation
- Risk reports
- Isolation of packages on the server
- CLI interface
- Python-powered sandbox backend

### Built With

![NodeJS](https://img.shields.io/badge/node.js-6DA55F.svg?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/python-3670A0?style=for-the-badge&logo=python&logoColor=ffdd54)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![Git](https://img.shields.io/badge/git-%23F05033.svg?style=for-the-badge&logo=git&logoColor=white)
![PNPM](https://img.shields.io/badge/pnpm-%234a4a4a.svg?style=for-the-badge&logo=pnpm&logoColor=f69220)
![PyPi](https://img.shields.io/badge/pypi-%23ececec.svg?style=for-the-badge&logo=pypi&logoColor=1f73b7)

## Getting Started

### Installation (Development)

Clone the repository and build the CLI:

```bash
git clone https://github.com/ndm-cli/ndm.git
cd ndm
pnpm install
pnpm run build
pnpm link --global
```

Verify the installation:

```bash
ndm info
```

## Roadmap

- [x] Define commands 
- [ ] Do a lot with Python on a Server
    - [ ] Open CubeSandbox and install something in it
        - [ ] Sandbox Hardening
        - [ ] Intercept Traffic (mitmproxy für Network Capture)
    - [ ] Run the installed software
        - [ ] Run 'npm install' (captures pre/postinstall hooks)
        - [ ] Run Dynamic Fuzz Harness (Inspect exports & trigger Runtime code) (Fuzzing!)
    - [ ] Let the logs run (strace)
    - [ ] Be able to read the logs
    - [ ] Build a timeline
    - [ ] Define rules with scores (Behavior Engine)
    - [ ] Integrate the Behavior Engine
    - [ ] Create a report generator based on the Behavior Engine
    - [ ] Send everything to Node.js in the correct format
- [ ] The CLI tool returns nice output
- [ ] Make it easy for anyone to install
- [ ] TEST

See the [open issues](https://github.com/ndm-cli/ndm/issues) for a full list of proposed features (and known issues).

## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

Please read our [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or submitting a Pull Request.

## License

Distributed under the Apache 2.0 License.
See the [LICENSE](LICENSE) file for details.

## Contact

- <j.gend@proton.me>

## Credits
- [Readme template](https://github.com/othneildrew/Best-README-Template)

- [Badges](https://github.com/Ileriayo/markdown-badges)

- [Snyk Databse](https://security.snyk.io/)

- [npmjs](https://www.npmjs.com/)