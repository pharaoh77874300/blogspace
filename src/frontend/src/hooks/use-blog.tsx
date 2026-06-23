import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  ActivityEvent,
  AddCommentInput,
  AdminStats,
  AssignRoleInput,
  BlogPostPublic,
  Comment,
  CommentId,
  CreatePostInput,
  ListPostsFilter,
  PostId,
  UpdatePostInput,
  UserId,
  UserProfile,
} from "../types";
import { type BulkAction, PostRole } from "../types";

// ─── Posts ────────────────────────────────────────────────────────────────────

export function usePosts(
  filter: Partial<ListPostsFilter> = {},
): UseQueryResult<BlogPostPublic[]> {
  const { actor, isFetching } = useActor(createActor);
  const defaultFilter: ListPostsFilter = {
    page: BigInt(0),
    pageSize: BigInt(200),
    sortBy: "newest" as ListPostsFilter["sortBy"],
    ...filter,
  };
  return useQuery<BlogPostPublic[]>({
    queryKey: ["posts", defaultFilter],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPosts(defaultFilter);
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePost(
  id: PostId | null,
): UseQueryResult<BlogPostPublic | null> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<BlogPostPublic | null>({
    queryKey: ["post", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getPost(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useCreatePost() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreatePostInput) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createPost(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}

export function useUpdatePost() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: PostId; input: UpdatePostInput }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updatePost(id, input);
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["post", vars.id.toString()] });
    },
  });
}

export function useDeletePost() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: PostId) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deletePost(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}

export function usePublishPost() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: PostId) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.publishPost(id);
    },
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["post", id.toString()] });
    },
  });
}

export function useBulkPostAction() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      ids,
      action,
    }: { ids: PostId[]; action: BulkAction }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.bulkPostAction(ids, action);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}

// ─── Comments ─────────────────────────────────────────────────────────────────

export function useComments(postId: PostId | null): UseQueryResult<Comment[]> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Comment[]>({
    queryKey: ["comments", postId?.toString()],
    queryFn: async () => {
      if (!actor || postId === null) return [];
      return actor.listComments(postId);
    },
    enabled: !!actor && !isFetching && postId !== null,
  });
}

export function useAddComment() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AddCommentInput) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.addComment(input);
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["comments", vars.postId.toString()] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });
}

export function useDeleteComment() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (commentId: CommentId) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteComment(commentId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-comments"] });
      qc.invalidateQueries({ queryKey: ["comments"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });
}

// ─── All comments (admin) ─────────────────────────────────────────────────────

export interface CommentWithPost extends Comment {
  postTitle: string;
}

export function useAllComments(): UseQueryResult<CommentWithPost[]> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<CommentWithPost[]>({
    queryKey: ["all-comments"],
    queryFn: async () => {
      if (!actor) return [];
      const posts = await actor.listPosts({
        page: BigInt(0),
        pageSize: BigInt(200),
        sortBy: "newest" as ListPostsFilter["sortBy"],
      });
      const results = await Promise.all(
        posts.map(async (post) => {
          const comments = await actor.listComments(post.id);
          return comments.map((c) => ({ ...c, postTitle: post.title }));
        }),
      );
      return results.flat().sort((a, b) => Number(b.createdAt - a.createdAt));
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

// ─── Unread comment badge ─────────────────────────────────────────────────────

const LAST_SEEN_KEY = "blogspace_admin_last_seen_comment_count";

function getLastSeenCount(): number {
  try {
    return Number.parseInt(localStorage.getItem(LAST_SEEN_KEY) ?? "0", 10) || 0;
  } catch {
    return 0;
  }
}

export function saveSeenCommentCount(count: number): void {
  try {
    localStorage.setItem(LAST_SEEN_KEY, String(count));
  } catch {
    // ignore
  }
}

/**
 * Returns the number of new comments since the admin last visited /admin.
 * Capped at 99 for display purposes.
 */
export function useUnreadCommentCount(): number {
  const { data: comments = [] } = useAllComments();
  const total = comments.length;
  const lastSeen = getLastSeenCount();
  const unread = Math.max(0, total - lastSeen);
  return Math.min(unread, 99);
}

/**
 * Call this when the admin navigates to /admin to clear the badge.
 */
export function useMarkCommentsAsSeen(): () => void {
  const { data: comments = [] } = useAllComments();
  return () => {
    saveSeenCommentCount(comments.length);
  };
}

// ─── Likes ────────────────────────────────────────────────────────────────────

export function useToggleLike() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (postId: PostId) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.toggleLike(postId);
    },
    onSuccess: (_data, postId) => {
      qc.invalidateQueries({ queryKey: ["post", postId.toString()] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

// ─── User Profiles ────────────────────────────────────────────────────────────

export function useUserProfile(
  userId: UserId | null,
): UseQueryResult<UserProfile | null> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile", userId?.toText()],
    queryFn: async () => {
      if (!actor || !userId) return null;
      return actor.getUserProfile(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useCallerProfile(): UseQueryResult<UserProfile | null> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<UserProfile | null>({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveProfile() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["callerProfile"] }),
  });
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export function useListUsers(): UseQueryResult<[UserId, UserProfile][]> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<[UserId, UserProfile][]>({
    queryKey: ["users"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAssignRole() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AssignRoleInput) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.assignRole(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useIsAdmin(): UseQueryResult<boolean> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminStats(): UseQueryResult<AdminStats> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AdminStats>({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      if (!actor) {
        return {
          totalPosts: BigInt(0),
          publishedPosts: BigInt(0),
          draftPosts: BigInt(0),
          totalUsers: BigInt(0),
          totalComments: BigInt(0),
        };
      }
      return actor.getAdminStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActivityFeed(): UseQueryResult<ActivityEvent[]> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ActivityEvent[]>({
    queryKey: ["activity-feed"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActivityFeed();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

// ─── All notifications (admin inbox) ─────────────────────────────────────────

/**
 * Fetches the full notification history via getAllNotifications().
 * Gracefully falls back to an empty array if the backend method isn't yet available.
 */
export function useAllNotifications(): UseQueryResult<ActivityEvent[]> {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ActivityEvent[]>({
    queryKey: ["all-notifications"],
    queryFn: async () => {
      if (!actor) return [];
      // getAllNotifications is a new backend method — handle gracefully if absent
      const backendActor = actor as typeof actor & {
        getAllNotifications?: () => Promise<ActivityEvent[]>;
      };
      if (typeof backendActor.getAllNotifications !== "function") return [];
      try {
        return await backendActor.getAllNotifications();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

// ─── Role badge helper ────────────────────────────────────────────────────────
