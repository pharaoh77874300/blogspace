import type { backendInterface } from "../backend";
import {
  BulkAction,
  PostRole,
  PostStatus,
  UserRole,
  Variant_newest_mostLiked_oldest_mostViewed,
} from "../backend";
import { Principal } from "@icp-sdk/core/principal";

const now = BigInt(Date.now()) * BigInt(1_000_000);
const hour = BigInt(3_600_000_000_000);

const samplePosts = [
  {
    id: BigInt(1),
    status: PostStatus.published,
    title: "The Art of Slow Travel: Finding Beauty in the Journey",
    likeCount: BigInt(142),
    content:
      "<p>In an age of instant gratification, slow travel offers something rare — the chance to truly inhabit a place. To walk its streets at dawn, to learn the rhythms of its markets, to sit in a café long enough to notice who comes and goes.</p><p>This is not about crossing destinations off a list. It is about arriving somewhere fully, and leaving changed.</p>",
    authorId: "owner-principal-001",
    createdAt: now - hour * BigInt(48),
    tags: ["travel", "mindfulness", "photography"],
    updatedAt: now - hour * BigInt(24),
    viewCount: BigInt(1840),
    photos: [],
  },
  {
    id: BigInt(2),
    status: PostStatus.published,
    title: "Building Design Systems That Scale: Lessons from Production",
    likeCount: BigInt(98),
    content:
      "<p>A design system is a living document. The moment you treat it as finished, it begins to calcify — rigid where it should flex, silent where it should speak.</p><p>After shipping three major systems in production, the most important lesson is this: design systems succeed when they are owned by teams, not individuals.</p>",
    authorId: "admin-principal-002",
    createdAt: now - hour * BigInt(96),
    tags: ["design", "systems", "engineering"],
    updatedAt: now - hour * BigInt(72),
    viewCount: BigInt(3210),
    photos: [],
  },
  {
    id: BigInt(3),
    status: PostStatus.published,
    title: "On Writing in Public: Why Vulnerability is a Competitive Advantage",
    likeCount: BigInt(231),
    content:
      "<p>When you write something true and share it before you're ready, something unexpected happens. People lean in. Not because they're waiting for you to fail, but because authenticity is so rare it has become its own form of currency.</p>",
    authorId: "owner-principal-001",
    createdAt: now - hour * BigInt(168),
    tags: ["writing", "creativity", "community"],
    updatedAt: now - hour * BigInt(144),
    viewCount: BigInt(5670),
    photos: [],
  },
];

const sampleComments = [
  {
    id: BigInt(1),
    content: "This resonated deeply. The part about arriving fully is something I think about often.",
    authorId: Principal.fromText("aaaaa-aa"),
    createdAt: now - hour * BigInt(12),
    postId: BigInt(1),
    parentCommentId: undefined,
  },
  {
    id: BigInt(2),
    content: "Beautiful writing. @author you've captured exactly what I felt on my last trip through Portugal.",
    authorId: Principal.fromText("aaaaa-aa"),
    createdAt: now - hour * BigInt(8),
    postId: BigInt(1),
    parentCommentId: undefined,
  },
];

const sampleUsers: Array<[typeof Principal.prototype, { displayName: string; joinedAt: bigint; role: PostRole }]> = [
  [
    Principal.fromText("aaaaa-aa"),
    { displayName: "Eleanor Voss", joinedAt: now - hour * BigInt(2000), role: PostRole.owner },
  ],
  [
    Principal.fromText("aaaaa-aa"),
    { displayName: "Marcus Chen", joinedAt: now - hour * BigInt(1200), role: PostRole.admin },
  ],
  [
    Principal.fromText("aaaaa-aa"),
    { displayName: "Sofia Andrade", joinedAt: now - hour * BigInt(500), role: PostRole.viewer },
  ],
  [
    Principal.fromText("aaaaa-aa"),
    { displayName: "James Okafor", joinedAt: now - hour * BigInt(200), role: PostRole.viewer },
  ],
];

export const mockBackend: backendInterface = {
  addComment: async (_input) => BigInt(10),
  assignCallerUserRole: async (_user, _role) => undefined,
  assignRole: async (_input) => undefined,
  bulkPostAction: async (_ids, _action) => undefined,
  createPost: async (_input) => BigInt(4),
  deleteComment: async (_commentId) => undefined,
  deletePost: async (_id) => undefined,
  getAllNotifications: async () => [
    { actorName: "Sofia Andrade", targetTitle: "The Art of Slow Travel", timestamp: now - hour * BigInt(1), eventType: "comment_added" },
    { actorName: "James Okafor", targetTitle: "Building Design Systems", timestamp: now - hour * BigInt(3), eventType: "post_updated" },
    { actorName: "Marcus Chen", targetTitle: "On Writing in Public", timestamp: now - hour * BigInt(6), eventType: "post_published" },
  ],
  getActivityFeed: async () => [
    { actorName: "Eleanor Voss", targetTitle: "The Art of Slow Travel", timestamp: now - hour * BigInt(2), eventType: "published" },
    { actorName: "Marcus Chen", targetTitle: "Building Design Systems", timestamp: now - hour * BigInt(5), eventType: "commented" },
    { actorName: "Sofia Andrade", targetTitle: "On Writing in Public", timestamp: now - hour * BigInt(10), eventType: "liked" },
  ],
  getAdminStats: async () => ({
    draftPosts: BigInt(2),
    publishedPosts: BigInt(3),
    totalUsers: BigInt(47),
    totalPosts: BigInt(5),
    totalComments: BigInt(12),
  }),
  getCallerUserProfile: async () => ({
    displayName: "Eleanor Voss",
    joinedAt: now - hour * BigInt(2000),
    role: PostRole.owner,
  }),
  getCallerUserRole: async () => UserRole.user,
  getPost: async (id) => samplePosts.find((p) => p.id === id) ?? null,
  getUserProfile: async (_user) => ({
    displayName: "Eleanor Voss",
    joinedAt: now - hour * BigInt(2000),
    role: PostRole.owner,
  }),
  isCallerAdmin: async () => true,
  listComments: async (_postId) => sampleComments,
  listPosts: async (_filter) => samplePosts,
  listUsers: async () => sampleUsers as any,
  publishPost: async (_id) => undefined,
  saveCallerUserProfile: async (_profile) => undefined,
  seedSampleData: async () => undefined,
  toggleLike: async (_postId) => true,
  updatePost: async (_id, _input) => undefined,
  _immutableObjectStorageBlobsAreLive: async (_hashes) => [],
  _immutableObjectStorageBlobsToDelete: async () => [],
  _immutableObjectStorageConfirmBlobDeletion: async (_blobs) => undefined,
  _immutableObjectStorageCreateCertificate: async (_blobHash) => ({
    method: "PUT",
    blob_hash: _blobHash,
  }),
  _immutableObjectStorageRefillCashier: async (_refillInfo) => ({}),
  _immutableObjectStorageUpdateGatewayPrincipals: async () => undefined,
  _initializeAccessControl: async () => undefined,
};
