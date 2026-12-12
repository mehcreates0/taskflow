import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { TaskFlowProvider, useTaskFlow } from "@/features/taskflow/theme";
function Navigation() {
    const { colors, dark } = useTaskFlow();
    return (
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
            <StatusBar style={dark ? "light" : "dark"} />
            <Stack
                screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}
            />
        </View>
    );
}
export default function RootLayout() {
    return (
        <TaskFlowProvider>
            <Navigation />
        </TaskFlowProvider>
    );
}
