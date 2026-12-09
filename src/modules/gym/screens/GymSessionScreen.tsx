import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card, FormField } from "@/components/ui";
import { useExercises, useStartWorkout, useWorkoutLogger } from "../hooks/useGym";

export function StartSessionScreen() {
  const [name, setName] = useState("Strength session");
  const start = useStartWorkout();
  return <><AppBar title="Start strength session" back /><ScrollScreen><Card><AppText variant="heading">Name your session</AppText><FormField label="Session name" value={name} onChangeText={setName} /><Button label="Start logging" loading={start.isPending} onPress={() => void start.mutateAsync(name).then((id) => router.replace({ pathname: "/gym/sessions/[sessionId]", params: { sessionId: id } }))} /></Card></ScrollScreen></>;
}

export function GymSessionScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const exercises = useExercises({ location: "any" });
  const logger = useWorkoutLogger(sessionId);
  const [setIndex, setSetIndex] = useState(1);
  const [reps, setReps] = useState("10");
  const [weight, setWeight] = useState("0");
  const exercise = exercises.data?.[0];
  async function saveSet() {
    if (!exercise) return;
    await logger.logSet.mutateAsync({ exercise_id: exercise.id, set_index: setIndex, reps: Number(reps), weight_kg: Number(weight) });
    setSetIndex((value) => value + 1);
  }
  return <><AppBar title="Active session" subtitle={exercise?.name_en ?? "Loading exercise"} /><ScrollScreen><Card><AppText variant="heading">Set {setIndex}</AppText><AppText color="textMuted">Log a controlled set. Increase load only when form and range stay consistent.</AppText><FormField label="Reps" value={reps} onChangeText={setReps} keyboardType="number-pad" /><FormField label="Weight (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" /><Button label="Save set" loading={logger.logSet.isPending} onPress={() => void saveSet()} /></Card><Card><AppText variant="heading">Session guidance</AppText><AppText color="textMuted">Rest 60–120 seconds between working sets. Use RPE 7–8 for most sets and leave a few good reps in reserve.</AppText></Card><Button label="Finish session" variant="secondary" loading={logger.finish.isPending} onPress={() => void logger.finish.mutateAsync().then(() => router.replace("/gym"))} /></ScrollScreen></>;
}
