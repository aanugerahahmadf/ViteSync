import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppBar, Screen, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card, FormField } from "@/components/ui";
import { useExercises, useStartWorkout, useWorkoutLogger } from "../hooks/useGym";

export function StartSessionScreen() {
  const { t } = useTranslation();
  const [name, setName] = useState("Strength session");
  const start = useStartWorkout();
  return <Screen edges={["top"]}><AppBar title={t("gym:startTitle")} back /><ScrollScreen topInset={false}><Card><AppText variant="heading">{t("gym:nameSession")}</AppText><FormField label={t("gym:sessionName")} value={name} onChangeText={setName} /><Button label={t("gym:startLogging")} loading={start.isPending} onPress={() => void start.mutateAsync(name).then((id) => router.replace({ pathname: "/gym/sessions/[sessionId]", params: { sessionId: id } }))} /></Card></ScrollScreen></Screen>;
}

export function GymSessionScreen() {
  const { t } = useTranslation();
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const exercises = useExercises({ location: "any" });
  const logger = useWorkoutLogger(sessionId);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [setIndex, setSetIndex] = useState(1);
  const [reps, setReps] = useState("10");
  const [weight, setWeight] = useState("0");
  const [rpe, setRpe] = useState("7");
  const [restSeconds, setRestSeconds] = useState(90);
  const exercise = exercises.data?.[exerciseIndex];

  useEffect(() => {
    if (restSeconds <= 0) return;
    const timer = setInterval(() => setRestSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [restSeconds]);

  async function saveSet() {
    if (!exercise) return;
    const parsedReps = Number(reps);
    const parsedWeight = Number(weight);
    const parsedRpe = Number(rpe);
    if (!Number.isInteger(parsedReps) || parsedReps < 1 || parsedReps > 1_000) return;
    if (!Number.isFinite(parsedWeight) || parsedWeight < 0 || parsedWeight > 1_000) return;
    if (!Number.isFinite(parsedRpe) || parsedRpe < 1 || parsedRpe > 10) return;
    await logger.logSet.mutateAsync({ exercise_id: exercise.id, set_index: setIndex, reps: parsedReps, weight_kg: parsedWeight, rpe: parsedRpe });
    setSetIndex((value) => value + 1);
    setRestSeconds(90);
  }
  return <Screen edges={["top"]}><AppBar title={t("gym:activeSession")} subtitle={exercise?.name_id ?? t("common:loading")} /><ScrollScreen topInset={false}><Card><AppText variant="heading">{t("gym:exerciseProgress", { current: exerciseIndex + 1, total: exercises.data?.length ?? 0 })}</AppText><AppText variant="heading">{exercise?.name_id ?? t("common:loading")}</AppText><AppText color="textMuted">{exercise?.safety_notes}</AppText><FormField label={t("gym:setNumber")} value={String(setIndex)} onChangeText={(value) => setSetIndex(Math.max(1, Number(value) || 1))} keyboardType="number-pad" /><FormField label={t("gym:reps")} value={reps} onChangeText={setReps} keyboardType="number-pad" /><FormField label={t("gym:weight")} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" /><FormField label={t("gym:rpe")} value={rpe} onChangeText={setRpe} keyboardType="decimal-pad" /><Button label={t("gym:saveSet")} loading={logger.logSet.isPending} onPress={() => void saveSet()} /></Card><Card><AppText variant="heading">{t("gym:restTimer")}</AppText><AppText variant="display" align="center">{restSeconds}s</AppText><Button label={t("gym:addRest")} variant="secondary" onPress={() => setRestSeconds((value) => value + 30)} /></Card><Card><AppText variant="heading">{t("gym:sessionGuidance")}</AppText><AppText color="textMuted">{t("gym:guidanceBody")}</AppText></Card><Button label={t("gym:nextExercise")} variant="secondary" disabled={!exercises.data?.length || exerciseIndex >= (exercises.data?.length ?? 1) - 1} onPress={() => { setExerciseIndex((value) => value + 1); setSetIndex(1); setRestSeconds(0); }} /><Button label={t("gym:finishSession")} variant="secondary" loading={logger.finish.isPending} onPress={() => void logger.finish.mutateAsync().then(() => router.replace("/gym"))} /></ScrollScreen></Screen>;
}
