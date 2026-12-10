import { useLocalSearchParams } from "expo-router";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Card } from "@/components/ui";
import { useExercises } from "../hooks/useGym";
export function ExerciseDetailScreen() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const query = useExercises();
  const exercise = query.data?.find((item) => item.id === exerciseId);
  return <Screen edges={["top"]}><AppBar title={exercise?.name_en ?? "Exercise"} back /><ScrollScreen topInset={false}>{exercise ? <><Card><AppText variant="heading">{exercise.name_en}</AppText><AppText color="textMuted">{exercise.muscle_group} · {exercise.equipment} · {exercise.level}</AppText><AppText>{exercise.description_en}</AppText></Card><Card><AppText variant="heading">How to do it</AppText>{exercise.instructions.map((step, index) => <AppText key={step}>{index + 1}. {step}</AppText>)}</Card><Card><AppText variant="heading">Safety</AppText><AppText color="textMuted">{exercise.safety_notes || "Use a controlled range of motion. Stop if you feel sharp pain."}</AppText></Card></> : <AppText color="textMuted">Exercise unavailable.</AppText>}</ScrollScreen></Screen>;
}
