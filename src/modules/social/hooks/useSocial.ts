import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/lib/auth/SessionProvider";
import { addKudos, createPost, listFeed } from "../repositories/social.repository";
export const socialKeys = { feed: ["social", "feed"] as const };
export function useFeed() { return useQuery({ queryKey: socialKeys.feed, queryFn: listFeed }); }
export function useCreatePost() {
  const { userId } = useSession();
  const client = useQueryClient();
  return useMutation({ mutationFn: async (body: string) => { if (!userId) throw new Error("not_authenticated"); return createPost(userId, body); }, onSuccess: () => void client.invalidateQueries({ queryKey: socialKeys.feed }) });
}
export function useKudos() {
  const { userId } = useSession();
  return useMutation({ mutationFn: async (postId: string) => { if (!userId) throw new Error("not_authenticated"); return addKudos(postId, userId); } });
}
