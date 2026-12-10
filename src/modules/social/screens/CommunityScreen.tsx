import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";
import { AppBar, Screen, ScrollScreen } from "@/components/layout/Screen";
import { EmptyState, QueryBoundary } from "@/components/feedback/States";
import { AppText, Button, Card, FormField, ListRow } from "@/components/ui";
import { useCreatePost, useFeed, useKudos } from "../hooks/useSocial";

export function CommunityScreen() {
  const { t } = useTranslation();
  const feed = useFeed();
  const kudos = useKudos();
  return <Screen edges={["top"]}><AppBar title={t("social:title")} right={<Button label={t("social:post")} onPress={() => router.push("/community/compose")} fullWidth={false} />} /><ScrollScreen withTabBarInset topInset={false} refreshing={feed.isRefetching} onRefresh={() => void feed.refetch()}><QueryBoundary isLoading={feed.isLoading} isError={feed.isError} error={feed.error} onRetry={() => void feed.refetch()} emptyTitle={t("social:empty")} emptyMessage={t("social:emptyHint")} isEmpty={!feed.data?.length} emptyIcon="people-outline">{feed.data?.map((post) => <Card key={post.id}><AppText variant="caption" color="textMuted">{new Date(post.created_at).toLocaleDateString()} · {post.visibility}</AppText><AppText variant="body">{post.body}</AppText><ListRow icon="heart-outline" label={t("social:giveKudos")} onPress={() => void kudos.mutateAsync(post.id)} /></Card>)}</QueryBoundary></ScrollScreen></Screen>;
}
export function ComposeScreen() {
  const { t } = useTranslation();
  const [body, setBody] = useState("");
  const create = useCreatePost();
  async function publish() {
    try {
      await create.mutateAsync(body);
      router.back();
    } catch {
      Alert.alert(t("common:errorTitle"), t("social:postFailed"));
    }
  }
  return <Screen edges={["top"]}><AppBar title={t("social:newPost")} back /><ScrollScreen topInset={false}><Card><AppText variant="heading">{t("social:shareProgress")}</AppText><FormField label={t("social:post")} value={body} onChangeText={setBody} multiline placeholder={t("social:placeholder")} /><Button label={t("social:publish")} loading={create.isPending} disabled={!body.trim()} onPress={() => void publish()} /></Card></ScrollScreen></Screen>;
}
export function CommunityPostScreen() { const { t } = useTranslation(); return <Screen edges={["top"]}><AppBar title={t("social:post")} back /><ScrollScreen topInset={false}><EmptyState title={t("social:postUnavailable")} message={t("social:postUnavailableBody")} /></ScrollScreen></Screen>; }
