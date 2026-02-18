import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth";
import type { Friendship, Profile } from "@/types";

export function useFriendships() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ["friendships", user?.id],
    queryFn: async (): Promise<Friendship[]> => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("friendships")
        .select("*")
        .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`);
      if (error) throw error;
      return (data ?? []) as Friendship[];
    },
    enabled: !!user?.id,
  });
}

export function useFriendsList() {
  const user = useAuthStore((s) => s.user);
  const { data: friendships } = useFriendships();
  const friendIds = (friendships ?? [])
    .filter((f) => f.status === "accepted")
    .map((f) => (f.user_id === user?.id ? f.friend_id : f.user_id));

  return useQuery({
    queryKey: ["friendsProfiles", friendIds],
    queryFn: async (): Promise<Profile[]> => {
      if (friendIds.length === 0) return [];
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .in("id", friendIds);
      if (error) throw error;
      return (data ?? []) as Profile[];
    },
    enabled: !!user?.id && friendIds.length > 0,
  });
}

export function usePendingRequests() {
  const user = useAuthStore((s) => s.user);
  const { data: friendships } = useFriendships();
  const pending = (friendships ?? []).filter(
    (f) => f.friend_id === user?.id && f.status === "pending"
  );
  const requesterIds = pending.map((f) => f.user_id);

  return useQuery({
    queryKey: ["pendingRequesters", requesterIds],
    queryFn: async (): Promise<Profile[]> => {
      if (requesterIds.length === 0) return [];
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .in("id", requesterIds);
      if (error) throw error;
      return (data ?? []) as Profile[];
    },
    enabled: !!user?.id && requesterIds.length > 0,
  });
}

export function useSendFriendRequest() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: async (friendId: string) => {
      if (!user) throw new Error("Not authenticated");
      if (friendId === user.id) throw new Error("Cannot add yourself");
      const { error } = await supabase.from("friendships").insert({
        user_id: user.id,
        friend_id: friendId,
        status: "pending",
      } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friendships", user?.id] });
    },
  });
}

export function useAcceptFriendRequest() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: async (friendshipId: string) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("friendships")
        .update({ status: "accepted" } as never)
        .eq("id", friendshipId)
        .eq("friend_id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friendships", user?.id] });
    },
  });
}

export function useSearchByEmail() {
  const user = useAuthStore((s) => s.user);
  return useMutation({
    mutationFn: async (email: string): Promise<Profile | null> => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .ilike("email", email.trim())
        .neq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
  });
}
