import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface UpdatePostInput {
    status: PostStatus;
    title: string;
    content: string;
    tags: Array<string>;
    photos: Array<ExternalBlob>;
}
export interface BlogPostPublic {
    id: PostId;
    status: PostStatus;
    title: string;
    likeCount: bigint;
    content: string;
    authorId: string;
    createdAt: Timestamp;
    tags: Array<string>;
    updatedAt: Timestamp;
    viewCount: bigint;
    photos: Array<ExternalBlob>;
}
export type Timestamp = bigint;
export type CommentId = bigint;
export interface Comment {
    id: CommentId;
    content: string;
    parentCommentId?: CommentId;
    authorId: UserId;
    createdAt: Timestamp;
    postId: PostId;
}
export interface AssignRoleInput {
    role: PostRole;
    user: UserId;
}
export type PostId = bigint;
export interface CreatePostInput {
    status: PostStatus;
    title: string;
    content: string;
    tags: Array<string>;
    photos: Array<ExternalBlob>;
}
export interface AddCommentInput {
    content: string;
    parentCommentId?: CommentId;
    postId: PostId;
}
export type UserId = Principal;
export interface AdminStats {
    draftPosts: bigint;
    publishedPosts: bigint;
    totalUsers: bigint;
    totalPosts: bigint;
    totalComments: bigint;
}
export interface ActivityEvent {
    actorName: string;
    targetTitle: string;
    timestamp: bigint;
    eventType: string;
}
export interface ListPostsFilter {
    tag?: string;
    status?: PostStatus;
    sortBy: Variant_newest_mostLiked_oldest_mostViewed;
    page: bigint;
    pageSize: bigint;
    search?: string;
}
export interface UserProfile {
    displayName: string;
    joinedAt: Timestamp;
    role: PostRole;
}
export enum BulkAction {
    delete_ = "delete",
    unpublish = "unpublish",
    publish = "publish"
}
export enum PostRole {
    admin = "admin",
    owner = "owner",
    viewer = "viewer"
}
export enum PostStatus {
    published = "published",
    draft = "draft"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_newest_mostLiked_oldest_mostViewed {
    newest = "newest",
    mostLiked = "mostLiked",
    oldest = "oldest",
    mostViewed = "mostViewed"
}
export interface backendInterface {
    addComment(input: AddCommentInput): Promise<CommentId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignRole(input: AssignRoleInput): Promise<void>;
    bulkPostAction(ids: Array<PostId>, action: BulkAction): Promise<void>;
    createPost(input: CreatePostInput): Promise<PostId>;
    deleteComment(commentId: CommentId): Promise<void>;
    deletePost(id: PostId): Promise<void>;
    getActivityFeed(): Promise<Array<ActivityEvent>>;
    getAdminStats(): Promise<AdminStats>;
    getAllNotifications(): Promise<Array<ActivityEvent>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPost(id: PostId): Promise<BlogPostPublic | null>;
    getUserProfile(user: UserId): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listComments(postId: PostId): Promise<Array<Comment>>;
    listPosts(filter: ListPostsFilter): Promise<Array<BlogPostPublic>>;
    listUsers(): Promise<Array<[UserId, UserProfile]>>;
    publishPost(id: PostId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seedSampleData(): Promise<void>;
    toggleLike(postId: PostId): Promise<boolean>;
    updatePost(id: PostId, input: UpdatePostInput): Promise<void>;
}
