#!/usr/bin/env node

import path from "node:path";
import inquirer from "inquirer";
import {
  addTodo,
  deleteTodo,
  formatTodo,
  formatTodoList,
  getCounts,
  toggleTodo,
  updateTodo,
  type TodoState,
} from "./todoStore.js";
import { loadState, saveState } from "./storage.js";

type Action = "add" | "view" | "toggle" | "update" | "delete" | "exit";

const STORE_PATH = path.resolve(process.cwd(), ".todos.json");

function printBanner(): void {
  console.log("");
  console.log("CLI Todo List");
  console.log("-------------");
}

function printState(state: TodoState): void {
  const { total, completed, pending } = getCounts(state.todos);
  console.log("");
  console.log(formatTodoList(state.todos));
  console.log("");
  console.log(`Total: ${total} | Completed: ${completed} | Pending: ${pending}`);
}

async function promptAction(): Promise<Action> {
  const answer = await inquirer.prompt<{ action: Action }>([
    {
      name: "action",
      type: "list",
      message: "What would you like to do?",
      choices: [
        { name: "Add todo", value: "add" },
        { name: "View todos", value: "view" },
        { name: "Toggle complete", value: "toggle" },
        { name: "Update todo", value: "update" },
        { name: "Delete todo", value: "delete" },
        { name: "Exit", value: "exit" },
      ],
    },
  ]);

  return answer.action;
}

async function promptTitle(message: string): Promise<string> {
  const answer = await inquirer.prompt<{ title: string }>([
    {
      name: "title",
      type: "input",
      message,
      validate: (input: string) => {
        if (!input.trim()) {
          return "Please enter a non-empty todo title.";
        }
        return true;
      },
    },
  ]);

  return answer.title;
}

async function promptTodoId(state: TodoState, message: string): Promise<number> {
  const answer = await inquirer.prompt<{ id: number }>([
    {
      name: "id",
      type: "list",
      message,
      choices: state.todos.map((todo) => ({
        name: formatTodo(todo),
        value: todo.id,
      })),
    },
  ]);

  return answer.id;
}

function ensureNotEmpty(state: TodoState, actionLabel: string): boolean {
  if (state.todos.length === 0) {
    console.log(`\nNo todos available to ${actionLabel}. Add a todo first.`);
    return false;
  }
  return true;
}

async function main(): Promise<void> {
  let state = loadState(STORE_PATH);
  printBanner();
  printState(state);

  let running = true;
  while (running) {
    const action = await promptAction();

    switch (action) {
      case "add": {
        const title = await promptTitle("Enter a new todo:");
        const result = addTodo(state, title);
        if (result.error) {
          console.log(`\n${result.error}`);
          break;
        }
        state = result.state;
        saveState(STORE_PATH, state);
        console.log(`\nAdded: ${formatTodo(result.todo!)}`);
        printState(state);
        break;
      }

      case "view": {
        printState(state);
        break;
      }

      case "toggle": {
        if (!ensureNotEmpty(state, "toggle")) break;
        const id = await promptTodoId(state, "Select a todo to toggle complete/pending:");
        const result = toggleTodo(state, id);
        if (result.error) {
          console.log(`\n${result.error}`);
          break;
        }
        state = result.state;
        saveState(STORE_PATH, state);
        const status = result.todo!.completed ? "completed" : "pending";
        console.log(`\nMarked as ${status}: ${formatTodo(result.todo!)}`);
        printState(state);
        break;
      }

      case "update": {
        if (!ensureNotEmpty(state, "update")) break;
        const id = await promptTodoId(state, "Select a todo to update:");
        const selected = state.todos.find((todo) => todo.id === id);
        const newTitle = await promptTitle(
          `Enter the new title for "${selected?.title ?? "this todo"}":`,
        );
        const result = updateTodo(state, id, newTitle);
        if (result.error) {
          console.log(`\n${result.error}`);
          break;
        }
        state = result.state;
        saveState(STORE_PATH, state);
        console.log(`\nUpdated: ${formatTodo(result.todo!)}`);
        printState(state);
        break;
      }

      case "delete": {
        if (!ensureNotEmpty(state, "delete")) break;
        const id = await promptTodoId(state, "Select a todo to delete:");
        const result = deleteTodo(state, id);
        if (result.error) {
          console.log(`\n${result.error}`);
          break;
        }
        state = result.state;
        saveState(STORE_PATH, state);
        console.log(`\nDeleted: ${formatTodo(result.todo!)}`);
        printState(state);
        break;
      }

      case "exit": {
        running = false;
        console.log("\nGoodbye.");
        break;
      }
    }
  }
}

main().catch((error: unknown) => {
  if (error && typeof error === "object" && "name" in error && error.name === "ExitPromptError") {
    console.log("\nGoodbye.");
    process.exit(0);
  }
  const message = error instanceof Error ? error.message : "Unexpected error";
  console.error(`Error: ${message}`);
  process.exit(1);
});
