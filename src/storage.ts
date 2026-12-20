import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createState, type TodoState, type Todo } from "./todoStore.js";

type StoredShape = {
  nextId?: unknown;
  todos?: unknown;
};

function isTodo(value: unknown): value is Todo {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "number" &&
    Number.isInteger(record.id) &&
    record.id > 0 &&
    typeof record.title === "string" &&
    record.title.trim().length > 0 &&
    typeof record.completed === "boolean"
  );
}

export function loadState(filePath: string): TodoState {
  if (!existsSync(filePath)) {
    return createState();
  }

  try {
    const raw = readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as StoredShape;
    const todos = Array.isArray(parsed.todos) ? parsed.todos.filter(isTodo) : [];
    const maxId = todos.reduce((max, todo) => Math.max(max, todo.id), 0);
    const nextId =
      typeof parsed.nextId === "number" && Number.isInteger(parsed.nextId) && parsed.nextId > maxId
        ? parsed.nextId
        : maxId + 1;

    return { nextId, todos };
  } catch {
    return createState();
  }
}

export function saveState(filePath: string, state: TodoState): void {
  writeFileSync(filePath, JSON.stringify(state, null, 2) + "\n", "utf8");
}
