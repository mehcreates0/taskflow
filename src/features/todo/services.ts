import type { Todo } from "./types";
import { normalizeTodos, validateInput } from "./model";
import { TODO_STORAGE_KEY, storage } from "@/lib/storage";
let queue: Promise<unknown> = Promise.resolve();
function mutate(transform: (todos: Todo[]) => Todo[]): Promise<Todo[]> {
    const operation = queue.then(async () => {
        const updated = transform(await getTodos());
        await storage.set(TODO_STORAGE_KEY, updated);
        return updated;
    });
    queue = operation.catch(() => undefined);
    return operation;
}
export async function getTodos(): Promise<Todo[]> {
    return normalizeTodos(await storage.get<unknown>(TODO_STORAGE_KEY));
}
export async function getTodoById(id: string): Promise<Todo | undefined> {
    return (await getTodos()).find((t) => t.id === id);
}
export function addTodo(todo: Todo): Promise<Todo[]> {
    return mutate((todos) => [{ ...todo, ...validateInput(todo) }, ...todos]);
}
export function updateTodoById(id: string, updates: Partial<Todo>): Promise<Todo[]> {
    return mutate((todos) =>
        todos.map((todo) => {
            if (todo.id !== id) return todo;
            const next = { ...todo, ...updates, id: todo.id, createdAt: todo.createdAt };
            return { ...next, ...validateInput(next) };
        }),
    );
}
export function toggleTodoById(id: string): Promise<Todo[]> {
    return mutate((todos) =>
        todos.map((t) =>
            t.id === id
                ? {
                      ...t,
                      completed: !t.completed,
                      completedAt: t.completed ? undefined : Date.now(),
                  }
                : t,
        ),
    );
}
export function deleteTodoById(id: string): Promise<Todo[]> {
    return mutate((todos) => todos.filter((t) => t.id !== id));
}
export async function clearAllTodos(): Promise<void> {
    await mutate(() => []);
}
