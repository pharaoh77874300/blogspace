// Re-export types from backend.ts
export type {
  BlogPostPublic,
  Comment,
  UserProfile,
  CreatePostInput,
  UpdatePostInput,
  AddCommentInput,
  ListPostsFilter,
  AssignRoleInput,
  PostId,
  CommentId,
  UserId,
  Timestamp,
  AdminStats,
  ActivityEvent,
} from "../backend";

// Re-export value enums and classes from backend.ts
export {
  PostRole,
  PostStatus,
  BulkAction,
  UserRole,
  Variant_newest_mostLiked_oldest_mostViewed,
  ExternalBlob,
} from "../backend";

export type { AuthState } from "./auth";
