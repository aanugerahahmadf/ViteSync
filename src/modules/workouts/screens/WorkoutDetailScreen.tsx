import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card } from "@/components/ui";
import { useExercises } from "@/modules/gym/hooks/useGym";
import { buildWorkoutPlan } from "@/modules/gym/services/workout-plan.service";

export function WorkoutDetailScreen() {
  const { t } = useTranslation();
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const exercises = useExercises({ location: "home" });
  const [focus, minutesText] = (workoutId ?? "full_body-20").split("-");
  const minutes = Number(minutesText) || 20;
  const plan = buildWorkoutPlan(exercises.data ?? [], {
    durationMinutes: minutes,
    level: "beginner",
    location: "home",
    goal: focus?.replaceAll("_", " ") ?? "full body",
  });
  return (
    <Screen edges={["top"]}>
      <AppBar title={t("workouts:generator")} back />
      <ScrollScreen topInset={false}>
        <Card>
          <AppText variant="display">{plan.title}</AppText>
          <AppText color="textMuted">{plan.duration_minutes} min · {plan.level}</AppText>
          <Button label={t("workouts:startGuided")} onPress={() => router.push({ pathname: "/workouts/player/[sessionId]", params: { sessionId: workoutId ?? "new" } })} />
        </Card>
        {plan.blocks.map((block) => (
          <Card key={block.kind}>
            <AppText variant="heading">{block.title} · {block.duration_minutes} min</AppText>
            {block.exercises.length === 0 ? (
              <AppText color="textMuted">{t(`workouts:${block.kind}Guidance`)}</AppText>
            ) : block.exercises.map((item) => (
              <Card key={item.exercise.id}>
                <AppText variant="heading">{item.exercise.name_id}</AppText>
                <AppText color="textMuted">{item.sets} set · {item.reps ?? item.work_seconds} · rest {item.rest_seconds}s</AppText>
                {item.coaching_cues.map((cue) => <AppText key={cue} color="textMuted">• {cue}</AppText>)}
              </Card>
            ))}
          </Card>
        ))}
        <Card>
          <AppText variant="heading">{t("workouts:safety")}</AppText>
          {plan.safety_notes.map((note) => <AppText key={note} color="textMuted">• {note}</AppText>)}
        </Card>
      </ScrollScreen>
    </Screen>
  );
}
