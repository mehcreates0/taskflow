import React, { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X, Trash2 } from "lucide-react-native";
import type { TaskInput, Todo } from "@/features/todo/types";
import { localDate, PRIORITIES, validateInput } from "@/features/todo/model";
import { useTaskFlow } from "./theme";
import { Action, Chip, Field, s, Txt } from "./ui";
export function TaskEditor({
    task,
    categories,
    onClose,
    onSave,
    onDelete,
}: {
    task: Todo | null;
    categories: string[];
    onClose: () => void;
    onSave: (input: TaskInput) => Promise<void>;
    onDelete: () => Promise<void>;
}) {
    const { colors, reducedMotion } = useTaskFlow();
    const insets = useSafeAreaInsets();
    const [title, setTitle] = useState(task?.title || "");
    const [notes, setNotes] = useState(task?.notes || "");
    const [priority, setPriority] = useState<TaskInput["priority"]>(task?.priority || "medium");
    const [category, setCategory] = useState(task?.category || "Personal");
    const [dueDate, setDate] = useState(task?.dueDate || "");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [confirm, setConfirm] = useState(false);
    const submit = async () => {
        if (busy) return;
        setError("");
        try {
            const input = validateInput({
                title,
                notes,
                priority,
                category,
                dueDate: dueDate.trim() || undefined,
            });
            setBusy(true);
            await onSave(input);
            onClose();
        } catch (e) {
            setError(
                e instanceof Error ? e.message : "Unable to save your task. Please try again.",
            );
        } finally {
            setBusy(false);
        }
    };
    const remove = async () => {
        if (busy) return;
        setError("");
        setBusy(true);
        try {
            await onDelete();
            onClose();
        } catch {
            setError("Unable to delete your task. Please try again.");
        } finally {
            setBusy(false);
        }
    };
    return (
        <Modal
            visible
            transparent
            statusBarTranslucent
            navigationBarTranslucent
            animationType={reducedMotion ? "none" : "fade"}
            onRequestClose={() => {
                if (!busy) onClose();
            }}
        >
            <KeyboardAvoidingView
                behavior={
                    Platform.OS === "ios"
                        ? "padding"
                        : Platform.OS === "android"
                          ? "height"
                          : undefined
                }
                style={{
                    flex: 1,
                    backgroundColor: "#10091E99",
                    justifyContent: "center",
                    paddingHorizontal: 16,
                    paddingTop: Math.max(insets.top, 16),
                    paddingBottom: Math.max(insets.bottom, 16),
                }}
            >
                <View
                    accessibilityViewIsModal
                    style={{
                        width: "100%",
                        maxWidth: 560,
                        height: confirm ? undefined : "100%",
                        maxHeight: 760,
                        flexShrink: 1,
                        alignSelf: "center",
                        backgroundColor: colors.card,
                        borderRadius: 26,
                        overflow: "hidden",
                    }}
                >
                    <View
                        style={[
                            s.between,
                            {
                                padding: 20,
                                borderBottomWidth: 1,
                                borderColor: colors.line,
                                flexShrink: 0,
                            },
                        ]}
                    >
                        <View style={{ flex: 1 }}>
                            <Txt size={22} weight="700">
                                {confirm ? "Delete this task?" : task ? "Edit task" : "New task"}
                            </Txt>
                            <Txt muted size={13}>
                                {confirm
                                    ? "This task will be permanently removed."
                                    : "One small step. A little more flow."}
                            </Txt>
                        </View>
                        <Action
                            label="Close"
                            kind="ghost"
                            disabled={busy}
                            onPress={onClose}
                            icon={<X size={18} color={colors.muted} />}
                            style={{ paddingHorizontal: 10 }}
                        />
                    </View>
                    <ScrollView
                        style={confirm ? { flexShrink: 1 } : { flex: 1, minHeight: 0 }}
                        keyboardShouldPersistTaps="handled"
                        keyboardDismissMode="on-drag"
                        contentContainerStyle={{ padding: 20, gap: 20 }}
                    >
                        {confirm ? (
                            <Txt>{task?.title}</Txt>
                        ) : (
                            <>
                                <Field
                                    label="Task title"
                                    placeholder="What would you like to accomplish?"
                                    value={title}
                                    onChangeText={setTitle}
                                    maxLength={160}
                                    autoFocus
                                    editable={!busy}
                                />
                                <Field
                                    label="Notes (optional)"
                                    placeholder="Add a little context…"
                                    value={notes}
                                    onChangeText={setNotes}
                                    multiline
                                    maxLength={2000}
                                    editable={!busy}
                                    style={{ minHeight: 90, textAlignVertical: "top" }}
                                />
                                <View style={{ gap: 10 }}>
                                    <Txt size={13} weight="600">
                                        Category
                                    </Txt>
                                    <View style={s.wrap}>
                                        {categories.map((c) => (
                                            <Chip
                                                key={c}
                                                label={c}
                                                selected={category === c}
                                                onPress={() => setCategory(c)}
                                            />
                                        ))}
                                    </View>
                                </View>
                                <View style={{ gap: 10 }}>
                                    <Txt size={13} weight="600">
                                        Priority
                                    </Txt>
                                    <View style={s.wrap}>
                                        {PRIORITIES.map((p) => (
                                            <Chip
                                                key={p}
                                                label={p[0].toUpperCase() + p.slice(1)}
                                                selected={priority === p}
                                                onPress={() => setPriority(p)}
                                            />
                                        ))}
                                    </View>
                                </View>
                                <Field
                                    label="Due date (optional, YYYY-MM-DD)"
                                    placeholder={localDate()}
                                    value={dueDate}
                                    onChangeText={setDate}
                                    maxLength={10}
                                    autoCapitalize="none"
                                    editable={!busy}
                                />
                                <View style={s.wrap}>
                                    <Chip
                                        label="Today"
                                        selected={dueDate === localDate()}
                                        onPress={() => setDate(localDate())}
                                    />
                                    <Chip
                                        label="Tomorrow"
                                        selected={false}
                                        onPress={() => {
                                            const d = new Date();
                                            d.setDate(d.getDate() + 1);
                                            setDate(localDate(d));
                                        }}
                                    />
                                    <Chip
                                        label="No date"
                                        selected={!dueDate}
                                        onPress={() => setDate("")}
                                    />
                                </View>
                            </>
                        )}
                    </ScrollView>
                    <View
                        testID="task-editor-footer"
                        style={{
                            padding: 20,
                            gap: 10,
                            borderTopWidth: 1,
                            borderColor: colors.line,
                            backgroundColor: colors.card,
                            flexShrink: 0,
                        }}
                    >
                        {!!error && (
                            <View accessibilityLiveRegion="polite">
                                <Txt style={{ color: colors.danger }}>{error}</Txt>
                            </View>
                        )}
                        {confirm ? (
                            <>
                                <Action
                                    label={busy ? "Deleting…" : "Delete task"}
                                    kind="danger"
                                    disabled={busy}
                                    onPress={() => void remove()}
                                />
                                <Action
                                    label="Keep task"
                                    kind="soft"
                                    disabled={busy}
                                    onPress={() => {
                                        setError("");
                                        setConfirm(false);
                                    }}
                                />
                            </>
                        ) : (
                            <>
                                <Action
                                    label={busy ? "Saving…" : task ? "Save changes" : "Create task"}
                                    disabled={busy || !title.trim()}
                                    onPress={() => void submit()}
                                />
                                {task && (
                                    <Action
                                        label="Delete task"
                                        kind="ghost"
                                        disabled={busy}
                                        onPress={() => {
                                            setError("");
                                            setConfirm(true);
                                        }}
                                        icon={<Trash2 size={16} color={colors.danger} />}
                                    />
                                )}
                            </>
                        )}
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}
