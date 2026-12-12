import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, useColorScheme } from "react-native";
import { storage } from "@/lib/storage";
import { DEFAULT_CATEGORIES } from "@/features/todo/model";
export const light = {
    bg: "#F7F6FC",
    card: "#FFFFFF",
    ink: "#242037",
    muted: "#706B82",
    line: "#E7E3F0",
    soft: "#EEE8FC",
    purple: "#6D42D8",
    onPurple: "#FFFFFF",
    danger: "#AD294A",
    green: "#18745C",
};
export type Palette = typeof light;
const dark: Palette = {
    bg: "#14111F",
    card: "#201B2E",
    ink: "#F3EFFC",
    muted: "#B6ACC9",
    line: "#393047",
    soft: "#35284D",
    purple: "#B69AFF",
    onPurple: "#211332",
    danger: "#FF9CB4",
    green: "#83D9BD",
};
export type Preferences = {
    theme: "system" | "light" | "dark";
    onboarded: boolean;
    categories: string[];
};
const defaults: Preferences = { theme: "system", onboarded: false, categories: DEFAULT_CATEGORIES };
const KEY = "@taskflow_preferences_v1";
const Context = createContext<{
    colors: Palette;
    dark: boolean;
    ready: boolean;
    error: string | null;
    reducedMotion: boolean;
    prefs: Preferences;
    save: (next: Partial<Preferences>) => Promise<void>;
    retry: () => void;
} | null>(null);
export function TaskFlowProvider({ children }: { children: React.ReactNode }) {
    const system = useColorScheme();
    const [prefs, setPrefs] = useState(defaults);
    const current = useRef(defaults);
    const writes = useRef<Promise<unknown>>(Promise.resolve());
    const [ready, setReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [reducedMotion, setReduced] = useState(false);
    const load = async () => {
        setReady(false);
        setError(null);
        try {
            const saved = await storage.get<Partial<Preferences>>(KEY);
            const loaded: Preferences = {
                ...defaults,
                ...saved,
                theme:
                    saved?.theme && ["system", "light", "dark"].includes(saved.theme)
                        ? saved.theme
                        : "system",
                onboarded: saved?.onboarded === true,
                categories: Array.isArray(saved?.categories)
                    ? [
                          ...new Set([
                              ...DEFAULT_CATEGORIES,
                              ...saved.categories.filter(
                                  (c): c is string => typeof c === "string" && !!c.trim(),
                              ),
                          ]),
                      ]
                    : DEFAULT_CATEGORIES,
            };
            current.current = loaded;
            setPrefs(loaded);
        } catch {
            setError("Preferences could not be loaded. Retry to preserve your settings.");
        } finally {
            setReady(true);
        }
    };
    useEffect(() => {
        void load();
        void AccessibilityInfo.isReduceMotionEnabled()
            .then(setReduced)
            .catch(() => undefined);
        const listener = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
        return () => listener.remove();
    }, []);
    const isDark = prefs.theme === "dark" || (prefs.theme === "system" && system === "dark");
    const save = (next: Partial<Preferences>): Promise<void> => {
        const operation = writes.current.then(async () => {
            const value = { ...current.current, ...next };
            await storage.set(KEY, value);
            current.current = value;
            setPrefs(value);
        });
        writes.current = operation.catch(() => undefined);
        return operation;
    };
    return (
        <Context.Provider
            value={{
                colors: isDark ? dark : light,
                dark: isDark,
                ready,
                error,
                reducedMotion,
                prefs,
                save,
                retry: () => void load(),
            }}
        >
            {children}
        </Context.Provider>
    );
}
export function useTaskFlow() {
    const value = useContext(Context);
    if (!value) throw new Error("TaskFlowProvider missing");
    return value;
}
