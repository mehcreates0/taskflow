import Constants from "expo-constants";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    AppState,
    Easing,
    Pressable,
    ScrollView,
    TextInput,
    useWindowDimensions,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    CalendarDays,
    Check,
    CheckCheck,
    ChevronRight,
    Flag,
    FolderOpen,
    LayoutDashboard,
    ListTodo,
    Moon,
    Pencil,
    Plus,
    Search,
    Settings,
    ShieldCheck,
    Sparkles,
    TrendingUp,
} from "lucide-react-native";
import { useTodos } from "@/features/todo/hooks/use-todos";
import { analytics, filterTasks, localDate, type TaskFilter } from "@/features/todo/model";
import type { Todo } from "@/features/todo/types";
import { useTaskFlow } from "./theme";
import { Action, Brand, Card, Chip, Field, Progress, s, Txt } from "./ui";
import { Onboarding } from "./onboarding";
import { TaskEditor } from "./task-editor";

type Page = "Overview" | "My tasks" | "Categories" | "Statistics" | "Settings";
const navigation = [
    { name: "Overview" as Page, icon: LayoutDashboard },
    { name: "My tasks" as Page, icon: ListTodo },
    { name: "Categories" as Page, icon: FolderOpen },
    { name: "Statistics" as Page, icon: TrendingUp },
    { name: "Settings" as Page, icon: Settings },
];
const filters: { key: TaskFilter; label: string }[] = [
    { key: "all", label: "All tasks" },
    { key: "today", label: "Today" },
    { key: "upcoming", label: "Upcoming" },
    { key: "overdue", label: "Overdue" },
    { key: "completed", label: "Completed" },
];
export default function TaskFlowApp() {
    const {
        colors,
        prefs,
        save,
        ready,
        error: preferenceError,
        retry,
        reducedMotion,
    } = useTaskFlow();
    const model = useTodos();
    const { width } = useWindowDimensions();
    const wide = width >= 1000;
    const [page, setPage] = useState<Page>("Overview");
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState<TaskFilter>("all");
    const [category, setCategory] = useState("All");
    const [priority, setPriority] = useState("all");
    const [editor, setEditor] = useState<Todo | null | undefined>(undefined);
    const [message, setMessage] = useState("");
    const [categoryName, setCategoryName] = useState("");
    const [savingCategory, setSavingCategory] = useState(false);
    const [clock, setClock] = useState(new Date());
    const fade = useRef(new Animated.Value(1)).current;
    useEffect(() => {
        if (reducedMotion) return;
        fade.setValue(0);
        Animated.timing(fade, {
            toValue: 1,
            duration: 260,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        }).start();
    }, [page, reducedMotion, fade]);
    useEffect(() => {
        const timer = setInterval(() => setClock(new Date()), 60000);
        const listener = AppState.addEventListener("change", (state) => {
            if (state === "active") setClock(new Date());
        });
        return () => {
            clearInterval(timer);
            listener.remove();
        };
    }, []);
    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => setMessage(""), 6000);
        return () => clearTimeout(timer);
    }, [message]);
    const categories = useMemo(
        () => [
            ...new Set([...prefs.categories, ...model.todos.map((t) => t.category || "Personal")]),
        ],
        [prefs.categories, model.todos],
    );
    const stats = analytics(model.todos, clock);
    const visible = filterTasks(model.todos, query, filter, category, priority, localDate(clock));
    const run = async (action: () => Promise<void>, success: string) => {
        try {
            await action();
            setMessage(success);
        } catch {
            setMessage("Unable to save your change. Please try again.");
        }
    };
    const go = (next: Page) => {
        setPage(next);
        setQuery("");
        setFilter("all");
        setCategory("All");
        setPriority("all");
    };
    const createCategory = async () => {
        const name = categoryName.trim();
        if (!name) return;
        if (categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
            setMessage("That category already exists.");
            return;
        }
        setSavingCategory(true);
        try {
            await save({ categories: [...categories, name] });
            setCategoryName("");
            setMessage("Category created.");
        } catch {
            setMessage("Unable to save this category. Please try again.");
        } finally {
            setSavingCategory(false);
        }
    };
    if (!ready || model.isLoading)
        return (
            <SafeAreaView
                style={{
                    flex: 1,
                    backgroundColor: colors.bg,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 20,
                }}
            >
                <Brand size={56} />
                <ActivityIndicator color={colors.purple} />
                <Txt muted>Finding your flow…</Txt>
            </SafeAreaView>
        );
    if (preferenceError || model.error)
        return (
            <SafeAreaView
                style={{
                    flex: 1,
                    backgroundColor: colors.bg,
                    justifyContent: "center",
                    padding: 28,
                    gap: 20,
                }}
            >
                <Brand />
                <Txt size={24} weight="700">
                    Let’s reconnect with your tasks
                </Txt>
                <Txt muted>{preferenceError || model.error}</Txt>
                <Action
                    label="Try again"
                    onPress={() => {
                        retry();
                        void model.reload();
                    }}
                />
            </SafeAreaView>
        );
    if (!prefs.onboarded) return <Onboarding />;
    const todayTasks = model.todos.filter(
        (t) => !t.completed && t.dueDate === localDate(clock),
    ).length;
    const nav = (compact = false) => (
        <View style={{ gap: compact ? 0 : 7, flexDirection: compact ? "row" : "column" }}>
            {navigation.map(({ name, icon: Icon }) => (
                <Pressable
                    key={name}
                    accessibilityRole="button"
                    accessibilityLabel={name}
                    accessibilityState={{ selected: page === name }}
                    onPress={() => go(name)}
                    style={({ pressed }) => ({
                        minHeight: compact ? 64 : 48,
                        flex: compact ? 1 : undefined,
                        flexDirection: compact ? "column" : "row",
                        alignItems: "center",
                        justifyContent: compact ? "center" : "flex-start",
                        paddingHorizontal: compact ? 2 : 16,
                        gap: compact ? 5 : 12,
                        borderRadius: 14,
                        backgroundColor: page === name ? colors.soft : "transparent",
                        opacity: pressed ? 0.7 : 1,
                    })}
                >
                    <Icon
                        size={compact ? 21 : 19}
                        color={page === name ? colors.purple : colors.muted}
                    />
                    <Txt
                        size={compact ? 10 : 14}
                        weight={page === name ? "700" : "500"}
                        style={{ color: page === name ? colors.purple : colors.muted }}
                    >
                        {compact && name === "Overview"
                            ? "Home"
                            : compact && name === "My tasks"
                              ? "Tasks"
                              : name}
                    </Txt>
                    {!compact && name === "My tasks" && (
                        <View
                            style={{
                                marginLeft: "auto",
                                backgroundColor: colors.card,
                                paddingHorizontal: 8,
                                borderRadius: 7,
                            }}
                        >
                            <Txt size={12} weight="600">
                                {model.todos.filter((t) => !t.completed).length}
                            </Txt>
                        </View>
                    )}
                </Pressable>
            ))}
        </View>
    );
    const taskList = (
        <View style={{ gap: 10 }}>
            {visible.length === 0 ? (
                <Card style={{ alignItems: "center", paddingVertical: 34 }}>
                    <View style={{ padding: 18, backgroundColor: colors.soft, borderRadius: 20 }}>
                        <CheckCheck size={28} color={colors.purple} />
                    </View>
                    <Txt size={19} weight="700">
                        {model.todos.length
                            ? "A little breathing room"
                            : "Your next chapter starts here"}
                    </Txt>
                    <Txt muted style={{ textAlign: "center" }}>
                        {model.todos.length
                            ? "No tasks match these filters. Try another view."
                            : "Add your first task and turn intention into action."}
                    </Txt>
                    <Action
                        label={model.todos.length ? "Clear filters" : "Create your first task"}
                        kind="soft"
                        onPress={() =>
                            model.todos.length
                                ? (setQuery(""),
                                  setFilter("all"),
                                  setCategory("All"),
                                  setPriority("all"))
                                : setEditor(null)
                        }
                    />
                </Card>
            ) : (
                visible.map((todo) => (
                    <TaskRow
                        key={todo.id}
                        todo={todo}
                        today={localDate(clock)}
                        onToggle={() =>
                            void run(
                                () => model.toggleTodo(todo.id),
                                todo.completed
                                    ? "Task reopened."
                                    : "One more step forward. Task completed!",
                            )
                        }
                        onEdit={() => setEditor(todo)}
                    />
                ))
            )}
        </View>
    );
    const chart = (
        <Card>
            <View style={s.between}>
                <View>
                    <Txt size={17} weight="700">
                        Your weekly rhythm
                    </Txt>
                    <Txt muted size={12}>
                        Tasks completed · last 7 days
                    </Txt>
                </View>
                <TrendingUp size={20} color={colors.purple} />
            </View>
            <View
                accessibilityLabel={stats.days
                    .map((d) => d.label + ": " + d.count + " completed")
                    .join(", ")}
                style={{ height: 160, flexDirection: "row", gap: 10, alignItems: "flex-end" }}
            >
                {stats.days.map((d, i) => (
                    <View key={d.key} style={{ flex: 1, alignItems: "center", gap: 8 }}>
                        <Txt size={11} muted>
                            {d.count}
                        </Txt>
                        <View
                            style={{
                                height: Math.max(
                                    6,
                                    (100 * d.count) /
                                        Math.max(1, ...stats.days.map((x) => x.count)),
                                ),
                                width: "70%",
                                maxWidth: 40,
                                backgroundColor: i === 6 ? colors.purple : colors.soft,
                                borderRadius: 7,
                            }}
                        />
                        <Txt size={11} muted>
                            {d.label}
                        </Txt>
                    </View>
                ))}
            </View>
            <Txt muted size={11}>
                Completion history starts when you use TaskFlow. Earlier completed tasks count
                toward your total.
            </Txt>
        </Card>
    );
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
            <View style={{ flex: 1, flexDirection: "row" }}>
                {wide && (
                    <View
                        style={{
                            width: 238,
                            backgroundColor: colors.card,
                            borderRightWidth: 1,
                            borderColor: colors.line,
                            padding: 22,
                            gap: 38,
                        }}
                    >
                        <View style={[s.row, { paddingVertical: 10 }]}>
                            <Brand />
                            <Txt size={25} weight="800" style={{ letterSpacing: -1 }}>
                                TaskFlow
                            </Txt>
                        </View>
                        <View style={{ gap: 14 }}>
                            <Txt
                                muted
                                size={10}
                                weight="700"
                                style={{ letterSpacing: 1.8, paddingLeft: 15 }}
                            >
                                YOUR WORKSPACE
                            </Txt>
                            {nav()}
                        </View>
                        <View style={{ marginTop: "auto", gap: 20 }}>
                            <Card
                                style={{
                                    backgroundColor: colors.soft,
                                    borderWidth: 0,
                                    padding: 18,
                                }}
                            >
                                <Sparkles size={22} color={colors.purple} />
                                <Txt weight="700">Small steps. Big things.</Txt>
                                <Txt size={12} muted>
                                    A little progress every day goes a long way.
                                </Txt>
                                <Action
                                    label="Add a task"
                                    kind="ghost"
                                    onPress={() => setEditor(null)}
                                    style={{ paddingHorizontal: 0, justifyContent: "flex-start" }}
                                    icon={<Plus size={16} color={colors.purple} />}
                                />
                            </Card>
                            <View style={s.row}>
                                <ShieldCheck size={16} color={colors.green} />
                                <Txt muted size={11}>
                                    Saved on your device
                                </Txt>
                            </View>
                        </View>
                    </View>
                )}
                <View style={{ flex: 1 }}>
                    <View
                        style={{
                            backgroundColor: colors.card,
                            borderBottomWidth: 1,
                            borderColor: colors.line,
                            paddingHorizontal: wide ? 34 : 20,
                            paddingVertical: 16,
                        }}
                    >
                        <View style={s.between}>
                            {wide ? (
                                <View style={s.row}>
                                    <Txt muted size={13}>
                                        Workspace
                                    </Txt>
                                    <ChevronRight size={14} color={colors.muted} />
                                    <Txt size={13} weight="600">
                                        {page}
                                    </Txt>
                                </View>
                            ) : (
                                <View style={s.row}>
                                    <Brand size={32} />
                                    <Txt size={22} weight="800">
                                        TaskFlow
                                    </Txt>
                                </View>
                            )}
                            <View style={s.row}>
                                <View
                                    style={{
                                        backgroundColor: colors.soft,
                                        borderRadius: 30,
                                        width: 38,
                                        height: 38,
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <Sparkles size={18} color={colors.purple} />
                                </View>
                                {width >= 480 && (
                                    <View>
                                        <Txt size={12} weight="700">
                                            Your personal space
                                        </Txt>
                                        {wide && (
                                            <Txt muted size={11}>
                                                Make today meaningful
                                            </Txt>
                                        )}
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>
                    <ScrollView
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={{
                            padding: wide ? 34 : 20,
                            paddingBottom: 30,
                            gap: 24,
                            maxWidth: 1480,
                            width: "100%",
                            alignSelf: "center",
                        }}
                    >
                        <Animated.View style={{ opacity: fade, gap: 24 }}>
                            <View style={[s.between, { flexWrap: "wrap" }]}>
                                <View style={{ gap: 4 }}>
                                    <Txt
                                        size={11}
                                        weight="600"
                                        style={{ color: colors.purple, letterSpacing: 1.4 }}
                                    >
                                        {clock
                                            .toLocaleDateString("en", {
                                                weekday: "long",
                                                month: "long",
                                                day: "numeric",
                                            })
                                            .toUpperCase()}
                                    </Txt>
                                    <Txt
                                        size={wide ? 32 : 27}
                                        weight="800"
                                        style={{ letterSpacing: -1 }}
                                    >
                                        {page === "Overview"
                                            ? "A fresh day. A clear mind."
                                            : page === "My tasks"
                                              ? "Make things happen."
                                              : page === "Categories"
                                                ? "Everything in its place."
                                                : page === "Statistics"
                                                  ? "Look how far you’ve come."
                                                  : "Make yourself at home."}
                                    </Txt>
                                    <Txt muted size={14}>
                                        {page === "Overview"
                                            ? "Let’s make space for what matters today."
                                            : page === "My tasks"
                                              ? "Your ideas, intentions, and next steps. All together."
                                              : page === "Categories"
                                                ? "Create a little order for every part of your life."
                                                : page === "Statistics"
                                                  ? "Real progress, one completed task at a time."
                                                  : "A calmer workspace, just the way you like it."}
                                    </Txt>
                                </View>
                                {page !== "Settings" && (
                                    <Action
                                        label="New task"
                                        onPress={() => setEditor(null)}
                                        icon={<Plus size={18} color={colors.onPurple} />}
                                    />
                                )}
                            </View>
                            {!!message && (
                                <Pressable
                                    accessibilityLiveRegion="polite"
                                    accessibilityRole="button"
                                    accessibilityLabel="Dismiss notification"
                                    onPress={() => setMessage("")}
                                    style={{
                                        padding: 15,
                                        borderRadius: 14,
                                        backgroundColor: colors.soft,
                                    }}
                                >
                                    <Txt style={{ color: colors.purple }}>{message}</Txt>
                                </Pressable>
                            )}
                            {(page === "Overview" || page === "Statistics") && (
                                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                                    {[
                                        {
                                            label: "Total tasks",
                                            value: stats.total,
                                            icon: ListTodo,
                                            note: "Every intention counts",
                                        },
                                        {
                                            label: "Completed",
                                            value: stats.done,
                                            icon: CheckCheck,
                                            note: "Look at you go",
                                        },
                                        {
                                            label: "Due today",
                                            value: todayTasks,
                                            icon: CalendarDays,
                                            note: "A little focus for today",
                                        },
                                        {
                                            label: "Completion rate",
                                            value: stats.percent + "%",
                                            icon: TrendingUp,
                                            note: "Progress over perfection",
                                        },
                                    ].map(({ label, value, icon: Icon, note }) => (
                                        <Card
                                            key={label}
                                            style={{
                                                flexGrow: 1,
                                                flexBasis: wide ? 170 : 140,
                                                padding: 18,
                                                gap: 12,
                                            }}
                                        >
                                            <View style={s.between}>
                                                <Txt muted size={12}>
                                                    {label}
                                                </Txt>
                                                <Icon size={18} color={colors.purple} />
                                            </View>
                                            <Txt
                                                size={30}
                                                weight="700"
                                                style={{ letterSpacing: -1 }}
                                            >
                                                {value}
                                            </Txt>
                                            <Txt muted size={11}>
                                                {note}
                                            </Txt>
                                        </Card>
                                    ))}
                                </View>
                            )}
                            {(page === "Overview" || page === "My tasks") && (
                                <View
                                    style={{
                                        flexDirection:
                                            wide && page === "Overview" ? "row" : "column",
                                        alignItems: "flex-start",
                                        gap: 24,
                                    }}
                                >
                                    <View style={{ flex: 1, width: "100%", gap: 20 }}>
                                        {page === "Overview" && (
                                            <View
                                                style={{
                                                    backgroundColor: colors.purple,
                                                    borderRadius: 23,
                                                    padding: 24,
                                                    gap: 16,
                                                    overflow: "hidden",
                                                }}
                                            >
                                                <View style={s.between}>
                                                    <View style={{ flex: 1, gap: 6 }}>
                                                        <Txt
                                                            size={11}
                                                            weight="700"
                                                            style={{
                                                                color: colors.onPurple,
                                                                opacity: 0.8,
                                                                letterSpacing: 1.4,
                                                            }}
                                                        >
                                                            A LITTLE MOMENTUM
                                                        </Txt>
                                                        <Txt
                                                            size={22}
                                                            weight="700"
                                                            style={{ color: colors.onPurple }}
                                                        >
                                                            {stats.done
                                                                ? "You’re making things happen."
                                                                : "Great things start small."}
                                                        </Txt>
                                                        <Txt
                                                            size={13}
                                                            style={{
                                                                color: colors.onPurple,
                                                                opacity: 0.9,
                                                            }}
                                                        >
                                                            {stats.total
                                                                ? stats.done +
                                                                  " of " +
                                                                  stats.total +
                                                                  " tasks completed. Keep finding your flow."
                                                                : "Your first task is the first step. What’s on your mind?"}
                                                        </Txt>
                                                    </View>
                                                    <Sparkles size={42} color={colors.onPurple} />
                                                </View>
                                                <View
                                                    style={{
                                                        height: 6,
                                                        backgroundColor: "#FFFFFF33",
                                                        borderRadius: 10,
                                                    }}
                                                >
                                                    <View
                                                        style={{
                                                            width: (stats.percent + "%") as any,
                                                            height: 6,
                                                            borderRadius: 10,
                                                            backgroundColor: colors.onPurple,
                                                        }}
                                                    />
                                                </View>
                                            </View>
                                        )}
                                        <View style={s.between}>
                                            <Txt size={21} weight="700">
                                                {page === "Overview"
                                                    ? "Your tasks"
                                                    : "All your next steps"}
                                            </Txt>
                                            <Txt muted size={12}>
                                                {visible.length}{" "}
                                                {visible.length === 1 ? "task" : "tasks"}
                                            </Txt>
                                        </View>
                                        <View
                                            style={{
                                                flexDirection: "row",
                                                alignItems: "center",
                                                gap: 10,
                                                paddingHorizontal: 15,
                                                minHeight: 48,
                                                borderRadius: 14,
                                                borderWidth: 1,
                                                borderColor: colors.line,
                                                backgroundColor: colors.card,
                                            }}
                                        >
                                            <Search size={18} color={colors.muted} />
                                            <TextInput
                                                accessibilityLabel="Search tasks"
                                                placeholder="Find a task, note, or category…"
                                                placeholderTextColor={colors.muted}
                                                value={query}
                                                onChangeText={setQuery}
                                                style={{
                                                    flex: 1,
                                                    paddingVertical: 13,
                                                    fontSize: 14,
                                                    color: colors.ink,
                                                }}
                                            />
                                        </View>
                                        <View style={s.wrap}>
                                            {filters.map((f) => (
                                                <Chip
                                                    key={f.key}
                                                    label={f.label}
                                                    selected={filter === f.key}
                                                    onPress={() => setFilter(f.key)}
                                                />
                                            ))}
                                        </View>
                                        {page === "My tasks" && (
                                            <>
                                                <ScrollView
                                                    horizontal
                                                    showsHorizontalScrollIndicator={false}
                                                    contentContainerStyle={{ gap: 8 }}
                                                >
                                                    {["All", ...categories].map((c) => (
                                                        <Chip
                                                            key={c}
                                                            label={
                                                                c === "All" ? "All categories" : c
                                                            }
                                                            selected={category === c}
                                                            onPress={() => setCategory(c)}
                                                        />
                                                    ))}
                                                </ScrollView>
                                                <View style={s.wrap}>
                                                    {["all", "high", "medium", "low"].map((p) => (
                                                        <Chip
                                                            key={p}
                                                            label={
                                                                p === "all"
                                                                    ? "All priorities"
                                                                    : p[0].toUpperCase() +
                                                                      p.slice(1) +
                                                                      " priority"
                                                            }
                                                            selected={priority === p}
                                                            onPress={() => setPriority(p)}
                                                        />
                                                    ))}
                                                </View>
                                            </>
                                        )}
                                        {taskList}
                                    </View>
                                    {wide && page === "Overview" && (
                                        <View style={{ width: 300, gap: 20 }}>
                                            {chart}
                                            <Card>
                                                <View style={s.between}>
                                                    <Txt size={17} weight="700">
                                                        Your categories
                                                    </Txt>
                                                    <FolderOpen size={18} color={colors.purple} />
                                                </View>
                                                {categories.slice(0, 5).map((c) => (
                                                    <Pressable
                                                        key={c}
                                                        accessibilityRole="button"
                                                        accessibilityLabel={"View " + c + " tasks"}
                                                        onPress={() => {
                                                            go("My tasks");
                                                            setCategory(c);
                                                        }}
                                                        style={[s.between, { minHeight: 44 }]}
                                                    >
                                                        <View style={s.row}>
                                                            <View
                                                                style={{
                                                                    height: 9,
                                                                    width: 9,
                                                                    borderRadius: 4,
                                                                    backgroundColor: colors.purple,
                                                                }}
                                                            />
                                                            <Txt size={13}>{c}</Txt>
                                                        </View>
                                                        <Txt muted size={12}>
                                                            {
                                                                model.todos.filter(
                                                                    (t) => t.category === c,
                                                                ).length
                                                            }
                                                        </Txt>
                                                    </Pressable>
                                                ))}
                                                <Action
                                                    label="Manage categories"
                                                    kind="soft"
                                                    onPress={() => go("Categories")}
                                                />
                                            </Card>
                                        </View>
                                    )}
                                </View>
                            )}
                            {page === "Categories" && (
                                <>
                                    <Card>
                                        <Txt size={18} weight="700">
                                            A home for every task
                                        </Txt>
                                        <View style={{ gap: 12 }}>
                                            <Field
                                                label="New category"
                                                placeholder="e.g. Creative projects"
                                                maxLength={32}
                                                value={categoryName}
                                                onChangeText={setCategoryName}
                                                onSubmitEditing={() => void createCategory()}
                                            />
                                            <Action
                                                label={
                                                    savingCategory ? "Saving…" : "Create category"
                                                }
                                                disabled={savingCategory || !categoryName.trim()}
                                                onPress={() => void createCategory()}
                                                style={{ alignSelf: "flex-start" }}
                                                icon={<Plus size={16} color={colors.onPurple} />}
                                            />
                                        </View>
                                    </Card>
                                    <View
                                        style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}
                                    >
                                        {categories.map((c) => {
                                            const tasks = model.todos.filter(
                                                (t) => t.category === c,
                                            );
                                            const done = tasks.filter((t) => t.completed).length;
                                            return (
                                                <Card
                                                    key={c}
                                                    style={{ flexGrow: 1, flexBasis: 240, gap: 18 }}
                                                >
                                                    <View style={s.between}>
                                                        <View
                                                            style={{
                                                                padding: 12,
                                                                borderRadius: 14,
                                                                backgroundColor: colors.soft,
                                                            }}
                                                        >
                                                            <FolderOpen
                                                                color={colors.purple}
                                                                size={24}
                                                            />
                                                        </View>
                                                        <Txt muted size={12}>
                                                            {tasks.length} tasks
                                                        </Txt>
                                                    </View>
                                                    <Txt size={20} weight="700">
                                                        {c}
                                                    </Txt>
                                                    <Progress
                                                        value={
                                                            tasks.length
                                                                ? Math.round(
                                                                      (done / tasks.length) * 100,
                                                                  )
                                                                : 0
                                                        }
                                                    />
                                                    <Txt muted size={12}>
                                                        {done} of {tasks.length} completed
                                                    </Txt>
                                                    <Action
                                                        label={"View " + c}
                                                        kind="soft"
                                                        onPress={() => {
                                                            go("My tasks");
                                                            setCategory(c);
                                                        }}
                                                    />
                                                </Card>
                                            );
                                        })}
                                    </View>
                                </>
                            )}
                            {page === "Statistics" && (
                                <View style={{ gap: 20 }}>
                                    {chart}
                                    <Card>
                                        <Txt size={19} weight="700">
                                            The bigger picture
                                        </Txt>
                                        <Progress value={stats.percent} />
                                        <Txt muted>
                                            {stats.done} completed · {stats.total - stats.done}{" "}
                                            still in progress · {stats.overdue} overdue
                                        </Txt>
                                        <Txt size={13} muted>
                                            {stats.total
                                                ? "Every finished task is a step forward. Keep a pace that works for you."
                                                : "Your story is just getting started. Add a task to begin tracking your progress."}
                                        </Txt>
                                    </Card>
                                    <Card>
                                        <Txt size={19} weight="700">
                                            Progress by category
                                        </Txt>
                                        {categories.map((c) => {
                                            const tasks = model.todos.filter(
                                                (t) => t.category === c,
                                            );
                                            const done = tasks.filter((t) => t.completed).length;
                                            return (
                                                <View key={c} style={{ gap: 8 }}>
                                                    <View style={s.between}>
                                                        <Txt size={13}>{c}</Txt>
                                                        <Txt muted size={12}>
                                                            {done} / {tasks.length}
                                                        </Txt>
                                                    </View>
                                                    <Progress
                                                        value={
                                                            tasks.length
                                                                ? Math.round(
                                                                      (done / tasks.length) * 100,
                                                                  )
                                                                : 0
                                                        }
                                                    />
                                                </View>
                                            );
                                        })}
                                    </Card>
                                </View>
                            )}
                            {page === "Settings" && (
                                <View style={{ gap: 20, maxWidth: 800, width: "100%" }}>
                                    <Card>
                                        <View style={s.row}>
                                            <Moon size={22} color={colors.purple} />
                                            <View>
                                                <Txt size={18} weight="700">
                                                    A space that feels like you
                                                </Txt>
                                                <Txt muted size={13}>
                                                    Choose your appearance
                                                </Txt>
                                            </View>
                                        </View>
                                        <View style={s.wrap}>
                                            {(["system", "light", "dark"] as const).map((theme) => (
                                                <Chip
                                                    key={theme}
                                                    label={theme[0].toUpperCase() + theme.slice(1)}
                                                    selected={prefs.theme === theme}
                                                    onPress={() =>
                                                        void run(
                                                            () => save({ theme }),
                                                            "Appearance saved.",
                                                        )
                                                    }
                                                />
                                            ))}
                                        </View>
                                    </Card>
                                    <Card>
                                        <View style={s.row}>
                                            <ShieldCheck size={22} color={colors.green} />
                                            <Txt size={18} weight="700">
                                                Private. Offline. Yours.
                                            </Txt>
                                        </View>
                                        <Txt muted>
                                            Your tasks and preferences are stored locally on this
                                            device. TaskFlow has no accounts, tracking, or cloud
                                            sync.
                                        </Txt>
                                        <Txt muted size={12}>
                                            Clearing application storage or uninstalling the app can
                                            remove local data. Web storage belongs to this browser
                                            and address.
                                        </Txt>
                                    </Card>
                                    <Card>
                                        <View style={s.row}>
                                            <Brand />
                                            <View>
                                                <Txt size={20} weight="800">
                                                    TaskFlow
                                                </Txt>
                                                <Txt muted size={12}>
                                                    Version{" "}
                                                    {Constants.expoConfig?.version ?? "1.1.0"} ·
                                                    Find your flow
                                                </Txt>
                                            </View>
                                        </View>
                                        <Txt muted size={13}>
                                            Based on TodoList App by sikandarmoyaldev (MIT).
                                        </Txt>
                                        <Action
                                            label="Revisit introduction"
                                            kind="soft"
                                            onPress={() =>
                                                void run(() => save({ onboarded: false }), "")
                                            }
                                        />
                                    </Card>
                                </View>
                            )}
                            <View style={{ paddingTop: 8, alignItems: "center" }}>
                                <Txt muted size={11}>
                                    A little more clarity. A little more you.
                                </Txt>
                            </View>
                        </Animated.View>
                    </ScrollView>
                    {!wide && (
                        <View
                            style={{
                                backgroundColor: colors.card,
                                borderTopWidth: 1,
                                borderColor: colors.line,
                                paddingHorizontal: 6,
                                paddingTop: 4,
                            }}
                        >
                            {nav(true)}
                        </View>
                    )}
                </View>
            </View>
            {editor !== undefined && (
                <TaskEditor
                    key={editor?.id || "new"}
                    task={editor}
                    categories={categories}
                    onClose={() => setEditor(undefined)}
                    onSave={async (input) => {
                        if (editor) await model.updateTodo(editor.id, input);
                        else await model.addTodo(input);
                        setMessage(editor ? "Task updated." : "A new step, ready for you.");
                    }}
                    onDelete={async () => {
                        if (editor) await model.deleteTodo(editor.id);
                        setMessage("Task deleted.");
                    }}
                />
            )}
        </SafeAreaView>
    );
}
function TaskRow({
    todo,
    today,
    onToggle,
    onEdit,
}: {
    todo: Todo;
    today: string;
    onToggle: () => void;
    onEdit: () => void;
}) {
    const { colors } = useTaskFlow();
    const overdue = !todo.completed && !!todo.dueDate && todo.dueDate < today;
    return (
        <Card style={{ padding: 16, gap: 10 }}>
            <View style={s.row}>
                <Pressable
                    accessibilityRole="checkbox"
                    accessibilityLabel={
                        "Mark " + todo.title + (todo.completed ? " incomplete" : " complete")
                    }
                    accessibilityState={{ checked: todo.completed }}
                    onPress={onToggle}
                    style={({ pressed }) => ({
                        width: 44,
                        height: 44,
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: pressed ? 0.65 : 1,
                    })}
                >
                    <View
                        style={{
                            width: 24,
                            height: 24,
                            borderRadius: 8,
                            borderWidth: 1.5,
                            borderColor: todo.completed ? colors.purple : colors.muted,
                            backgroundColor: todo.completed ? colors.purple : "transparent",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        {todo.completed && <Check size={16} color={colors.onPurple} />}
                    </View>
                </Pressable>
                <View style={{ flex: 1, gap: 8 }}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={"Edit " + todo.title}
                        onPress={onEdit}
                    >
                        <Txt
                            weight="600"
                            size={15}
                            style={{
                                textDecorationLine: todo.completed ? "line-through" : "none",
                                color: todo.completed ? colors.muted : colors.ink,
                            }}
                        >
                            {todo.title}
                        </Txt>
                    </Pressable>
                    <View style={s.wrap}>
                        <View
                            style={{
                                backgroundColor: colors.soft,
                                paddingHorizontal: 8,
                                paddingVertical: 3,
                                borderRadius: 6,
                            }}
                        >
                            <Txt size={10} weight="600" style={{ color: colors.purple }}>
                                {todo.category || "Personal"}
                            </Txt>
                        </View>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                            <Flag
                                size={11}
                                color={todo.priority === "high" ? colors.danger : colors.muted}
                            />
                            <Txt
                                size={10}
                                style={{
                                    color: todo.priority === "high" ? colors.danger : colors.muted,
                                }}
                            >
                                {todo.priority || "medium"}
                            </Txt>
                        </View>
                        {!!todo.dueDate && (
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                                <CalendarDays
                                    size={11}
                                    color={overdue ? colors.danger : colors.muted}
                                />
                                <Txt
                                    size={10}
                                    style={{ color: overdue ? colors.danger : colors.muted }}
                                >
                                    {overdue ? "Overdue · " : ""}
                                    {todo.dueDate === today
                                        ? "Today"
                                        : new Date(todo.dueDate + "T12:00:00").toLocaleDateString(
                                              "en",
                                              { month: "short", day: "numeric", year: "numeric" },
                                          )}
                                </Txt>
                            </View>
                        )}
                    </View>
                </View>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={"Edit task " + todo.title}
                    onPress={onEdit}
                    style={{
                        minWidth: 44,
                        minHeight: 44,
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <Pencil size={16} color={colors.muted} />
                </Pressable>
            </View>
        </Card>
    );
}
