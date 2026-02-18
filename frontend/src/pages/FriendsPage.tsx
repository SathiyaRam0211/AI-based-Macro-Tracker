import { useState } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth";
import {
  useFriendships,
  useFriendsList,
  usePendingRequests,
  useSendFriendRequest,
  useAcceptFriendRequest,
  useSearchByEmail,
} from "@/hooks/useFriends";
import { FriendsComparisonCard } from "@/components/social/FriendsComparisonCard";

export function FriendsPage() {
  const user = useAuthStore((s) => s.user);
  const [emailSearch, setEmailSearch] = useState("");
  const { data: friendships } = useFriendships();
  const { data: friends } = useFriendsList();
  const { data: pendingRequesters } = usePendingRequests();
  const sendRequest = useSendFriendRequest();
  const acceptRequest = useAcceptFriendRequest();
  const searchByEmail = useSearchByEmail();
  const [searchResult, setSearchResult] = useState<{ id: string; email: string; display_name: string | null } | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const pending = (friendships ?? []).filter(
    (f) => f.friend_id === user?.id && f.status === "pending"
  );

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearchError(null);
    setSearchResult(null);
    if (!emailSearch.trim()) return;
    try {
      const profile = await searchByEmail.mutateAsync(emailSearch.trim());
      if (profile) setSearchResult(profile);
      else setSearchError("No user found with that email.");
    } catch {
      setSearchError("Search failed.");
    }
  }

  function isAlreadyFriend(uid: string) {
    return (friendships ?? []).some(
      (f) =>
        f.status === "accepted" &&
        (f.user_id === uid || f.friend_id === uid)
    );
  }

  function hasPendingFromMe(uid: string) {
    return (friendships ?? []).some(
      (f) => f.user_id === user?.id && f.friend_id === uid && f.status === "pending"
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-semibold text-white mb-6"
      >
        Friends
      </motion.h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="rounded-2xl bg-surface-elevated border border-white/5 p-5 mb-6">
            <h3 className="text-sm font-semibold text-white mb-3">Add by email</h3>
            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <input
                type="email"
                value={emailSearch}
                onChange={(e) => setEmailSearch(e.target.value)}
                placeholder="friend@example.com"
                className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-primary"
              />
              <button
                type="submit"
                disabled={searchByEmail.isPending}
                className="px-4 py-2 rounded-lg bg-accent-primary text-white font-medium hover:bg-indigo-600 disabled:opacity-50"
              >
                Search
              </button>
            </form>
            {searchError && (
              <p className="text-sm text-red-400 mb-2">{searchError}</p>
            )}
            {searchResult && (
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-accent-primary flex items-center justify-center text-white text-sm font-medium">
                    {searchResult.display_name?.[0] ?? searchResult.email[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{searchResult.display_name ?? searchResult.email}</p>
                    <p className="text-xs text-gray-500">{searchResult.email}</p>
                  </div>
                </div>
                {isAlreadyFriend(searchResult.id) ? (
                  <span className="text-xs text-gray-400">Friends</span>
                ) : hasPendingFromMe(searchResult.id) ? (
                  <span className="text-xs text-amber-400">Request sent</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => sendRequest.mutate(searchResult.id)}
                    disabled={sendRequest.isPending}
                    className="text-sm text-accent-primary hover:underline disabled:opacity-50"
                  >
                    Send request
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-surface-elevated border border-white/5 p-5 mb-6">
            <h3 className="text-sm font-semibold text-white mb-3">Pending requests</h3>
            {pending.length > 0 ? (
              <ul className="space-y-2">
                {pending.map((fr) => {
                  const p = pendingRequesters?.find((pr) => pr.id === fr.user_id);
                  if (!p) return (
                    <li key={fr.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/5">
                      <span className="text-sm text-gray-400">Loading...</span>
                      <button
                        type="button"
                        onClick={() => acceptRequest.mutate(fr.id)}
                        disabled={acceptRequest.isPending}
                        className="text-sm text-accent-primary hover:underline disabled:opacity-50"
                      >
                        Accept
                      </button>
                    </li>
                  );
                  return (
                    <li
                      key={fr.id}
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/5"
                    >
                      <div className="flex items-center gap-3">
                        {p.avatar_url ? (
                          <img src={p.avatar_url} alt="" className="w-9 h-9 rounded-full object-cover" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-accent-primary flex items-center justify-center text-white text-sm font-medium">
                            {p.display_name?.[0] ?? p.email[0].toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium text-white">{p.display_name ?? p.email}</p>
                          <p className="text-xs text-gray-500">{p.email}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => acceptRequest.mutate(fr.id)}
                        disabled={acceptRequest.isPending}
                        className="text-sm text-accent-primary hover:underline disabled:opacity-50"
                      >
                        Accept
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No pending requests.</p>
            )}
          </div>

          <div className="rounded-2xl bg-surface-elevated border border-white/5 p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Your friends</h3>
            {friends?.length ? (
              <ul className="space-y-2">
                {friends.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-center gap-3 py-2 px-3 rounded-lg bg-white/5"
                  >
                    {f.avatar_url ? (
                      <img src={f.avatar_url} alt="" className="w-9 h-9 rounded-full object-cover" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-accent-primary flex items-center justify-center text-white text-sm font-medium">
                        {f.display_name?.[0] ?? f.email[0].toUpperCase()}
                      </div>
                    )}
                    <p className="text-sm font-medium text-white">{f.display_name ?? f.email}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">Add friends by email to see them here.</p>
            )}
          </div>
        </div>
        <div>
          <FriendsComparisonCard />
        </div>
      </div>
    </div>
  );
}
