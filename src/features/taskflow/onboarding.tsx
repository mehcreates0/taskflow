import React, { useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { ArrowRight, ShieldCheck } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTaskFlow } from "./theme";
import { Action, Brand, Card, Orbit, s, Txt } from "./ui";
const steps = [
    {
        tag: "A LITTLE CLARITY. A LOT OF POSSIBILITY.",
        title: "Find your focus.\nFeel your flow.",
        body: "Turn the things on your mind into small, achievable steps. A calmer, more intentional day starts here.",
    },
    {
        tag: "MAKE SPACE FOR WHAT MATTERS",
        title: "Your day,\nyour priorities.",
        body: "Give every task a home. Organize by category, set a due date, and keep your next important step in view.",
    },
    {
        tag: "SMALL STEPS ADD UP",
        title: "See progress.\nBuild momentum.",
        body: "Celebrate what you finish with a clear view of your progress. Everything stays on your device, ready when you are.",
    },
];
export function Onboarding() {
    const { colors, save } = useTaskFlow();
    const { width, height } = useWindowDimensions();
    const compact = width < 600 || height < 760;
    const [step, setStep] = useState(0);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const finish = async () => {
        setBusy(true);
        try {
            await save({ onboarded: true });
        } catch {
            setError("Unable to save. Please try again.");
        } finally {
            setBusy(false);
        }
    };
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
            <ScrollView
                contentContainerStyle={{
                    flexGrow: 1,
                    padding: compact ? 20 : 28,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: compact ? 16 : 28,
                }}
            >
                <View style={s.row}>
                    <Brand />
                    <Txt size={25} weight="800">
                        TaskFlow
                    </Txt>
                </View>
                <Card
                    style={{
                        maxWidth: 580,
                        width: "100%",
                        padding: compact ? 20 : 32,
                        alignItems: "center",
                        gap: compact ? 14 : 24,
                    }}
                >
                    <Orbit width={compact ? 180 : 240} />
                    <Txt
                        size={compact ? 10 : 11}
                        weight="700"
                        style={{
                            color: colors.purple,
                            letterSpacing: compact ? 1 : 1.5,
                            textAlign: "center",
                        }}
                    >
                        {steps[step].tag}
                    </Txt>
                    <Txt
                        size={compact ? 30 : 38}
                        weight="800"
                        style={{ textAlign: "center", letterSpacing: -1.5 }}
                    >
                        {steps[step].title}
                    </Txt>
                    <Txt
                        muted
                        size={compact ? 14 : 16}
                        style={{ textAlign: "center", maxWidth: 410 }}
                    >
                        {steps[step].body}
                    </Txt>
                    <View style={s.row}>
                        {steps.map((_, i) => (
                            <View
                                key={i}
                                style={{
                                    width: i === step ? 26 : 7,
                                    height: 7,
                                    borderRadius: 8,
                                    backgroundColor: i === step ? colors.purple : colors.line,
                                }}
                            />
                        ))}
                    </View>
                    <Action
                        label={
                            busy ? "Getting ready…" : step === 2 ? "Let’s get started" : "Continue"
                        }
                        disabled={busy}
                        onPress={() => (step === 2 ? void finish() : setStep(step + 1))}
                        style={{ alignSelf: "stretch" }}
                        icon={<ArrowRight size={18} color={colors.onPurple} />}
                    />
                    <Action
                        label="Skip introduction"
                        kind="ghost"
                        disabled={busy}
                        onPress={() => void finish()}
                    />
                    {!!error && <Txt style={{ color: colors.danger }}>{error}</Txt>}
                </Card>
                <View style={s.row}>
                    <ShieldCheck size={16} color={colors.muted} />
                    <Txt muted size={12}>
                        Offline by design. Entirely yours.
                    </Txt>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
