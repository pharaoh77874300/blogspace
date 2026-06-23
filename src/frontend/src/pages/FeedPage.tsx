import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  BookOpen,
  PenSquare,
  Search,
  Shield,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { EmptyState } from "../components/EmptyState";
import { PostCard } from "../components/PostCard";
import { TagBadge } from "../components/TagBadge";
import { useAuth } from "../hooks/use-auth";
import { usePosts } from "../hooks/use-blog";
import {
  PostStatus,
  Variant_newest_mostLiked_oldest_mostViewed,
} from "../types";
import type { ListPostsFilter } from "../types";

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 12;
const ADMIN_BANNER_DISMISSED_KEY = "blogspace_admin_banner_dismissed";
type SortVariant = Variant_newest_mostLiked_oldest_mostViewed;

const SORT_OPTIONS: { value: SortVariant; label: string }[] = [
  { value: Variant_newest_mostLiked_oldest_mostViewed.newest, label: "Newest" },
  { value: Variant_newest_mostLiked_oldest_mostViewed.oldest, label: "Oldest" },
  {
    value: Variant_newest_mostLiked_oldest_mostViewed.mostLiked,
    label: "Most Liked",
  },
  {
    value: Variant_newest_mostLiked_oldest_mostViewed.mostViewed,
    label: "Most Viewed",
  },
];

// ─── Admin Banner ─────────────────────────────────────────────────────────────

interface AdminBannerProps {
  onNavigate: () => void;
  onDismiss: () => void;
}

function AdminBanner({ onNavigate, onDismiss }: AdminBannerProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6" data-ocid="admin-banner">
      <div className="flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 dark:border-amber-700/50 dark:bg-amber-900/20">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm">
          <Shield className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
            You have admin access.{" "}
            <button
              type="button"
              onClick={onNavigate}
              className="underline underline-offset-2 hover:no-underline transition-colors duration-150 font-semibold"
              data-ocid="admin-banner-link"
            >
              Open Admin Panel →
            </button>
          </p>
          <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
            Manage posts, users, comments and view activity. Shortcut:{" "}
            <kbd className="rounded border border-amber-300 bg-amber-100 px-1 py-0.5 font-mono text-[10px] dark:border-amber-700 dark:bg-amber-900/40">
              Ctrl+Shift+A
            </kbd>
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded-md p-1 text-amber-600 hover:bg-amber-200 hover:text-amber-900 transition-colors duration-150 dark:text-amber-400 dark:hover:bg-amber-800/40 dark:hover:text-amber-200"
          aria-label="Dismiss admin banner"
          data-ocid="admin-banner-dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function PostCardSkeleton() {
  return (
    <div
      className="card-elevated overflow-hidden rounded-lg"
      data-ocid="post-card-skeleton"
      aria-hidden="true"
    >
      <Skeleton className="h-44 w-full rounded-none" />
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-7 rounded-full" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        <div className="flex gap-4 pt-1">
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 w-10" />
        </div>
      </div>
    </div>
  );
}

// ─── Tag Filter Bar ───────────────────────────────────────────────────────────

interface TagFilterBarProps {
  allTags: string[];
  activeTags: string[];
  onToggle: (tag: string) => void;
  onClear: () => void;
}

function TagFilterBar({
  allTags,
  activeTags,
  onToggle,
  onClear,
}: TagFilterBarProps) {
  if (allTags.length === 0) return null;
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      data-ocid="tag-filter-bar"
    >
      <span className="label-uppercase text-muted-foreground shrink-0 mr-1">
        Topics:
      </span>
      {allTags.map((tag) => (
        <TagBadge
          key={tag}
          tag={tag}
          active={activeTags.includes(tag)}
          onClick={() => onToggle(tag)}
        />
      ))}
      {activeTags.length > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors duration-200"
          data-ocid="tag-filter-clear"
          aria-label="Clear tag filters"
        >
          <X className="h-3 w-3" />
          Clear
        </button>
      )}
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

interface PaginationProps {
  page: number;
  hasMore: boolean;
  onPrev: () => void;
  onNext: () => void;
}

function Pagination({ page, hasMore, onPrev, onNext }: PaginationProps) {
  if (page === 0 && !hasMore) return null;
  return (
    <div
      className="flex items-center justify-center gap-4 pt-10"
      data-ocid="pagination"
    >
      <Button
        variant="outline"
        size="sm"
        onClick={onPrev}
        disabled={page === 0}
        data-ocid="pagination-prev"
        aria-label="Previous page"
      >
        ← Prev
      </Button>
      <span className="text-sm text-muted-foreground tabular-nums">
        Page {page + 1}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={onNext}
        disabled={!hasMore}
        data-ocid="pagination-next"
        aria-label="Next page"
      >
        Next →
      </Button>
    </div>
  );
}

// ─── FeedPage ─────────────────────────────────────────────────────────────────

export default function FeedPage() {
  const { isAdmin, isOwner } = useAuth();
  const canPost = isAdmin || isOwner;
  const canSeeAdmin = isAdmin || isOwner;
  const navigate = useNavigate();

  // ── Admin banner dismiss state (session-only) ──
  const [bannerDismissed, setBannerDismissed] = useState(
    () => sessionStorage.getItem(ADMIN_BANNER_DISMISSED_KEY) === "true",
  );

  const handleDismissBanner = () => {
    sessionStorage.setItem(ADMIN_BANNER_DISMISSED_KEY, "true");
    setBannerDismissed(true);
  };

  const handleNavigateAdmin = () => {
    navigate({ to: "/admin" });
  };

  // ── Read URL params ──
  const rawSearch = useSearch({ strict: false }) as Record<
    string,
    string | undefined
  >;
  const urlTags = useMemo(() => {
    const raw = rawSearch.tags;
    return raw ? raw.split(",").filter(Boolean) : [];
  }, [rawSearch.tags]);
  const urlQ = rawSearch.q ?? "";
  const urlSort =
    (rawSearch.sort as SortVariant) ??
    Variant_newest_mostLiked_oldest_mostViewed.newest;
  const urlPage = rawSearch.page
    ? Math.max(0, Number.parseInt(rawSearch.page, 10) - 1)
    : 0;

  // ── Controlled search input with deferred sync to URL ──
  const [searchInput, setSearchInput] = useState(urlQ);
  const deferredSearch = useDeferredValue(searchInput);

  useEffect(() => {
    const t = setTimeout(() => {
      const next: Record<string, string> = {};
      if (urlTags.length) next.tags = urlTags.join(",");
      if (deferredSearch) next.q = deferredSearch;
      if (urlSort !== Variant_newest_mostLiked_oldest_mostViewed.newest)
        next.sort = urlSort;
      navigate({ to: "/", search: next, replace: true });
    }, 400);
    return () => clearTimeout(t);
  }, [deferredSearch, urlTags, urlSort, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Build filter for usePosts ──
  const filter: Partial<ListPostsFilter> = useMemo(
    () => ({
      status: PostStatus.published,
      sortBy: urlSort,
      page: BigInt(urlPage),
      pageSize: BigInt(PAGE_SIZE),
      ...(urlTags.length === 1 ? { tag: urlTags[0] } : {}),
      ...(urlQ ? { search: urlQ } : {}),
    }),
    [urlSort, urlPage, urlTags, urlQ],
  );

  const { data: posts, isLoading } = usePosts(filter);

  // ── Derive tags from full result for filter bar ──
  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts ?? []) {
      for (const t of p.tags) {
        set.add(t);
      }
    }
    return Array.from(set).sort();
  }, [posts]);

  // ── Client-side multi-tag filtering (backend supports single tag only) ──
  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    if (urlTags.length <= 1) return posts;
    return posts.filter((p) => urlTags.every((t) => p.tags.includes(t)));
  }, [posts, urlTags]);

  const hasMore = (posts?.length ?? 0) >= PAGE_SIZE;

  // ── URL param helpers ──
  const pushParams = useCallback(
    (overrides: Record<string, string | undefined>) => {
      const merged: Record<string, string | undefined> = {
        tags: urlTags.join(",") || undefined,
        q: urlQ || undefined,
        sort:
          urlSort !== Variant_newest_mostLiked_oldest_mostViewed.newest
            ? urlSort
            : undefined,
        page: urlPage > 0 ? String(urlPage + 1) : undefined,
        ...overrides,
      };
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(merged)) {
        if (v) next[k] = v;
      }
      navigate({ to: "/", search: next, replace: true });
    },
    [urlTags, urlQ, urlSort, urlPage, navigate],
  );

  const handleTagToggle = (tag: string) => {
    const next = urlTags.includes(tag)
      ? urlTags.filter((t) => t !== tag)
      : [...urlTags, tag];
    pushParams({ tags: next.join(",") || undefined, page: undefined });
  };

  const handleClearTags = () =>
    pushParams({ tags: undefined, page: undefined });

  const handleSort = (value: string) => {
    pushParams({
      sort:
        value !== Variant_newest_mostLiked_oldest_mostViewed.newest
          ? value
          : undefined,
      page: undefined,
    });
  };

  const handlePrev = () => {
    if (urlPage > 0) pushParams({ page: String(urlPage) });
  };

  const handleNext = () => {
    if (hasMore) pushParams({ page: String(urlPage + 2) });
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* ── Admin Banner ── */}
      {canSeeAdmin && !bannerDismissed && (
        <AdminBanner
          onNavigate={handleNavigateAdmin}
          onDismiss={handleDismissBanner}
        />
      )}

      {/* ── Hero header ── */}
      <section className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="label-uppercase text-primary mb-2 tracking-widest">
                BlogSpace
              </p>
              <h1 className="heading-lg text-foreground">
                Ideas worth reading
              </h1>
              <p className="mt-2 text-muted-foreground text-base max-w-lg leading-relaxed">
                Stories, insights and perspectives from our community of
                writers.
              </p>
            </div>
            {canPost && (
              <Button
                onClick={() => navigate({ to: "/blog/create" })}
                className="hidden md:flex shrink-0 gap-2"
                data-ocid="new-post-btn-header"
              >
                <PenSquare className="h-4 w-4" />
                New Post
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* ── Sticky toolbar ── */}
      <div className="bg-muted/30 border-b border-border sticky top-0 z-20 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1 min-w-0 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search posts…"
              className="pl-9 bg-card border-input"
              aria-label="Search posts"
              data-ocid="search-input"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal
              className="h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Select value={urlSort} onValueChange={handleSort}>
              <SelectTrigger
                className="w-36 bg-card border-input"
                data-ocid="sort-select"
                aria-label="Sort posts"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* ── Tag filter strip ── */}
      {(isLoading || allTags.length > 0) && (
        <div className="bg-background border-b border-border/40">
          <div className="max-w-6xl mx-auto px-4 py-3">
            {isLoading ? (
              <div className="flex gap-2 flex-wrap">
                {Array.from({ length: 6 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton
                  <Skeleton key={i} className="h-6 w-16 rounded-full" />
                ))}
              </div>
            ) : (
              <TagFilterBar
                allTags={allTags}
                activeTags={urlTags}
                onToggle={handleTagToggle}
                onClear={handleClearTags}
              />
            )}
          </div>
        </div>
      )}

      {/* ── Post grid ── */}
      <main className="max-w-6xl mx-auto px-4 py-8 md:py-10">
        {isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            aria-busy="true"
            aria-label="Loading posts"
          >
            {Array.from({ length: 9 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton
              <PostCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={
              urlQ || urlTags.length
                ? "No posts match your filters"
                : "No posts yet"
            }
            description={
              urlQ || urlTags.length
                ? "Try different keywords or clear your filters to browse all posts."
                : canPost
                  ? "Be the first to publish something great."
                  : "Check back soon — our writers are working on something."
            }
            action={
              canPost && !urlQ && !urlTags.length
                ? {
                    label: "Write your first post",
                    onClick: () => navigate({ to: "/blog/create" }),
                  }
                : urlQ || urlTags.length
                  ? {
                      label: "Clear filters",
                      onClick: () => {
                        setSearchInput("");
                        pushParams({
                          tags: undefined,
                          q: undefined,
                          page: undefined,
                        });
                      },
                    }
                  : undefined
            }
          />
        ) : (
          <>
            {/* Featured hero card — first post on first page */}
            {urlPage === 0 && filteredPosts.length > 0 && (
              <div className="mb-6">
                <PostCard
                  post={filteredPosts[0]}
                  variant="featured"
                  canEdit={canPost}
                  onTagClick={handleTagToggle}
                />
              </div>
            )}

            {/* Remaining posts grid */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              data-ocid="post-grid"
            >
              {(urlPage === 0 ? filteredPosts.slice(1) : filteredPosts).map(
                (post) => (
                  <PostCard
                    key={post.id.toString()}
                    post={post}
                    variant="grid"
                    canEdit={canPost}
                    onTagClick={handleTagToggle}
                  />
                ),
              )}
            </div>

            <Pagination
              page={urlPage}
              hasMore={hasMore}
              onPrev={handlePrev}
              onNext={handleNext}
            />
          </>
        )}
      </main>

      {/* ── Floating Action Button (admin/owner, mobile + desktop) ── */}
      {canPost && (
        <button
          type="button"
          onClick={() => navigate({ to: "/blog/create" })}
          className="fixed bottom-6 right-6 z-30 flex items-center justify-center h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:opacity-90 transition-smooth md:hidden"
          aria-label="Write a new post"
          data-ocid="new-post-fab"
        >
          <PenSquare className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
