import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  CheckSquare,
  Eye,
  EyeOff,
  FileText,
  MessageSquare,
  PenLine,
  Pencil,
  ShieldCheck,
  Square,
  Trash2,
  UserCog,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "../components/EmptyState";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { useAuth } from "../hooks/use-auth";
import {
  saveSeenCommentCount,
  useActivityFeed,
  useAdminStats,
  useAllComments,
  useAllNotifications,
  useAssignRole,
  useBulkPostAction,
  useDeleteComment,
  useDeletePost,
  useListUsers,
  usePosts,
  usePublishPost,
  useUnreadCommentCount,
} from "../hooks/use-blog";
import {
  BulkAction,
  PostRole,
  PostStatus,
  Variant_newest_mostLiked_oldest_mostViewed,
} from "../types";
import type {
  ActivityEvent,
  BlogPostPublic,
  CommentId,
  PostId,
  UserId,
} from "../types";

// ─── Page wrapper ─────────────────────────────────────────────────────────────

export default function AdminPage() {
  return (
    <ProtectedRoute require="owner-or-admin">
      <AdminDashboard />
    </ProtectedRoute>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const roleColors: Record<PostRole, string> = {
  [PostRole.owner]: "bg-accent text-accent-foreground border-accent/30",
  [PostRole.admin]: "bg-primary/15 text-primary border-primary/30",
  [PostRole.viewer]: "bg-secondary text-secondary-foreground border-border",
};

const roleLabels: Record<PostRole, string> = {
  [PostRole.owner]: "Owner",
  [PostRole.admin]: "Admin",
  [PostRole.viewer]: "Viewer",
};

function relativeTime(timestamp: bigint): string {
  const ms = Number(timestamp / 1_000_000n);
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon,
  label,
  value,
  loading,
  color = "text-primary",
  accent = "bg-primary/10",
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  loading?: boolean;
  color?: string;
  accent?: string;
}) {
  return (
    <div className="card-elevated p-5 flex items-center gap-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent} ${color}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="label-uppercase text-muted-foreground">{label}</p>
        {loading ? (
          <Skeleton className="h-7 w-16 mt-1" />
        ) : (
          <p className="text-2xl font-display font-bold text-foreground">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Confirmation dialog ──────────────────────────────────────────────────────

function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={
              destructive
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : ""
            }
            data-ocid="confirm-dialog-action"
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ─── Main dashboard ───────────────────────────────────────────────────────────

function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: allPosts = [], isLoading: postsLoading } = usePosts({
    sortBy: Variant_newest_mostLiked_oldest_mostViewed.newest,
    pageSize: BigInt(200),
  });
  const { data: allComments = [] } = useAllComments();
  const unreadCount = useUnreadCommentCount();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15">
          <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <div>
          <h1 className="heading-md text-foreground leading-none">
            Admin Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage blogs, users, comments and monitor activity
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div
        className="grid grid-cols-2 md:grid-cols-5 gap-4"
        data-ocid="admin-stats"
      >
        <StatCard
          icon={Eye}
          label="Published"
          value={stats ? Number(stats.publishedPosts) : 0}
          loading={statsLoading}
          color="text-primary"
          accent="bg-primary/10"
        />
        <StatCard
          icon={FileText}
          label="Drafts"
          value={stats ? Number(stats.draftPosts) : 0}
          loading={statsLoading}
          color="text-muted-foreground"
          accent="bg-muted/60"
        />
        <StatCard
          icon={Activity}
          label="Total Posts"
          value={stats ? Number(stats.totalPosts) : 0}
          loading={statsLoading}
          color="text-accent"
          accent="bg-accent/10"
        />
        <StatCard
          icon={Users}
          label="Total Users"
          value={stats ? Number(stats.totalUsers) : 0}
          loading={statsLoading}
          color="text-secondary-foreground"
          accent="bg-secondary"
        />
        <StatCard
          icon={MessageSquare}
          label="Comments"
          value={stats ? Number(stats.totalComments) : 0}
          loading={statsLoading}
          color="text-primary"
          accent="bg-primary/10"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="blogs">
        <TabsList className="bg-muted/50 p-1 rounded-lg flex-wrap h-auto gap-1">
          <TabsTrigger value="blogs" className="gap-1.5" data-ocid="tab-blogs">
            <FileText className="h-4 w-4" />
            Blog Management
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-1.5" data-ocid="tab-users">
            <Users className="h-4 w-4" />
            User Management
          </TabsTrigger>
          <TabsTrigger
            value="comments"
            className="gap-1.5"
            data-ocid="tab-comments"
          >
            <MessageSquare className="h-4 w-4" />
            Comments
          </TabsTrigger>
          <TabsTrigger
            value="activity"
            className="gap-1.5"
            data-ocid="tab-activity"
          >
            <Activity className="h-4 w-4" />
            Activity
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="gap-1.5 relative"
            data-ocid="tab-notifications"
            onClick={() => saveSeenCommentCount(allComments.length)}
          >
            <Bell className="h-4 w-4" />
            Notifications
            {unreadCount > 0 && (
              <span
                className="inline-flex items-center justify-center min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold leading-none"
                aria-label={`${unreadCount} unread`}
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="blogs" className="mt-6">
          <BlogManagementPanel posts={allPosts} isLoading={postsLoading} />
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <UserManagementPanel />
        </TabsContent>

        <TabsContent value="comments" className="mt-6">
          <CommentsPanel />
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <ActivityPanel />
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <NotificationsPanel
            totalCommentCount={allComments.length}
            unreadCount={unreadCount}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Blog Management ──────────────────────────────────────────────────────────

function BlogManagementPanel({
  posts,
  isLoading,
}: {
  posts: BlogPostPublic[];
  isLoading: boolean;
}) {
  const deletePost = useDeletePost();
  const publishPost = usePublishPost();
  const bulkAction = useBulkPostAction();

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<PostId | null>(null);
  const [bulkDeletePending, setBulkDeletePending] = useState(false);
  const [bulkActionPending, setBulkActionPending] = useState<BulkAction | null>(
    null,
  );

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const toggleAll = () => {
    if (selected.size === posts.length) setSelected(new Set());
    else setSelected(new Set(posts.map((p) => p.id.toString())));
  };

  const handleBulkPublish = () => {
    if (selected.size === 0) {
      toast.error("Select posts first");
      return;
    }
    setBulkActionPending(BulkAction.publish);
  };

  const handleBulkUnpublish = () => {
    if (selected.size === 0) {
      toast.error("Select posts first");
      return;
    }
    setBulkActionPending(BulkAction.unpublish);
  };

  const handleBulkDeleteRequest = () => {
    if (selected.size === 0) {
      toast.error("Select posts first");
      return;
    }
    setBulkDeletePending(true);
  };

  const executeBulkAction = (action: BulkAction) => {
    const ids = Array.from(selected).map((id) => BigInt(id));
    bulkAction.mutate(
      { ids, action },
      {
        onSuccess: () => {
          const label =
            action === BulkAction.publish
              ? "published"
              : action === BulkAction.unpublish
                ? "unpublished"
                : "deleted";
          toast.success(
            `${ids.length} post${ids.length > 1 ? "s" : ""} ${label}`,
          );
          setSelected(new Set());
        },
        onError: () => toast.error("Bulk action failed"),
      },
    );
  };

  const confirmSingleDelete = () => {
    if (deleteTarget === null) return;
    deletePost.mutate(deleteTarget, {
      onSuccess: () => toast.success("Post deleted"),
      onError: () => toast.error("Failed to delete post"),
    });
    setDeleteTarget(null);
  };

  const handleTogglePublish = (post: BlogPostPublic) => {
    if (post.status === PostStatus.published) {
      bulkAction.mutate(
        { ids: [post.id], action: BulkAction.unpublish },
        {
          onSuccess: () => toast.success("Post unpublished"),
          onError: () => toast.error("Failed to update post"),
        },
      );
    } else {
      publishPost.mutate(post.id, {
        onSuccess: () => toast.success("Post published"),
        onError: () => toast.error("Failed to publish post"),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3" data-ocid="admin-blogs-loading">
        {["a", "b", "c", "d", "e"].map((k) => (
          <Skeleton key={k} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No posts yet"
        description="Posts will appear here once created."
      />
    );
  }

  const allSelected = selected.size === posts.length && posts.length > 0;

  return (
    <>
      <div
        className="card-elevated overflow-hidden"
        data-ocid="admin-blogs-table"
      >
        {/* Bulk toolbar */}
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-muted/30 border-b border-border">
          <button
            type="button"
            onClick={toggleAll}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-smooth"
            aria-label="Toggle all"
            data-ocid="select-all"
          >
            {allSelected ? (
              <CheckSquare className="h-4 w-4 text-primary" />
            ) : (
              <Square className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {selected.size > 0 ? `${selected.size} selected` : "Select all"}
            </span>
          </button>

          {selected.size > 0 && (
            <>
              <Separator
                orientation="vertical"
                className="h-5 hidden sm:block"
              />
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkPublish}
                  disabled={bulkAction.isPending}
                  className="gap-1.5 h-8"
                  data-ocid="bulk-publish"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Publish All
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkUnpublish}
                  disabled={bulkAction.isPending}
                  className="gap-1.5 h-8"
                  data-ocid="bulk-unpublish"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Unpublish All
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDeleteRequest}
                  disabled={bulkAction.isPending}
                  className="gap-1.5 h-8"
                  data-ocid="bulk-delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Selected
                </Button>
              </div>
            </>
          )}

          {selected.size === 0 && (
            <span className="text-xs text-muted-foreground ml-auto">
              {posts.length} post{posts.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {/* Table header */}
        <div className="hidden md:grid grid-cols-[2rem_1fr_9rem_12rem_7rem_6rem] items-center gap-3 px-4 py-2 bg-muted/20 border-b border-border">
          <span />
          <span className="label-uppercase text-muted-foreground">Title</span>
          <span className="label-uppercase text-muted-foreground">Status</span>
          <span className="label-uppercase text-muted-foreground">Author</span>
          <span className="label-uppercase text-muted-foreground">Created</span>
          <span className="label-uppercase text-muted-foreground text-right">
            Actions
          </span>
        </div>

        {/* Rows */}
        <div className="divide-y divide-border">
          {posts.map((post) => {
            const id = post.id.toString();
            const isPublished = post.status === PostStatus.published;
            const createdDate = new Date(
              Number(post.createdAt / 1_000_000n),
            ).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });

            return (
              <div
                key={id}
                className={`flex md:grid md:grid-cols-[2rem_1fr_9rem_12rem_7rem_6rem] items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-smooth ${selected.has(id) ? "bg-primary/5" : ""}`}
                data-ocid="admin-post-row"
              >
                <button
                  type="button"
                  onClick={() => toggleSelect(id)}
                  aria-label={`Select post ${post.title}`}
                  className="text-muted-foreground hover:text-foreground transition-smooth shrink-0"
                  data-ocid="post-select-checkbox"
                >
                  {selected.has(id) ? (
                    <CheckSquare className="h-4 w-4 text-primary" />
                  ) : (
                    <Square className="h-4 w-4" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate leading-snug">
                    {post.title}
                  </p>
                  {post.tags.length > 0 && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {post.tags
                        .slice(0, 3)
                        .map((t) => `#${t}`)
                        .join(" ")}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  <Badge
                    variant="outline"
                    className={`text-xs ${isPublished ? "border-primary/40 text-primary bg-primary/10" : "border-border text-muted-foreground"}`}
                  >
                    {isPublished ? "Published" : "Draft"}
                  </Badge>
                </div>

                <div className="hidden md:block min-w-0 shrink-0">
                  <p className="text-xs text-muted-foreground font-mono truncate">
                    {post.authorId.slice(0, 16)}…
                  </p>
                </div>

                <div className="hidden md:block shrink-0">
                  <p className="text-xs text-muted-foreground">{createdDate}</p>
                </div>

                <div className="flex items-center gap-1 justify-end shrink-0 ml-auto md:ml-0">
                  <Link to="/blog/edit/$id" params={{ id: post.id.toString() }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                      aria-label="Edit post"
                      data-ocid="admin-post-edit"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`h-7 w-7 p-0 transition-smooth ${isPublished ? "text-muted-foreground hover:text-foreground" : "text-primary/70 hover:text-primary"}`}
                    onClick={() => handleTogglePublish(post)}
                    aria-label={isPublished ? "Unpublish post" : "Publish post"}
                    data-ocid="admin-post-toggle-publish"
                    disabled={publishPost.isPending || bulkAction.isPending}
                  >
                    {isPublished ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-destructive/70 hover:text-destructive"
                    onClick={() => setDeleteTarget(post.id)}
                    aria-label="Delete post"
                    data-ocid="admin-post-delete"
                    disabled={deletePost.isPending}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(v) => {
          if (!v) setDeleteTarget(null);
        }}
        title="Delete post?"
        description="This action cannot be undone. The post and all its comments will be permanently removed."
        confirmLabel="Delete"
        destructive
        onConfirm={confirmSingleDelete}
      />

      <ConfirmDialog
        open={bulkDeletePending}
        onOpenChange={setBulkDeletePending}
        title={`Delete ${selected.size} post${selected.size !== 1 ? "s" : ""}?`}
        description="This action cannot be undone. All selected posts and their comments will be permanently removed."
        confirmLabel="Delete All"
        destructive
        onConfirm={() => {
          setBulkDeletePending(false);
          executeBulkAction(BulkAction.delete_);
        }}
      />

      <ConfirmDialog
        open={
          bulkActionPending !== null && bulkActionPending !== BulkAction.delete_
        }
        onOpenChange={(v) => {
          if (!v) setBulkActionPending(null);
        }}
        title={
          bulkActionPending === BulkAction.publish
            ? `Publish ${selected.size} post${selected.size !== 1 ? "s" : ""}?`
            : `Unpublish ${selected.size} post${selected.size !== 1 ? "s" : ""}?`
        }
        description={
          bulkActionPending === BulkAction.publish
            ? "The selected posts will become visible to all readers."
            : "The selected posts will be hidden from readers."
        }
        confirmLabel={
          bulkActionPending === BulkAction.publish
            ? "Publish All"
            : "Unpublish All"
        }
        onConfirm={() => {
          if (bulkActionPending) {
            executeBulkAction(bulkActionPending);
            setBulkActionPending(null);
          }
        }}
      />
    </>
  );
}

// ─── User Management ──────────────────────────────────────────────────────────

function UserManagementPanel() {
  const { data: users = [], isLoading } = useListUsers();
  const assignRole = useAssignRole();
  const { isOwner } = useAuth();

  const handleRoleChange = (userId: UserId, role: string) => {
    assignRole.mutate(
      { user: userId, role: role as PostRole },
      {
        onSuccess: () => toast.success("Role updated successfully"),
        onError: () => toast.error("Failed to update role"),
      },
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-3" data-ocid="admin-users-loading">
        {["a", "b", "c"].map((k) => (
          <Skeleton key={k} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No users yet"
        description="Users will appear here once they sign in."
      />
    );
  }

  return (
    <div
      className="card-elevated overflow-hidden"
      data-ocid="admin-users-table"
    >
      <div className="hidden md:grid grid-cols-[1fr_10rem_14rem] items-center gap-3 px-4 py-2 bg-muted/20 border-b border-border">
        <span className="label-uppercase text-muted-foreground">User</span>
        <span className="label-uppercase text-muted-foreground">
          Current Role
        </span>
        {isOwner && (
          <span className="label-uppercase text-muted-foreground">
            Change Role
          </span>
        )}
      </div>

      <div className="divide-y divide-border">
        {users.map(([userId, profile]) => (
          <div
            key={userId.toText()}
            className="flex md:grid md:grid-cols-[1fr_10rem_14rem] items-center gap-3 px-4 py-3.5 hover:bg-muted/20 transition-smooth"
            data-ocid="admin-user-row"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                <UserCog className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {profile.displayName || "Anonymous"}
                </p>
                <p className="text-xs text-muted-foreground font-mono truncate mt-0.5">
                  {userId.toText().slice(0, 28)}…
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <Badge
                variant="outline"
                className={`text-xs font-medium ${roleColors[profile.role]}`}
              >
                {roleLabels[profile.role]}
              </Badge>
            </div>

            {isOwner && (
              <div className="shrink-0">
                {profile.role === PostRole.owner ? (
                  <span className="text-xs text-muted-foreground italic pl-1">
                    Cannot change
                  </span>
                ) : (
                  <Select
                    value={profile.role}
                    onValueChange={(v) => handleRoleChange(userId, v)}
                    disabled={assignRole.isPending}
                  >
                    <SelectTrigger
                      className="h-8 w-36 text-xs"
                      aria-label="Change user role"
                      data-ocid="admin-user-role-select"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PostRole.admin}>Admin</SelectItem>
                      <SelectItem value={PostRole.viewer}>Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Comments Panel ───────────────────────────────────────────────────────────

function CommentsPanel() {
  const { data: comments = [], isLoading } = useAllComments();
  const deleteComment = useDeleteComment();
  const [deleteTarget, setDeleteTarget] = useState<CommentId | null>(null);

  const confirmDelete = () => {
    if (deleteTarget === null) return;
    deleteComment.mutate(deleteTarget, {
      onSuccess: () => toast.success("Comment deleted"),
      onError: () => toast.error("Failed to delete comment"),
    });
    setDeleteTarget(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-3" data-ocid="admin-comments-loading">
        {["a", "b", "c", "d"].map((k) => (
          <Skeleton key={k} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No comments yet"
        description="Comments left on posts will appear here."
      />
    );
  }

  return (
    <>
      <div
        className="card-elevated overflow-hidden"
        data-ocid="admin-comments-table"
      >
        <div className="hidden md:grid grid-cols-[1fr_1fr_8rem_5rem] items-center gap-3 px-4 py-2 bg-muted/20 border-b border-border">
          <span className="label-uppercase text-muted-foreground">Comment</span>
          <span className="label-uppercase text-muted-foreground">Post</span>
          <span className="label-uppercase text-muted-foreground">Date</span>
          <span className="label-uppercase text-muted-foreground text-right">
            Action
          </span>
        </div>

        <div className="divide-y divide-border">
          {comments.map((comment) => {
            const createdDate = new Date(
              Number(comment.createdAt / 1_000_000n),
            ).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            });
            return (
              <div
                key={comment.id.toString()}
                className="flex md:grid md:grid-cols-[1fr_1fr_8rem_5rem] items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-smooth"
                data-ocid="admin-comment-row"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground line-clamp-2 leading-snug">
                    {comment.content}
                  </p>
                  <p className="text-xs text-muted-foreground font-mono truncate mt-0.5">
                    {comment.authorId.toText().slice(0, 20)}…
                  </p>
                </div>

                <div className="hidden md:block min-w-0">
                  <p className="text-sm text-muted-foreground truncate font-medium">
                    {comment.postTitle}
                  </p>
                </div>

                <div className="hidden md:block shrink-0">
                  <p className="text-xs text-muted-foreground">{createdDate}</p>
                </div>

                <div className="flex justify-end shrink-0 ml-auto md:ml-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-destructive/70 hover:text-destructive"
                    onClick={() => setDeleteTarget(comment.id)}
                    aria-label="Delete comment"
                    data-ocid="admin-comment-delete"
                    disabled={deleteComment.isPending}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(v) => {
          if (!v) setDeleteTarget(null);
        }}
        title="Delete comment?"
        description="This will permanently remove the comment. This action cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
      />
    </>
  );
}

// ─── Activity event icon / label ──────────────────────────────────────────────

const eventMeta: Record<
  string,
  { icon: React.ElementType; label: string; color: string }
> = {
  post_created: {
    icon: PenLine,
    label: "created a post",
    color: "text-primary bg-primary/10",
  },
  post_published: {
    icon: Eye,
    label: "published a post",
    color: "text-accent bg-accent/10",
  },
  post_updated: {
    icon: Pencil,
    label: "updated a post",
    color: "text-muted-foreground bg-muted/60",
  },
  post_deleted: {
    icon: Trash2,
    label: "deleted a post",
    color: "text-destructive bg-destructive/10",
  },
  comment_added: {
    icon: MessageSquare,
    label: "commented on",
    color: "text-primary bg-primary/10",
  },
  role_assigned: {
    icon: ShieldCheck,
    label: "was assigned a role on",
    color: "text-accent bg-accent/10",
  },
};

function ActivityEventRow({ event }: { event: ActivityEvent }) {
  const meta = eventMeta[event.eventType] ?? {
    icon: Activity,
    label: event.eventType.replace(/_/g, " "),
    color: "text-muted-foreground bg-muted/40",
  };
  const Icon = meta.icon;

  return (
    <div
      className="flex items-start gap-3 px-4 py-3.5 hover:bg-muted/20 transition-smooth"
      data-ocid="admin-activity-row"
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.color}`}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground leading-snug">
          <span className="font-medium">{event.actorName || "Someone"}</span>{" "}
          <span className="text-muted-foreground">{meta.label}</span>
          {event.targetTitle && (
            <>
              {" "}
              <span className="font-medium truncate">
                &ldquo;{event.targetTitle}&rdquo;
              </span>
            </>
          )}
        </p>
      </div>
      <p className="text-xs text-muted-foreground shrink-0 mt-0.5">
        {relativeTime(event.timestamp)}
      </p>
    </div>
  );
}

// ─── Activity type filter ─────────────────────────────────────────────────────

type ActivityFilter = "all" | "posts" | "comments" | "roles";

const ACTIVITY_FILTERS: { key: ActivityFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "posts", label: "Posts" },
  { key: "comments", label: "Comments" },
  { key: "roles", label: "Role Changes" },
];

const POST_EVENT_TYPES = new Set([
  "post_created",
  "post_published",
  "post_updated",
  "post_deleted",
]);

function matchesFilter(eventType: string, filter: ActivityFilter): boolean {
  if (filter === "all") return true;
  if (filter === "posts") return POST_EVENT_TYPES.has(eventType);
  if (filter === "comments") return eventType === "comment_added";
  if (filter === "roles") return eventType === "role_assigned";
  return true;
}

// ─── Activity Panel ───────────────────────────────────────────────────────────

function ActivityPanel() {
  const { data: events = [], isLoading } = useActivityFeed();
  const [activeFilter, setActiveFilter] = useState<ActivityFilter>("all");

  if (isLoading) {
    return (
      <div className="space-y-3" data-ocid="admin-activity-loading">
        {["a", "b", "c", "d", "e"].map((k) => (
          <Skeleton key={k} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  const recent = events.slice(0, 50);
  const filtered = recent.filter((e) =>
    matchesFilter(e.eventType, activeFilter),
  );

  return (
    <div className="space-y-4" data-ocid="admin-activity-feed">
      {/* Filter bar */}
      <div
        className="flex flex-wrap items-center gap-2"
        data-ocid="activity-filter-bar"
      >
        {ACTIVITY_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setActiveFilter(f.key)}
            className={cn(
              "px-3 py-1.5 rounded-full text-sm font-medium transition-smooth border",
              activeFilter === f.key
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-muted/40 text-muted-foreground border-border hover:bg-muted hover:text-foreground",
            )}
            data-ocid={`activity-filter-${f.key}`}
            aria-pressed={activeFilter === f.key}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Event list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity yet"
          description="Recent actions on blogs, comments, and roles will appear here."
        />
      ) : (
        <div className="card-elevated overflow-hidden">
          <div className="px-4 py-3 bg-muted/30 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Recent Activity
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              {filtered.length} event{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="divide-y divide-border">
            {filtered.map((event, idx) => (
              <ActivityEventRow
                key={`${event.eventType}-${idx}`}
                event={event}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Notifications Panel ──────────────────────────────────────────────────────

function NotificationsPanel({
  totalCommentCount,
  unreadCount,
}: {
  totalCommentCount: number;
  unreadCount: number;
}) {
  const { data: notifications = [], isLoading } = useAllNotifications();

  const handleMarkAllRead = () => {
    saveSeenCommentCount(totalCommentCount);
  };

  if (isLoading) {
    return (
      <div className="space-y-3" data-ocid="admin-notifications-loading">
        {["a", "b", "c", "d", "e"].map((k) => (
          <Skeleton key={k} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4" data-ocid="admin-notifications-panel">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="text-sm font-medium text-foreground">
            Notification Inbox
          </span>
          {notifications.length > 0 && (
            <span className="text-xs text-muted-foreground">
              ({notifications.length} event
              {notifications.length !== 1 ? "s" : ""})
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            className="gap-1.5 h-8 text-xs"
            data-ocid="notifications-mark-all-read"
          >
            <Eye className="h-3.5 w-3.5" />
            Mark All as Read
          </Button>
        )}
      </div>

      {/* List */}
      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Activity events from posts, comments, and role changes will appear here."
        />
      ) : (
        <div
          className="card-elevated overflow-hidden"
          data-ocid="admin-notifications-list"
        >
          <div className="divide-y divide-border max-h-[600px] overflow-y-auto">
            {notifications.map((event, idx) => {
              const meta = eventMeta[event.eventType] ?? {
                icon: Activity,
                label: event.eventType.replace(/_/g, " "),
                color: "text-muted-foreground bg-muted/40",
              };
              const Icon = meta.icon;

              return (
                <div
                  key={`notif-${event.eventType}-${idx}`}
                  className="flex items-start gap-3 px-4 py-3.5 transition-smooth hover:bg-muted/10"
                  data-ocid="admin-notification-row"
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.color}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground leading-snug">
                      <span className="font-medium">
                        {event.actorName || "Someone"}
                      </span>{" "}
                      <span className="text-muted-foreground">
                        {meta.label}
                      </span>
                      {event.targetTitle && (
                        <>
                          {" "}
                          <span className="font-medium truncate">
                            &ldquo;{event.targetTitle}&rdquo;
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground shrink-0 mt-0.5">
                    {relativeTime(event.timestamp)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
