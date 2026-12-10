import { router } from "expo-router";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card } from "@/components/ui";
const plans = [{ id: "starter", name: "20-minute full body", detail: "Beginner · no equipment · strength" }, { id: "core", name: "Core & mobility", detail: "Beginner · mat · 15 minutes" }, { id: "hiit", name: "Low-impact cardio", detail: "Intermediate · no equipment · 25 minutes" }];
export function WorkoutDiscoverScreen() { return <Screen edges={["top"]}><AppBar title="Discover workouts" back /><ScrollScreen topInset={false}>{plans.map((plan) => <Card key={plan.id}><AppText variant="heading">{plan.name}</AppText><AppText color="textMuted">{plan.detail}</AppText><Button label="View workout" onPress={() => router.push({ pathname: "/workouts/[workoutId]", params: { workoutId: plan.id } })} /></Card>)}</ScrollScreen></Screen>; }
