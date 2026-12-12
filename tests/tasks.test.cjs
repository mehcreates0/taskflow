const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { stripTypeScriptTypes } = require("node:module");
function source(file) {
    return stripTypeScriptTypes(fs.readFileSync(file, "utf8"))
        .replace(/^import .*;$/gm, "")
        .replace(/export /g, "");
}
const model = new Function(
    source("src/features/todo/model.ts") +
        ";return {localDate,validDate,validateInput,normalizeTodos,filterTasks,analytics};",
)();
function setup() {
    let raw = null;
    let fail = false;
    const storage = {
        get: async () => (raw === null ? null : JSON.parse(raw)),
        set: async (_, v) => {
            await new Promise((r) => setTimeout(r, 2));
            if (fail) throw Error("disk full");
            raw = JSON.stringify(v);
        },
    };
    const service = new Function(
        "storage",
        "TODO_STORAGE_KEY",
        "normalizeTodos",
        "validateInput",
        source("src/features/todo/services.ts") +
            ";return {getTodos,addTodo,updateTodoById,toggleTodoById,deleteTodoById,clearAllTodos};",
    )(storage, "@todolist_app_data", model.normalizeTodos, model.validateInput);
    return { service, setRaw: (v) => (raw = v), fail: (v) => (fail = v) };
}
const task = (id = "1", extra = {}) => ({
    id,
    title: "Plan the week",
    createdAt: 1,
    completed: false,
    ...extra,
});
test("empty state and migration preserve original tasks", async () => {
    const { service, setRaw } = setup();
    assert.deepEqual(await service.getTodos(), []);
    setRaw(JSON.stringify([task()]));
    const [legacy] = await service.getTodos();
    assert.equal(legacy.id, "1");
    assert.equal(legacy.priority, "medium");
    assert.equal(legacy.category, "Personal");
});
test("create, edit, complete, reopen, delete, clear", async () => {
    const { service } = setup();
    await service.addTodo(task());
    await service.updateTodoById("1", {
        title: " Edited ",
        priority: "high",
        dueDate: "2026-12-12",
        category: "Work",
    });
    let [t] = await service.getTodos();
    assert.equal(t.title, "Edited");
    assert.equal(t.dueDate, "2026-12-12");
    assert.equal(t.category, "Work");
    [t] = await service.toggleTodoById("1");
    assert.equal(t.completed, true);
    assert.ok(t.completedAt);
    [t] = await service.toggleTodoById("1");
    assert.equal(t.completed, false);
    assert.equal(t.completedAt, undefined);
    await service.deleteTodoById("1");
    assert.deepEqual(await service.getTodos(), []);
    await service.addTodo(task());
    await service.clearAllTodos();
    assert.deepEqual(await service.getTodos(), []);
});
test("concurrent creates do not lose tasks", async () => {
    const { service } = setup();
    await Promise.all(Array.from({ length: 20 }, (_, i) => service.addTodo(task(String(i)))));
    assert.equal((await service.getTodos()).length, 20);
});
test("rapid toggles operate on persisted state", async () => {
    const { service } = setup();
    await service.addTodo(task());
    await Promise.all([service.toggleTodoById("1"), service.toggleTodoById("1")]);
    assert.equal((await service.getTodos())[0].completed, false);
});
test("storage failure rejects, queue recovers, previous data survives", async () => {
    const { service, fail } = setup();
    await service.addTodo(task());
    fail(true);
    await assert.rejects(service.deleteTodoById("1"));
    fail(false);
    assert.equal((await service.getTodos()).length, 1);
    await service.addTodo(task("2"));
    assert.equal((await service.getTodos()).length, 2);
});
test("corrupt JSON and invalid schema reject without overwriting data", async () => {
    const { service, setRaw } = setup();
    setRaw("{broken");
    await assert.rejects(service.addTodo(task()));
    setRaw(JSON.stringify({ wrong: [] }));
    await assert.rejects(service.getTodos());
    setRaw(JSON.stringify([{ title: "missing fields" }]));
    await assert.rejects(service.getTodos());
});
test("validate title, length, priority, and real calendar dates", () => {
    assert.throws(() => model.validateInput({ title: "  " }));
    assert.throws(() => model.validateInput({ title: "x".repeat(161) }));
    assert.throws(() => model.validateInput({ title: "x", priority: "urgent" }));
    assert.equal(model.validDate("2024-02-29"), true);
    assert.equal(model.validDate("2026-02-29"), false);
    assert.equal(model.validDate("2026-13-01"), false);
    assert.equal(model.validDate("12/11/26"), false);
    assert.throws(() => model.validateInput({ title: "x", dueDate: "2026-04-31" }));
});
test("search and category/priority filters compose", () => {
    const tasks = [
        task("1", { category: "Work", priority: "high", notes: "Design review" }),
        task("2", { category: "Personal", priority: "low" }),
    ];
    assert.equal(model.filterTasks(tasks, "DESIGN", "all", "Work", "high").length, 1);
    assert.equal(model.filterTasks(tasks, "DESIGN", "all", "Personal", "high").length, 0);
});
test("today, upcoming, overdue, completed use local calendar dates", () => {
    const tasks = [
        task("1", { dueDate: "2026-12-11" }),
        task("2", { dueDate: "2026-12-10" }),
        task("3", { dueDate: "2026-12-12" }),
        task("4", { completed: true, dueDate: "2026-12-10" }),
        task("5"),
    ];
    for (const [filter, id] of [
        ["today", "1"],
        ["overdue", "2"],
        ["upcoming", "3"],
        ["completed", "4"],
    ])
        assert.deepEqual(
            model.filterTasks(tasks, "", filter, "All", "all", "2026-12-11").map((t) => t.id),
            [id],
        );
});
test("analytics use actual completion timestamps and handle empty data", () => {
    const now = new Date("2026-12-11T12:00:00");
    const empty = model.analytics([], now);
    assert.equal(empty.percent, 0);
    assert.equal(empty.days.length, 7);
    const result = model.analytics(
        [
            task("1", { completed: true, completedAt: now.getTime() }),
            task("2", { completed: true }),
            task("3", { dueDate: "2026-12-10" }),
        ],
        now,
    );
    assert.equal(result.percent, 67);
    assert.equal(result.done, 2);
    assert.equal(result.overdue, 1);
    assert.equal(result.days[6].count, 1);
});
test("edits cannot change a task identity or creation time", async () => {
    const { service } = setup();
    await service.addTodo(task());
    const [t] = await service.updateTodoById("1", { id: "changed", createdAt: 99 });
    assert.equal(t.id, "1");
    assert.equal(t.createdAt, 1);
});

test("AsyncStorage wrapper propagates read, parse, write and remove failures", async () => {
    let raw = null;
    let failure = false;
    const mock = {
        getItem: async () => {
            if (failure) throw Error("read failed");
            return raw;
        },
        setItem: async (_, value) => {
            if (failure) throw Error("write failed");
            raw = value;
        },
        removeItem: async () => {
            if (failure) throw Error("remove failed");
            raw = null;
        },
    };
    const storage = new Function("AsyncStorage", source("src/lib/storage.ts") + ";return storage;")(
        mock,
    );
    assert.equal(await storage.get("key"), null);
    await storage.set("key", { saved: true });
    assert.deepEqual(await storage.get("key"), { saved: true });
    raw = "{broken";
    await assert.rejects(storage.get("key"));
    failure = true;
    await assert.rejects(storage.get("key"));
    await assert.rejects(storage.set("key", {}));
    await assert.rejects(storage.remove("key"));
    failure = false;
    await storage.remove("key");
    assert.equal(await storage.get("key"), null);
});
