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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronRight,
  CornerDownRight,
  Edit2,
  Eye,
  Heart,
  Home,
  Image as ImageIcon,
  MessageCircle,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AuthorCard } from "../components/AuthorCard";
import { EmptyState } from "../components/EmptyState";
import { TagBadge } from "../components/TagBadge";
import { useAuth } from "../hooks/use-auth";
import {
  useAddComment,
  useComments,
  useDeletePost,
  usePost,
  useToggleLike,
} from "../hooks/use-blog";
import type { Comment, CommentId } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatCount(n: bigint): string {
  const num = Number(n);
  return num >= 1000 ? `${(num / 1000).toFixed(1)}K` : num.toString();
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/** Replace @mentions with styled spans and linkify them */
function renderWithMentions(text: string): React.ReactNode[] {
  const parts = text.split(/(@\w+)/g);
  return parts.map((part, i) => {
    if (/^@\w+$/.test(part)) {
      const key = `mention-${part}-${i}`;
      return (
        <span
          key={key}
          className="text-primary font-semibold"
          aria-label={`Mention of ${part}`}
        >
          {part}
        </span>
      );
    }
    const key = `text-${i}`;
    return <span key={key}>{part}</span>;
  });
}

// ─── Photo Gallery ────────────────────────────────────────────────────────────

function PhotoGallery({ urls }: { urls: string[] }) {
  const [lightbox, setLightbox] = useState<string | null>(null);

  if (urls.length === 0) return null;

  const gridClass =
    urls.length === 1
      ? "grid-cols-1"
      : urls.length === 2
        ? "grid-cols-2"
        : urls.length === 3
          ? "grid-cols-3"
          : "grid-cols-2 sm:grid-cols-4";

  return (
    <>
      <section aria-label="Photo gallery" className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground label-uppercase">
          <ImageIcon className="h-3.5 w-3.5" />
          Gallery ({urls.length})
        </h3>
        <div className={`grid gap-2 ${gridClass}`}>
          {urls.map((url, i) => (
            <button
              key={url}
              type="button"
              onClick={() => setLightbox(url)}
              className="overflow-hidden rounded-lg border border-border aspect-video group focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              aria-label={`Open photo ${i + 1}`}
              data-ocid="gallery-photo"
            >
              <img
                src={url}
                alt={`Gallery item ${i + 1}`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <dialog
            open
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 m-0 max-w-full max-h-full w-full h-full border-none"
            onClick={() => setLightbox(null)}
            onKeyDown={(e) => e.key === "Escape" && setLightbox(null)}
            aria-label="Lightbox"
          >
            <button
              type="button"
              className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
            >
              <X className="h-6 w-6" />
            </button>
            <motion.img
              src={lightbox}
              alt="Expanded view"
              className="max-w-full max-h-[90vh] rounded-xl object-contain shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            />
          </dialog>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Comment Item ─────────────────────────────────────────────────────────────

interface CommentItemProps {
  comment: Comment;
  replies: Comment[];
  isLoggedIn: boolean;
  onReply: (parentId: CommentId, content: string) => void;
  isReplying: boolean;
}

function CommentItem({
  comment,
  replies,
  isLoggedIn,
  onReply,
  isReplying,
}: CommentItemProps) {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState("");
  const authorShort = `${comment.authorId.toText().slice(0, 10)}…`;
  const initials = getInitials(authorShort);

  const handleSubmitReply = () => {
    if (!replyText.trim()) return;
    onReply(comment.id, replyText);
    setReplyText("");
    setShowReply(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-2"
      data-ocid="comment-item"
    >
      <div className="card-elevated p-4 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <Avatar className="h-8 w-8 text-xs shrink-0">
            <AvatarFallback className="bg-muted text-muted-foreground font-semibold text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {authorShort}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDate(comment.createdAt)}
            </p>
          </div>
        </div>
        <p className="text-sm text-foreground leading-relaxed pl-10">
          {renderWithMentions(comment.content)}
        </p>
        {isLoggedIn && (
          <div className="pl-10">
            <button
              type="button"
              onClick={() => setShowReply((v) => !v)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors duration-150"
              data-ocid="reply-toggle"
              aria-expanded={showReply}
            >
              <CornerDownRight className="h-3 w-3" />
              Reply
            </button>
          </div>
        )}

        <AnimatePresence>
          {showReply && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pl-10 space-y-2"
            >
              <Textarea
                placeholder="Reply to this comment…"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={2}
                className="text-sm"
                aria-label="Write a reply"
                data-ocid="reply-input"
              />
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={handleSubmitReply}
                  disabled={!replyText.trim() || isReplying}
                  className="gap-1.5 h-7 text-xs"
                  data-ocid="reply-submit"
                >
                  <Send className="h-3 w-3" />
                  {isReplying ? "Posting…" : "Reply"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowReply(false)}
                  className="h-7 text-xs"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nested replies */}
      {replies.length > 0 && (
        <div className="ml-8 space-y-2 border-l-2 border-border pl-4">
          {replies.map((reply) => (
            <div
              key={reply.id.toString()}
              className="card-elevated p-3 space-y-1.5"
              data-ocid="comment-reply"
            >
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6 text-xs shrink-0">
                  <AvatarFallback className="bg-muted text-muted-foreground font-semibold text-xs">
                    {getInitials(reply.authorId.toText().slice(0, 10))}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs font-medium text-foreground truncate">
                  {reply.authorId.toText().slice(0, 10)}…
                </span>
                <span className="text-xs text-muted-foreground shrink-0">
                  · {formatDate(reply.createdAt)}
                </span>
              </div>
              <p className="text-sm text-foreground leading-relaxed pl-8">
                {renderWithMentions(reply.content)}
              </p>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────

function BlogPostSkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Skeleton className="h-5 w-28" />
      <Skeleton className="h-72 w-full rounded-xl" />
      <div className="space-y-3">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-9 w-40" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-14 rounded-full" />
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <Separator />
      <div className="space-y-3">
        {[...Array(6)].map((_, i) => {
          const skeletonKey = `skeleton-line-${i}`;
          return (
            <Skeleton
              key={skeletonKey}
              className={i % 3 === 2 ? "h-4 w-2/3" : "h-4 w-full"}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BlogPostPage() {
  const { id } = useParams({ from: "/blog/$id" });
  const navigate = useNavigate();
  const { isLoggedIn, isAdmin, isOwner } = useAuth();
  const postId = useMemo(() => BigInt(id), [id]);

  const { data: post, isLoading, isError } = usePost(postId);
  const { data: comments = [] } = useComments(postId);
  const addComment = useAddComment();
  const toggleLike = useToggleLike();
  const deletePost = useDeletePost();

  const [commentText, setCommentText] = useState("");
  const [likedOptimistic, setLikedOptimistic] = useState<boolean | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const canEdit = isAdmin || isOwner;

  // Separate top-level comments from replies
  const topLevelComments = useMemo(
    () => comments.filter((c) => !c.parentCommentId),
    [comments],
  );
  const repliesByParent = useMemo(() => {
    const map = new Map<string, Comment[]>();
    for (const c of comments) {
      if (c.parentCommentId !== undefined && c.parentCommentId !== null) {
        const key = c.parentCommentId.toString();
        const arr = map.get(key) ?? [];
        arr.push(c);
        map.set(key, arr);
      }
    }
    return map;
  }, [comments]);

  const photoUrls = useMemo(
    () => (post?.photos ?? []).map((p) => p.getDirectURL()),
    [post],
  );

  const handleLike = () => {
    if (!isLoggedIn) {
      toast.error("Sign in to like posts");
      return;
    }
    setLikedOptimistic((prev) => !prev);
    toggleLike.mutate(postId, {
      onError: () => {
        setLikedOptimistic((prev) => !prev);
        toast.error("Failed to update like");
      },
    });
  };

  const handleComment = () => {
    if (!commentText.trim()) return;
    addComment.mutate(
      { postId, content: commentText, parentCommentId: undefined },
      {
        onSuccess: () => {
          setCommentText("");
          toast.success("Comment added");
        },
        onError: () => toast.error("Failed to add comment"),
      },
    );
  };

  const handleReply = (parentId: CommentId, content: string) => {
    addComment.mutate(
      { postId, content, parentCommentId: parentId },
      {
        onSuccess: () => toast.success("Reply posted"),
        onError: () => toast.error("Failed to post reply"),
      },
    );
  };

  const handleDeleteConfirm = () => {
    deletePost.mutate(postId, {
      onSuccess: () => {
        toast.success("Post deleted");
        navigate({ to: "/" });
      },
      onError: () => {
        toast.error("Failed to delete post");
        setShowDeleteModal(false);
      },
    });
  };

  if (isLoading) return <BlogPostSkeleton />;

  if (isError || !post) {
    return (
      <EmptyState
        title="Post not found"
        description="This post may have been removed or doesn't exist."
        action={{ label: "Back to Feed", onClick: () => navigate({ to: "/" }) }}
        className="min-h-[50vh]"
      />
    );
  }

  const heroUrl = photoUrls[0];
  const galleryUrls = photoUrls.slice(1);
  const readTime = Math.max(
    1,
    Math.round(post.content.split(" ").length / 200),
  );
  const isLiked = likedOptimistic ?? false;

  return (
    <article className="pb-16">
      {/* Hero Banner */}
      {heroUrl ? (
        <div className="relative w-full h-72 sm:h-96 overflow-hidden bg-muted">
          <img
            src={heroUrl}
            alt={post.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          {/* Breadcrumb over hero */}
          <div className="absolute top-4 left-4 sm:left-6">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-white/80 bg-black/30 backdrop-blur-sm rounded-full px-3 py-1.5"
            >
              <button
                type="button"
                onClick={() => navigate({ to: "/" })}
                className="hover:text-white transition-colors flex items-center gap-1"
                data-ocid="breadcrumb-home"
              >
                <Home className="h-3 w-3" />
                Blog
              </button>
              <ChevronRight className="h-3 w-3 opacity-60" />
              <span className="text-white/90" aria-current="page">
                {post.title.length > 40
                  ? `${post.title.slice(0, 40)}…`
                  : post.title}
              </span>
            </nav>
          </div>
        </div>
      ) : null}

      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* No-hero breadcrumb */}
        {!heroUrl && (
          <div className="pt-6 pb-2">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <button
                type="button"
                onClick={() => navigate({ to: "/" })}
                className="hover:text-foreground transition-colors flex items-center gap-1"
                data-ocid="breadcrumb-home"
              >
                <Home className="h-3 w-3" />
                Blog
              </button>
              <ChevronRight className="h-3 w-3 opacity-40" />
              <span className="text-foreground/70" aria-current="page">
                {post.title.length > 40
                  ? `${post.title.slice(0, 40)}…`
                  : post.title}
              </span>
            </nav>
          </div>
        )}

        {/* Back link (always) */}
        <div className={heroUrl ? "-mt-12 relative z-10 pt-4" : "pt-2"}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ to: "/" })}
            className="gap-1.5 -ml-2 text-xs"
            data-ocid="back-to-feed"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Feed
          </Button>
        </div>

        {/* Title block */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-4 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <h1 className="heading-lg text-foreground flex-1 leading-tight">
              {post.title}
            </h1>
            {canEdit && (
              <div className="flex items-center gap-1.5 shrink-0 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate({ to: "/blog/edit/$id", params: { id } })
                  }
                  className="gap-1.5 h-8 text-xs"
                  data-ocid="post-edit-btn"
                >
                  <Edit2 className="h-3 w-3" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setShowDeleteModal(true)}
                  className="gap-1.5 h-8 text-xs"
                  aria-label="Delete post"
                  data-ocid="post-delete-btn"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            )}
          </div>

          {/* Author + meta row */}
          <AuthorCard
            displayName={`${post.authorId.slice(0, 10)}…`}
            readTime={readTime}
          />

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5" data-ocid="post-tags">
              {post.tags.map((tag) => (
                <TagBadge key={tag} tag={tag} />
              ))}
            </div>
          )}

          {/* Stats bar */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Eye className="h-4 w-4" aria-hidden="true" />
              {formatCount(post.viewCount)} views
            </span>
            <button
              type="button"
              onClick={handleLike}
              disabled={toggleLike.isPending}
              className={`flex items-center gap-1.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded ${
                isLiked
                  ? "text-red-500 dark:text-red-400"
                  : "hover:text-red-500 dark:hover:text-red-400"
              } ${!isLoggedIn ? "cursor-default" : "cursor-pointer"}`}
              aria-label={`${isLiked ? "Unlike" : "Like"} post (${formatCount(post.likeCount)} likes)`}
              aria-pressed={isLiked}
              data-ocid="post-like-btn"
            >
              <Heart
                className="h-4 w-4 transition-transform duration-150 active:scale-125"
                fill={isLiked ? "currentColor" : "none"}
              />
              {formatCount(post.likeCount)} likes
            </button>
            <span className="flex items-center gap-1.5">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {comments.length}
            </span>
            <time
              dateTime={new Date(
                Number(post.createdAt) / 1_000_000,
              ).toISOString()}
              className="text-xs ml-auto"
            >
              {formatDate(post.createdAt)}
            </time>
          </div>
        </motion.div>

        <Separator className="my-8" />

        {/* Article Body */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="prose prose-neutral dark:prose-invert max-w-none leading-relaxed text-foreground"
          data-ocid="post-content"
        >
          {/* Render content with @mention highlighting */}
          {post.content.split("\n").map((line, i) => {
            const paraKey = `para-${i}-${line.slice(0, 20)}`;
            return (
              <p key={paraKey} className="mb-4 last:mb-0">
                {renderWithMentions(line)}
              </p>
            );
          })}
        </motion.div>

        {/* Extra gallery photos (all but first) */}
        {galleryUrls.length > 0 && (
          <div>
            <Separator className="my-8" />
            <PhotoGallery urls={galleryUrls} />
          </div>
        )}

        <Separator className="my-8" />

        {/* Comments section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="space-y-6"
          aria-label="Comments"
          data-ocid="comments-section"
        >
          <h2 className="heading-display text-xl text-foreground flex items-center gap-2">
            <MessageCircle
              className="h-5 w-5 text-primary"
              aria-hidden="true"
            />
            {comments.length} Comment{comments.length !== 1 ? "s" : ""}
          </h2>

          {/* Add comment form */}
          {isLoggedIn ? (
            <div
              className="card-elevated p-4 space-y-3"
              data-ocid="comment-form"
            >
              <p className="text-sm font-medium text-foreground">
                Leave a comment
              </p>
              <Textarea
                placeholder="Share your thoughts… use @name to mention someone"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={3}
                aria-label="Write a comment"
                data-ocid="comment-input"
              />
              <Button
                size="sm"
                onClick={handleComment}
                disabled={!commentText.trim() || addComment.isPending}
                className="gap-1.5"
                data-ocid="comment-submit"
              >
                <Send className="h-3.5 w-3.5" />
                {addComment.isPending ? "Posting…" : "Post Comment"}
              </Button>
            </div>
          ) : (
            <div
              className="card-elevated p-4 text-center space-y-2"
              data-ocid="comment-login-prompt"
            >
              <p className="text-sm text-muted-foreground">
                Sign in to join the conversation
              </p>
            </div>
          )}

          {/* Comments list */}
          {topLevelComments.length === 0 ? (
            <div className="py-10 text-center" data-ocid="comments-empty">
              <MessageCircle className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No comments yet. Be the first!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {topLevelComments.map((comment) => (
                <CommentItem
                  key={comment.id.toString()}
                  comment={comment}
                  replies={repliesByParent.get(comment.id.toString()) ?? []}
                  isLoggedIn={isLoggedIn}
                  onReply={handleReply}
                  isReplying={addComment.isPending}
                />
              ))}
            </div>
          )}
        </motion.section>
      </div>

      {/* Delete confirmation modal */}
      <AlertDialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <AlertDialogContent data-ocid="delete-confirm-modal">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this post?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The post, its comments, and all
              associated data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deletePost.isPending}
              data-ocid="delete-cancel-btn"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deletePost.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="delete-confirm-btn"
            >
              {deletePost.isPending ? "Deleting…" : "Delete Post"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
