export type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

export type TodoState = {
  nextId: number;
  todos: Todo[];
};

export function createState(): TodoState {
  return { nextId: 1, todos: [] };
}

export function normalizeTitle(title: string): string {
  return title.trim();
}

export function addTodo(
  state: TodoState,
  title: string,
): { state: TodoState; error?: string; todo?: Todo } {
  const normalized = normalizeTitle(title);
  if (!normalized) {
    return { state, error: "Todo title cannot be empty." };
  }

  const todo: Todo = {
    id: state.nextId,
    title: normalized,
    completed: false,
  };

  return {
    state: {
      nextId: state.nextId + 1,
      todos: [...state.todos, todo],
    },
    todo,
  };
}

export function updateTodo(
  state: TodoState,
  id: number,
  newTitle: string,
): { state: TodoState; error?: string; todo?: Todo } {
  const normalized = normalizeTitle(newTitle);
  if (!normalized) {
    return { state, error: "Todo title cannot be empty." };
  }

  const index = state.todos.findIndex((todo) => todo.id === id);
  if (index === -1) {
    return { state, error: `Todo with id ${id} was not found.` };
  }

  const updated: Todo = { ...state.todos[index], title: normalized };
  const todos = state.todos.map((todo) => (todo.id === id ? updated : todo));
  return { state: { ...state, todos }, todo: updated };
}

export function toggleTodo(
  state: TodoState,
  id: number,
): { state: TodoState; error?: string; todo?: Todo } {
  const index = state.todos.findIndex((todo) => todo.id === id);
  if (index === -1) {
    return { state, error: `Todo with id ${id} was not found.` };
  }

  const toggled: Todo = {
    ...state.todos[index],
    completed: !state.todos[index].completed,
  };
  const todos = state.todos.map((todo) => (todo.id === id ? toggled : todo));
  return { state: { ...state, todos }, todo: toggled };
}

export function deleteTodo(
  state: TodoState,
  id: number,
): { state: TodoState; error?: string; todo?: Todo } {
  const index = state.todos.findIndex((todo) => todo.id === id);
  if (index === -1) {
    return { state, error: `Todo with id ${id} was not found.` };
  }

  const [removed] = state.todos.filter((todo) => todo.id === id);
  const todos = state.todos.filter((todo) => todo.id !== id);
  return { state: { ...state, todos }, todo: removed };
}

export function formatTodo(todo: Todo): string {
  const status = todo.completed ? "x" : " ";
  return `[${status}] ${todo.id}. ${todo.title}`;
}

export function formatTodoList(todos: Todo[]): string {
  if (todos.length === 0) {
    return "No todos yet. Add your first task.";
  }
  return todos.map(formatTodo).join("\n");
}

export function getCounts(todos: Todo[]): { total: number; completed: number; pending: number } {
  const completed = todos.filter((todo) => todo.completed).length;
  return { total: todos.length, completed, pending: todos.length - completed };
}
