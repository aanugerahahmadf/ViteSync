import { useState } from "react";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";
import { AppBar, Screen, ScrollScreen } from "@/components/layout/Screen";
import { QueryBoundary } from "@/components/feedback/States";
import { AppText, Button, Card, Chip, FormField } from "@/components/ui";
import { useCreateGoal, useDeleteGoal, useGoals } from "../hooks/useGoals";
import { GOAL_KINDS, GOAL_UNITS, type GoalKind } from "../types/goal.types";

export function GoalsScreen() {
  const { t } = useTranslation();
  const query = useGoals();
  const remove = useDeleteGoal();
  return (
    <Screen edges={["top"]}>
      <AppBar title={t("goals:title")} back right={<Button label={t("common:add")} onPress={() => router.push("/goals/new")} fullWidth={false} />} />
      <ScrollScreen topInset={false}>
        <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => void query.refetch()} emptyTitle={t("goals:empty")} emptyMessage={t("goals:emptyHint")} isEmpty={!query.data?.length}>
          {query.data?.map((goal) => (
            <Card key={goal.id}>
              <AppText variant="heading">{goal.kind.replaceAll("_", " ")}</AppText>
              <AppText color="textMuted">{goal.target} {GOAL_UNITS[goal.kind]} · {goal.period}</AppText>
              <Button label={t("common:delete")} variant="ghost" onPress={() => void remove.mutateAsync(goal.id).catch(() => Alert.alert(t("common:errorTitle"), t("goals:saveFailed")))} />
            </Card>
          ))}
        </QueryBoundary>
      </ScrollScreen>
    </Screen>
  );
}

export function NewGoalScreen() {
  const { t } = useTranslation();
  const create = useCreateGoal();
  const [kind, setKind] = useState<GoalKind>("weekly_distance");
  const [target, setTarget] = useState("");
  async function save() {
    const value = Number(target);
    if (!Number.isFinite(value) || value <= 0) return;
    try {
      await create.mutateAsync({ kind, target: kind === "weekly_distance" ? value * 1000 : value, period: kind === "daily_steps" ? "daily" : "weekly" });
      router.back();
    } catch {
      Alert.alert(t("common:errorTitle"), t("goals:saveFailed"));
    }
  }
  return <Screen edges={["top"]}><AppBar title={t("goals:create")} back /><ScrollScreen topInset={false}><Card><AppText variant="heading">{t("goals:kind")}</AppText>{GOAL_KINDS.map((item) => <Chip key={item} label={item.replaceAll("_", " ")} selected={kind === item} onPress={() => setKind(item)} />)}<FormField label={`${t("goals:target")} (${GOAL_UNITS[kind]})`} value={target} onChangeText={setTarget} keyboardType="decimal-pad" /><Button label={t("goals:save")} onPress={() => void save()} loading={create.isPending} /></Card></ScrollScreen></Screen>;
}
