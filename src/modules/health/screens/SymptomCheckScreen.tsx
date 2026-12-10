import { useState } from "react";
import { Alert, View } from "react-native";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card, Chip, FormField } from "@/components/ui";
import { useCreateSymptom, useSymptoms } from "../hooks/useSymptoms";
import { SYMPTOMS, triageSymptom, type SymptomCode } from "../types/symptom.types";

export function SymptomCheckScreen() {
  const { t } = useTranslation();
  const [symptom, setSymptom] = useState<SymptomCode>("fatigue");
  const [severity, setSeverity] = useState(3);
  const [notes, setNotes] = useState("");
  const history = useSymptoms();
  const create = useCreateSymptom();
  const triage = triageSymptom(symptom, severity);

  async function save() {
    try {
      await create.mutateAsync({ symptom, severity, triage, notes });
      if (triage === "emergency") {
        Alert.alert(t("health:emergencyTitle"), t("health:emergencyBody"));
      } else {
        router.back();
      }
    } catch {
      Alert.alert(t("common:errorTitle"), t("health:symptomSaveFailed"));
    }
  }

  return (
    <Screen edges={["top"]}>
      <AppBar title={t("health:symptomTitle")} back />
      <ScrollScreen topInset={false}>
        <Card>
          <AppText variant="heading">{t("health:symptomDisclaimerTitle")}</AppText>
          <AppText color="textMuted">{t("health:symptomDisclaimerBody")}</AppText>
        </Card>
        <Card>
          <AppText variant="heading">{t("health:selectSymptom")}</AppText>
          <View style={{ gap: 8 }}>
            {SYMPTOMS.map((item) => (
              <Chip key={item} label={t(`health:symptoms.${item}`)} selected={symptom === item} onPress={() => setSymptom(item)} />
            ))}
          </View>
          <FormField label={t("health:severity")} value={String(severity)} onChangeText={(value) => setSeverity(Math.max(1, Math.min(10, Number(value) || 1)))} keyboardType="number-pad" />
          <FormField label={t("health:notes")} value={notes} onChangeText={setNotes} multiline placeholder={t("health:notesPlaceholder")} />
          <AppText color="textMuted">{t(`health:triage.${triage}`)}</AppText>
          <Button label={t("health:saveSymptom")} onPress={() => void save()} loading={create.isPending} />
        </Card>
        <AppText variant="heading">{t("health:symptomHistory")}</AppText>
        {history.data?.slice(0, 10).map((item) => (
          <Card key={item.id}>
            <AppText variant="heading">{t(`health:symptoms.${item.symptom_code}`)}</AppText>
            <AppText color="textMuted">{t("health:severityValue", { value: item.severity })} · {t(`health:triage.${item.triage_level}`)}</AppText>
          </Card>
        ))}
      </ScrollScreen>
    </Screen>
  );
}
