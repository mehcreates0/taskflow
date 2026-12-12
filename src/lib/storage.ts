import AsyncStorage from "@react-native-async-storage/async-storage";
// Keep this persistence key stable across releases to preserve saved tasks.
export const TODO_STORAGE_KEY = "@todolist_app_data";
export const storage = {
    get: async <T>(key: string): Promise<T | null> => {
        const raw = await AsyncStorage.getItem(key);
        return raw === null ? null : JSON.parse(raw);
    },
    set: async <T>(key: string, value: T): Promise<void> => {
        await AsyncStorage.setItem(key, JSON.stringify(value));
    },
    remove: async (key: string): Promise<void> => {
        await AsyncStorage.removeItem(key);
    },
};
