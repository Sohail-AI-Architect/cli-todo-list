# cli-todo-list

[![CI](https://github.com/Sohail-AI-Architect/cli-todo-list/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/cli-todo-list/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A clean, interactive command-line todo manager built with Node.js, TypeScript, and Inquirer. It supports adding, viewing, updating, completing, and deleting todos with local JSON persistence.

## What to try

Add a sample task, mark it complete and inspect the list. The local test command checks behavior without an interactive terminal.

[Inspect CI runs](https://github.com/Sohail-AI-Architect/cli-todo-list/actions)

## Features

- Add todos with non-empty validation
- View todos with clear completion status (`[x]` / `[ ]`)
- Toggle todos complete/pending
- Update a todo without losing its position
- Delete todos safely
- Graceful empty-list handling (no empty-menu crashes)
- Local JSON persistence (`.todos.json`, ignored by git)

## Demo

```text
CLI Todo List
-------------

No todos yet. Add your first task.

? What would you like to do? Add todo
? Enter a new todo: Ship the README

Added: [ ] 1. Ship the README

[ ] 1. Ship the README

Total: 1 | Completed: 0 | Pending: 1
```

## Project Structure

```text
.
??? src/
?   ??? main.ts            # CLI entry point (Inquirer prompts)
?   ??? todoStore.ts       # Pure todo logic (add/update/toggle/delete/format)
?   ??? storage.ts         # JSON load/save persistence
?   ??? todoStore.test.ts  # Node.js built-in tests
??? dist/                  # Compiled JavaScript (generated)
??? .github/workflows/ci.yml
??? package.json
??? tsconfig.json
??? LICENSE
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Install

```bash
git clone https://github.com/Sohail-AI-Architect/cli-todo-list.git
cd cli-todo-list
npm ci
```

### Build

```bash
npm run build
```

### Run

```bash
npm start
# or
node dist/main.js
```

### Typecheck

```bash
npm run typecheck
```

### Test

```bash
npm test
```

The test suite uses Node's built-in `node:test` and `node:assert/strict` to cover core todo logic (add, update position/validation, toggle, delete, empty-list behavior, and persistence).

## CI

GitHub Actions runs on pushes and pull requests to `main`/`master` and checks:

- `npm ci`
- `npm run typecheck`
- `npm run build`
- `npm test`
- Encoding/hygiene scan (UTF-8, no BOM/NUL/U+FFFD, LF line endings, required files, no secret patterns)

## Notes

- Todos are stored locally in `.todos.json` in the current working directory.
- The repository was originally named `cliI_todo_list`; the package/project name is now `cli-todo-list`.

## License

MIT ? 2026 Sohail
