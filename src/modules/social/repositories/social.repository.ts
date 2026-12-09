import { getSupabase } from "@/lib/supabase";

export type FeedPost = { id: string; user_id: string; body: string; activity_id: string | null; visibility: string; created_at: string };

export async function listFeed(): Promise<FeedPost[]> {
  const { data, error } = await getSupabase().from("posts").select("id,user_id,body,activity_id,visibility,created_at").order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error(error.message);
  return (data ?? []) as FeedPost[];
}

export async function createPost(userId: string, body: string, visibility: "public" | "followers" | "private" = "public"): Promise<FeedPost> {
  const { data, error } = await getSupabase().from("posts").insert({ user_id: userId, body: body.trim(), visibility }).select("id,user_id,body,activity_id,visibility,created_at").single();
  if (error) throw new Error(error.message);
  return data as FeedPost;
}

export async function addKudos(postId: string, userId: string): Promise<void> {
  const { error } = await getSupabase().from("post_kudos").upsert({ post_id: postId, user_id: userId });
  if (error) throw new Error(error.message);
}
