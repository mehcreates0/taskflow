export interface Todo {
    id: string;
    title: string;
    completed: boolean;
    createdAt: number;
    priority?: "low" | "medium" | "high";
    category?: string;
    dueDate?: string;
    notes?: string;
    completedAt?: number;
}
export type TaskInput = Pick<Todo, "title" | "priority" | "category" | "dueDate" | "notes">;
