import { useState } from "react";
import { router } from "expo-router";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { QueryBoundary } from "@/components/feedback/States";
import { AppText, Card, Chip, FormField, ListRow } from "@/components/ui";
import { useExercises } from "../hooks/useGym";

const muscles = ["all", "legs", "glutes", "chest", "back", "shoulders", "core", "cardio"];
export function ExerciseLibraryScreen() {
  const [query, setQuery] = useState("");
  const [muscle, setMuscle] = useState("all");
  const exercises = useExercises({ query, muscle: muscle === "all" ? undefined : muscle, location: "any" });
  return <Screen edges={["top"]}><AppBar title="Exercise library" back /><ScrollScreen topInset={false}><FormField label="Search exercises" value={query} onChangeText={setQuery} placeholder="Push-up, squat, plank..." /><ScrollScreen style={{ flexDirection: "row", flexWrap: "wrap", padding: 0, paddingTop: 0 }} bottomInset={0} topInset={false} withTabBarInset={false}>{muscles.map((item) => <Chip key={item} label={item} selected={muscle === item} onPress={() => setMuscle(item)} />)}</ScrollScreen><QueryBoundary isLoading={exercises.isLoading} isError={exercises.isError} error={exercises.error} onRetry={() => void exercises.refetch()} emptyTitle="No exercise found" isEmpty={!exercises.data?.length}>{exercises.data?.map((exercise) => <Card key={exercise.id}><ListRow icon="fitness-outline" label={exercise.name_en} value={`${exercise.muscle_group} · ${exercise.equipment}`} onPress={() => router.push({ pathname: "/gym/exercises/[exerciseId]", params: { exerciseId: exercise.id } })} /><AppText variant="caption" color="textMuted">{exercise.description_en}</AppText></Card>)}</QueryBoundary></ScrollScreen></Screen>;
}
