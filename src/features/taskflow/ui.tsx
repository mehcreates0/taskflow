import React from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    type TextInputProps,
    type ViewStyle,
} from "react-native";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import { useTaskFlow } from "./theme";
export function Brand({ size = 40 }: { size?: number }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel="TaskFlow logo">
            <Rect width="48" height="48" rx="15" fill="#6D42D8" />
            <Path
                d="M13 25l7 7 15-17"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
            <Path d="M14 15h10" stroke="#C5AFF8" strokeWidth="3" strokeLinecap="round" />
        </Svg>
    );
}
export function Orbit({ width = 240 }: { width?: number }) {
    return (
        <Svg
            width={width}
            height={(width * 200) / 240}
            viewBox="0 0 240 200"
            accessibilityLabel="Original TaskFlow task card illustration"
        >
            <Circle cx="120" cy="100" r="85" fill="#EAE0FC" />
            <Circle cx="120" cy="100" r="66" fill="none" stroke="#D0BAF4" strokeDasharray="5 7" />
            <Rect
                x="50"
                y="46"
                width="140"
                height="112"
                rx="20"
                fill="white"
                transform="rotate(-8 120 100)"
            />
            <Rect x="77" y="69" width="21" height="21" rx="7" fill="#6D42D8" />
            <Path d="M82 79l4 4 7-9" stroke="white" strokeWidth="2" fill="none" />
            <Path
                d="M110 76h46M110 85h30M80 109h76M80 123h58"
                stroke="#D4C4EF"
                strokeWidth="6"
                strokeLinecap="round"
            />
            <Circle cx="186" cy="139" r="22" fill="#6D42D8" />
            <Path d="M176 139h20M186 129v20" stroke="white" strokeWidth="3" strokeLinecap="round" />
        </Svg>
    );
}
export function Txt({
    children,
    muted = false,
    size = 15,
    weight = "400",
    style,
}: {
    children: React.ReactNode;
    muted?: boolean;
    size?: number;
    weight?: "400" | "500" | "600" | "700" | "800";
    style?: any;
}) {
    const { colors } = useTaskFlow();
    return (
        <Text
            style={[
                {
                    color: muted ? colors.muted : colors.ink,
                    fontSize: size,
                    fontWeight: weight,
                    lineHeight: size * 1.45,
                },
                style,
            ]}
        >
            {children}
        </Text>
    );
}
export function Action({
    label,
    onPress,
    icon,
    kind = "primary",
    disabled = false,
    style,
}: {
    label: string;
    onPress: () => void;
    icon?: React.ReactNode;
    kind?: "primary" | "soft" | "ghost" | "danger";
    disabled?: boolean;
    style?: ViewStyle;
}) {
    const { colors } = useTaskFlow();
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [
                s.button,
                {
                    backgroundColor:
                        kind === "primary"
                            ? colors.purple
                            : kind === "soft"
                              ? colors.soft
                              : kind === "danger"
                                ? colors.danger
                                : "transparent",
                    opacity: disabled ? 0.45 : pressed ? 0.78 : 1,
                },
                style,
            ]}
        >
            {icon}
            <Text
                style={{
                    fontSize: 14,
                    fontWeight: "600",
                    color:
                        kind === "primary"
                            ? colors.onPurple
                            : kind === "danger"
                              ? "white"
                              : colors.ink,
                }}
            >
                {label}
            </Text>
        </Pressable>
    );
}
export function Chip({
    label,
    selected,
    onPress,
}: {
    label: string;
    selected: boolean;
    onPress: () => void;
}) {
    const { colors } = useTaskFlow();
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={onPress}
            style={({ pressed }) => [
                s.chip,
                {
                    borderColor: selected ? colors.purple : colors.line,
                    backgroundColor: selected ? colors.soft : colors.card,
                    opacity: pressed ? 0.7 : 1,
                },
            ]}
        >
            <Txt
                size={13}
                weight={selected ? "700" : "500"}
                style={{ color: selected ? colors.purple : colors.muted }}
            >
                {label}
            </Txt>
        </Pressable>
    );
}
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
    const { colors } = useTaskFlow();
    return (
        <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.line }, style]}>
            {children}
        </View>
    );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
    const { colors } = useTaskFlow();
    return (
        <View style={{ gap: 8 }}>
            <Txt size={13} weight="600">
                {label}
            </Txt>
            <TextInput
                accessibilityLabel={label}
                placeholderTextColor={colors.muted}
                {...props}
                style={[
                    s.field,
                    { color: colors.ink, borderColor: colors.line, backgroundColor: colors.bg },
                    props.style,
                ]}
            />
        </View>
    );
}
export function Progress({ value }: { value: number }) {
    const { colors } = useTaskFlow();
    return (
        <View
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: value }}
            style={{ height: 7, borderRadius: 8, backgroundColor: colors.soft, overflow: "hidden" }}
        >
            <View
                style={{
                    width: (value + "%") as any,
                    height: 7,
                    borderRadius: 8,
                    backgroundColor: colors.purple,
                }}
            />
        </View>
    );
}
export const s = StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center", gap: 12 },
    wrap: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
    button: {
        minHeight: 46,
        borderRadius: 14,
        paddingHorizontal: 18,
        paddingVertical: 12,
        flexDirection: "row",
        gap: 8,
        alignItems: "center",
        justifyContent: "center",
    },
    chip: {
        minHeight: 44,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 11,
        justifyContent: "center",
    },
    card: { borderWidth: 1, borderRadius: 22, padding: 22, gap: 16 },
    field: {
        borderWidth: 1,
        borderRadius: 13,
        paddingHorizontal: 15,
        paddingVertical: 13,
        minHeight: 48,
        fontSize: 15,
    },
    heading: { fontSize: 28, fontWeight: "700", letterSpacing: -0.8 },
    section: { gap: 18 },
    between: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
    },
});
