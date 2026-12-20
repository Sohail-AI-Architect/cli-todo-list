import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  addTodo,
  createState,
  deleteTodo,
  formatTodo,
  formatTodoList,
  getCounts,
  toggleTodo,
  updateTodo,
} from "./todoStore.js";
import { loadState, saveState } from "./storage.js";

test("addTodo adds a new todo and increments id", () => {
  const start = createState();
  const result = addTodo(start, "  Buy milk  ");

  assert.equal(result.error, undefined);
  assert.deepEqual(result.todo, { id: 1, title: "Buy milk", completed: false });
  assert.equal(result.state.nextId, 2);
  assert.equal(result.state.todos.length, 1);
});

test("addTodo rejects empty titles", () => {
  const start = createState();
  const result = addTodo(start, "   ");

  assert.equal(result.error, "Todo title cannot be empty.");
  assert.equal(result.state.todos.length, 0);
});

test("updateTodo preserves item position and trims title", () => {
  let state = createState();
  state = addTodo(state, "First").state;
  state = addTodo(state, "Second").state;
  state = addTodo(state, "Third").state;

  const result = updateTodo(state, 2, "  Updated second  ");

  assert.equal(result.error, undefined);
  assert.deepEqual(result.state.todos.map((todo) => todo.id), [1, 2, 3]);
  assert.deepEqual(result.state.todos[1], { id: 2, title: "Updated second", completed: false });
});

test("updateTodo rejects empty titles and keeps state unchanged", () => {
  let state = createState();
  state = addTodo(state, "Keep me").state;

  const result = updateTodo(state, 1, "   ");

  assert.equal(result.error, "Todo title cannot be empty.");
  assert.deepEqual(result.state, state);
});

test("toggleTodo marks complete then pending", () => {
  let state = createState();
  state = addTodo(state, "Write tests").state;

  const completed = toggleTodo(state, 1);
  assert.equal(completed.error, undefined);
  assert.equal(completed.todo?.completed, true);
  assert.equal(formatTodo(completed.todo!), "[x] 1. Write tests");

  const pending = toggleTodo(completed.state, 1);
  assert.equal(pending.todo?.completed, false);
  assert.equal(formatTodo(pending.todo!), "[ ] 1. Write tests");
});

test("deleteTodo removes the selected todo only", () => {
  let state = createState();
  state = addTodo(state, "First").state;
  state = addTodo(state, "Second").state;
  state = addTodo(state, "Third").state;

  const result = deleteTodo(state, 2);

  assert.equal(result.error, undefined);
  assert.deepEqual(result.state.todos.map((todo) => todo.title), ["First", "Third"]);
});

test("empty list behavior returns friendly message and safe counts", () => {
  const state = createState();

  assert.equal(formatTodoList(state.todos), "No todos yet. Add your first task.");
  assert.deepEqual(getCounts(state.todos), { total: 0, completed: 0, pending: 0 });
});

test("update/toggle/delete return clear errors for missing ids", () => {
  const state = createState();

  assert.equal(updateTodo(state, 99, "Nope").error, "Todo with id 99 was not found.");
  assert.equal(toggleTodo(state, 99).error, "Todo with id 99 was not found.");
  assert.equal(deleteTodo(state, 99).error, "Todo with id 99 was not found.");
});

test("storage saves and loads todos (persistence)", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "cli-todo-list-"));
  const file = path.join(dir, ".todos.json");

  let state = createState();
  state = addTodo(state, "Persist me").state;
  state = toggleTodo(state, 1).state;
  saveState(file, state);

  const loaded = loadState(file);
  assert.deepEqual(loaded, state);

  rmSync(dir, { recursive: true, force: true });
});

test("storage returns a fresh state for missing or invalid files", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "cli-todo-list-"));
  const missing = path.join(dir, "missing.json");
  const invalid = path.join(dir, "invalid.json");

  assert.deepEqual(loadState(missing), createState());
  saveState(invalid, createState());
  // Corrupt the file
  writeFileSync(invalid, "{not json", "utf8");
  assert.deepEqual(loadState(invalid), createState());

  rmSync(dir, { recursive: true, force: true });
});
