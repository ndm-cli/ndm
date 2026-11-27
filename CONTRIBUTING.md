# Contributing to Node Dependency Monitor

First of all, thank you for considering contributing to Node Dependency Monitor (NDM)!

We welcome bug reports, feature requests, documentation improvements, code contributions, and security-related enhancements.

## Before You Start

Please check the existing Issues and Pull Requests before opening a new one. Someone may already be working on the same idea.

If you're planning a larger change, open an Issue first so we can discuss the implementation.

---

# Reporting Bugs

Please use the [Bug Report](.github/ISSUE_TEMPLATE/bug_report.yaml) template and include:

- Operating System
- Node.js version and pnpm version
- NDM version
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots or logs (if available)

---

# Suggesting Features

[Feature requests](.github/ISSUE_TEMPLATE/feature_request.yaml) are always welcome.

Please explain:

- The problem you're trying to solve
- Your proposed solution
- Possible alternatives
- Additional context

---

# Development Setup

## Prerequisites

When you want to contribute to ndm:

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [pnpm](https://pnpm.io/)
- Git

Clone the repository

```bash
git clone https://github.com/ndm-cli/ndm.git
cd ndm
```

Install dependencies

```bash
pnpm install
```

Run the project

```bash
pnpm dev
```

---

# Coding Guidelines

Please follow these guidelines:

- Use TypeScript whenever possible.
- Keep code readable and well documented.
- Prefer small and focused Pull Requests.
- Write meaningful commit messages.
- Follow the existing project structure.
- Avoid unnecessary dependencies.

## Formatting

We use the formatter **Prettier** ![Prettier](https://img.shields.io/badge/prettier-1A2C34?style=for-the-badge&logo=prettier&logoColor=F7BA3E) to keep our code clean and readable.

Please run `pnpm format` before committing your new code. This is how the project can be maintained.

## Linter

We use the linter **Oxlint** ![Oxc](https://img.shields.io/badge/oxc-%233451b2.svg?style=for-the-badge&logo=oxc&logoColor=white&logoSize=auto)

This way, we can guarantee that our code stays clean and buildable.

You should run `pnpm lint` before committing new code.

---

# Pull Request Process

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/my-feature
```

3. Commit your changes.

```bash
git commit -m "Add amazing feature"
```

4. Push your branch.

```bash
git push origin feature/my-feature
```

5. Open a Pull Request using the [provided template](.github/PULL_REQUEST_TEMPLATE.md).

---

# Code Style

- Use descriptive variable names.
- Keep functions focused.
- Remove unused code.
- Keep comments up to date.

---

# Questions

If you have any questions, feel free to open a Discussion or Issue.

Thank you for helping improve Node Dependency Monitor!
