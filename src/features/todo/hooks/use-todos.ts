import { useCallback, useEffect, useState } from "react";
import * as service from "../services";
import type { Todo, TaskInput } from "../types";
export function useTodos() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const reload = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            setTodos(await service.getTodos());
        } catch (e) {
            setError(e instanceof Error ? e.message : "Unable to load tasks.");
        } finally {
            setIsLoading(false);
        }
    }, []);
    useEffect(() => {
        void reload();
    }, [reload]);
    const addTodo = useCallback(async (input: string | TaskInput) => {
        const fields = typeof input === "string" ? { title: input } : input;
        setTodos(
            await service.addTodo({
                ...fields,
                id: Date.now() + "-" + Math.random().toString(36).slice(2, 10),
                completed: false,
                createdAt: Date.now(),
            }),
        );
    }, []);
    const updateTodo = useCallback(async (id: string, updates: Partial<Todo>) => {
        setTodos(await service.updateTodoById(id, updates));
    }, []);
    const toggleTodo = useCallback(async (id: string) => {
        setTodos(await service.toggleTodoById(id));
    }, []);
    const deleteTodo = useCallback(async (id: string) => {
        setTodos(await service.deleteTodoById(id));
    }, []);
    return { todos, isLoading, error, reload, addTodo, updateTodo, toggleTodo, deleteTodo };
}
