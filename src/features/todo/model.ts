import type { Todo, TaskInput } from "./types";
export const DEFAULT_CATEGORIES = ["Personal", "Work", "Learning", "Wellness"];
export const PRIORITIES = ["low", "medium", "high"] as const;
export function localDate(date = new Date()): string {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
}
export function validDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T12:00:00");
    return !Number.isNaN(date.getTime()) && localDate(date) === value;
}
export function validateInput(input: TaskInput): TaskInput {
    if (!input.title.trim()) throw new Error("Give your task a title.");
    if (input.title.trim().length > 160) throw new Error("Keep the title under 160 characters.");
    if (input.dueDate && !validDate(input.dueDate))
        throw new Error("Enter a valid date as YYYY-MM-DD.");
    if (input.priority && !PRIORITIES.includes(input.priority))
        throw new Error("Choose a valid priority.");
    return {
        ...input,
        title: input.title.trim(),
        category: input.category?.trim() || "Personal",
        priority: input.priority || "medium",
    };
}
export function normalizeTodos(value: unknown): Todo[] {
    if (value === null) return [];
    if (!Array.isArray(value))
        throw new Error("Saved tasks could not be read. Your data has been preserved.");
    return value.map((item) => {
        if (
            !item ||
            typeof item.id !== "string" ||
            typeof item.title !== "string" ||
            typeof item.completed !== "boolean" ||
            typeof item.createdAt !== "number"
        )
            throw new Error("Saved tasks could not be read. Your data has been preserved.");
        return {
            ...item,
            priority: PRIORITIES.includes(item.priority) ? item.priority : "medium",
            category: item.category || "Personal",
        };
    });
}
export type TaskFilter = "all" | "today" | "upcoming" | "overdue" | "completed";
export function filterTasks(
    todos: Todo[],
    query: string,
    filter: TaskFilter,
    category = "All",
    priority = "all",
    today = localDate(),
): Todo[] {
    const search = query.trim().toLowerCase();
    return todos
        .filter((t) => {
            const matches = [t.title, t.notes || "", t.category || "Personal"]
                .join(" ")
                .toLowerCase()
                .includes(search);
            const status =
                filter === "all" ||
                (filter === "completed"
                    ? t.completed
                    : !t.completed &&
                      !!t.dueDate &&
                      (filter === "today"
                          ? t.dueDate === today
                          : filter === "upcoming"
                            ? t.dueDate > today
                            : t.dueDate < today));
            return (
                matches &&
                status &&
                (category === "All" || t.category === category) &&
                (priority === "all" || t.priority === priority)
            );
        })
        .sort(
            (a, b) =>
                Number(a.completed) - Number(b.completed) ||
                (a.dueDate || "9999").localeCompare(b.dueDate || "9999") ||
                b.createdAt - a.createdAt,
        );
}
export function analytics(todos: Todo[], now = new Date()) {
    const done = todos.filter((t) => t.completed).length;
    const days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(now);
        date.setDate(date.getDate() - 6 + i);
        const key = localDate(date);
        return {
            key,
            label: date.toLocaleDateString("en", { weekday: "short" }),
            count: todos.filter(
                (t) => t.completed && t.completedAt && localDate(new Date(t.completedAt)) === key,
            ).length,
        };
    });
    return {
        total: todos.length,
        done,
        percent: todos.length ? Math.round((done / todos.length) * 100) : 0,
        overdue: todos.filter((t) => !t.completed && t.dueDate && t.dueDate < localDate(now))
            .length,
        days,
    };
}
