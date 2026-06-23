import { c as createLucideIcon, j as jsxRuntimeExports, a as cn, u as useNavigate, P as PostStatus, B as Badge, b as Button, d as useAuth, r as reactExports, e as useSearch, V as Variant_newest_mostLiked_oldest_mostViewed, f as usePosts, S as SquarePen, g as BookOpen, X } from "./index-Ck_90H1p.js";
import { I as Input } from "./input-CljrFwtl.js";
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from "./select-C2BH1mWP.js";
import { S as Skeleton } from "./skeleton-DkpX4TNR.js";
import { E as EmptyState } from "./EmptyState-5mG2yV0i.js";
import { A as AuthorCard, P as Pen, T as TagBadge, H as Heart } from "./TagBadge-RiFJJrCB.js";
import { E as Eye } from "./Combination-CDpsz6WB.js";
import "./index-BSDGI2Wr.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
];
const Search = createLucideIcon("search", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ]
];
const Shield = createLucideIcon("shield", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["line", { x1: "21", x2: "14", y1: "4", y2: "4", key: "obuewd" }],
  ["line", { x1: "10", x2: "3", y1: "4", y2: "4", key: "1q6298" }],
  ["line", { x1: "21", x2: "12", y1: "12", y2: "12", key: "1iu8h1" }],
  ["line", { x1: "8", x2: "3", y1: "12", y2: "12", key: "ntss68" }],
  ["line", { x1: "21", x2: "16", y1: "20", y2: "20", key: "14d8ph" }],
  ["line", { x1: "12", x2: "3", y1: "20", y2: "20", key: "m0wm8r" }],
  ["line", { x1: "14", x2: "14", y1: "2", y2: "6", key: "14e1ph" }],
  ["line", { x1: "8", x2: "8", y1: "10", y2: "14", key: "1i6ji0" }],
  ["line", { x1: "16", x2: "16", y1: "18", y2: "22", key: "1lctlv" }]
];
const SlidersHorizontal = createLucideIcon("sliders-horizontal", __iconNode);
function Card({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card",
      className: cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        className
      ),
      ...props
    }
  );
}
function CardContent({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card-content",
      className: cn("px-6", className),
      ...props
    }
  );
}
function estimateReadTime(content) {
  return Math.max(1, Math.round(content.split(" ").length / 200));
}
function formatCount(n) {
  const num = Number(n);
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return num.toString();
}
function getExcerpt(content, maxLength = 150) {
  if (content.length <= maxLength) return content;
  return `${content.slice(0, maxLength).trimEnd()}…`;
}
function PostCard({
  post,
  variant = "grid",
  authorName,
  canEdit,
  onTagClick,
  className
}) {
  var _a;
  const navigate = useNavigate();
  const readTime = estimateReadTime(post.content);
  const photoUrl = (_a = post.photos[0]) == null ? void 0 : _a.getDirectURL();
  const handleCardClick = () => {
    navigate({ to: "/blog/$id", params: { id: post.id.toString() } });
  };
  const handleEdit = (e) => {
    e.stopPropagation();
    navigate({ to: "/blog/edit/$id", params: { id: post.id.toString() } });
  };
  if (variant === "featured") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Card,
      {
        className: cn(
          "card-elevated overflow-hidden cursor-pointer group transition-smooth hover:shadow-md",
          className
        ),
        onClick: handleCardClick,
        "data-ocid": "post-card-featured",
        children: [
          photoUrl && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "relative h-56 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: photoUrl,
              alt: post.title,
              className: "w-full h-full object-cover transition-smooth group-hover:scale-105"
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-6 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                AuthorCard,
                {
                  displayName: authorName ?? `${post.authorId.slice(0, 8)}…`,
                  readTime,
                  size: "sm"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                post.status === PostStatus.draft && /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", className: "text-xs shrink-0", children: "Draft" }),
                canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Button,
                  {
                    size: "sm",
                    variant: "ghost",
                    className: "h-7 w-7 p-0 shrink-0",
                    onClick: handleEdit,
                    "aria-label": "Edit post",
                    "data-ocid": "post-card-edit",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pen, { className: "h-3.5 w-3.5" })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "heading-display text-xl leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200", children: post.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: post.tags.slice(0, 4).map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              TagBadge,
              {
                tag,
                onClick: onTagClick ? () => onTagClick(tag) : void 0
              },
              tag
            )) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground line-clamp-2 leading-relaxed", children: getExcerpt(post.content) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4 pt-1 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: "h-3.5 w-3.5" }),
                formatCount(post.likeCount)
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { className: "h-3.5 w-3.5" }),
                formatCount(post.viewCount)
              ] })
            ] })
          ] })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Card,
    {
      className: cn(
        "card-elevated overflow-hidden cursor-pointer group transition-smooth hover:shadow-md",
        className
      ),
      onClick: handleCardClick,
      "data-ocid": "post-card",
      children: [
        photoUrl && variant === "grid" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "relative h-44 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "img",
          {
            src: photoUrl,
            alt: post.title,
            className: "w-full h-full object-cover transition-smooth group-hover:scale-105"
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          CardContent,
          {
            className: cn(
              "space-y-2.5",
              photoUrl && variant === "grid" ? "p-4" : "p-5"
            ),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  AuthorCard,
                  {
                    displayName: authorName ?? `${post.authorId.slice(0, 8)}…`,
                    readTime,
                    size: "sm"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                  post.status === PostStatus.draft && /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", className: "text-xs", children: "Draft" }),
                  canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      size: "sm",
                      variant: "ghost",
                      className: "h-7 w-7 p-0",
                      onClick: handleEdit,
                      "aria-label": "Edit post",
                      "data-ocid": "post-card-edit",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pen, { className: "h-3.5 w-3.5" })
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "heading-display text-lg leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200", children: post.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1", children: post.tags.slice(0, 3).map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                TagBadge,
                {
                  tag,
                  onClick: onTagClick ? (e) => {
                    var _a2;
                    (_a2 = e == null ? void 0 : e.stopPropagation) == null ? void 0 : _a2.call(e);
                    onTagClick(tag);
                  } : void 0
                },
                tag
              )) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground line-clamp-2 leading-relaxed", children: getExcerpt(post.content, 120) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4 pt-0.5 text-xs text-muted-foreground", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: "h-3 w-3" }),
                  formatCount(post.likeCount)
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { className: "h-3 w-3" }),
                  formatCount(post.viewCount)
                ] })
              ] })
            ]
          }
        )
      ]
    }
  );
}
const PAGE_SIZE = 12;
const ADMIN_BANNER_DISMISSED_KEY = "blogspace_admin_banner_dismissed";
const SORT_OPTIONS = [
  { value: Variant_newest_mostLiked_oldest_mostViewed.newest, label: "Newest" },
  { value: Variant_newest_mostLiked_oldest_mostViewed.oldest, label: "Oldest" },
  {
    value: Variant_newest_mostLiked_oldest_mostViewed.mostLiked,
    label: "Most Liked"
  },
  {
    value: Variant_newest_mostLiked_oldest_mostViewed.mostViewed,
    label: "Most Viewed"
  }
];
function AdminBanner({ onNavigate, onDismiss }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-auto max-w-6xl px-4 pt-6", "data-ocid": "admin-banner", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 dark:border-amber-700/50 dark:bg-amber-900/20", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "h-4 w-4", "aria-hidden": "true" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-medium text-amber-900 dark:text-amber-200", children: [
        "You have admin access.",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: onNavigate,
            className: "underline underline-offset-2 hover:no-underline transition-colors duration-150 font-semibold",
            "data-ocid": "admin-banner-link",
            children: "Open Admin Panel →"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-amber-700 dark:text-amber-400 mt-0.5", children: [
        "Manage posts, users, comments and view activity. Shortcut:",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("kbd", { className: "rounded border border-amber-300 bg-amber-100 px-1 py-0.5 font-mono text-[10px] dark:border-amber-700 dark:bg-amber-900/40", children: "Ctrl+Shift+A" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: onDismiss,
        className: "shrink-0 rounded-md p-1 text-amber-600 hover:bg-amber-200 hover:text-amber-900 transition-colors duration-150 dark:text-amber-400 dark:hover:bg-amber-800/40 dark:hover:text-amber-200",
        "aria-label": "Dismiss admin banner",
        "data-ocid": "admin-banner-dismiss",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" })
      }
    )
  ] }) });
}
function PostCardSkeleton() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "card-elevated overflow-hidden rounded-lg",
      "data-ocid": "post-card-skeleton",
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-44 w-full rounded-none" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-7 w-7 rounded-full" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3 w-28" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-5 w-3/4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-1/2" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-5 w-16 rounded-full" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-5 w-14 rounded-full" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-4 pt-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3 w-10" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3 w-10" })
          ] })
        ] })
      ]
    }
  );
}
function TagFilterBar({
  allTags,
  activeTags,
  onToggle,
  onClear
}) {
  if (allTags.length === 0) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-wrap items-center gap-2",
      "data-ocid": "tag-filter-bar",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "label-uppercase text-muted-foreground shrink-0 mr-1", children: "Topics:" }),
        allTags.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          TagBadge,
          {
            tag,
            active: activeTags.includes(tag),
            onClick: () => onToggle(tag)
          },
          tag
        )),
        activeTags.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: onClear,
            className: "flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors duration-200",
            "data-ocid": "tag-filter-clear",
            "aria-label": "Clear tag filters",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-3 w-3" }),
              "Clear"
            ]
          }
        )
      ]
    }
  );
}
function Pagination({ page, hasMore, onPrev, onNext }) {
  if (page === 0 && !hasMore) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex items-center justify-center gap-4 pt-10",
      "data-ocid": "pagination",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "outline",
            size: "sm",
            onClick: onPrev,
            disabled: page === 0,
            "data-ocid": "pagination-prev",
            "aria-label": "Previous page",
            children: "← Prev"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm text-muted-foreground tabular-nums", children: [
          "Page ",
          page + 1
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "outline",
            size: "sm",
            onClick: onNext,
            disabled: !hasMore,
            "data-ocid": "pagination-next",
            "aria-label": "Next page",
            children: "Next →"
          }
        )
      ]
    }
  );
}
function FeedPage() {
  const { isAdmin, isOwner } = useAuth();
  const canPost = isAdmin || isOwner;
  const canSeeAdmin = isAdmin || isOwner;
  const navigate = useNavigate();
  const [bannerDismissed, setBannerDismissed] = reactExports.useState(
    () => sessionStorage.getItem(ADMIN_BANNER_DISMISSED_KEY) === "true"
  );
  const handleDismissBanner = () => {
    sessionStorage.setItem(ADMIN_BANNER_DISMISSED_KEY, "true");
    setBannerDismissed(true);
  };
  const handleNavigateAdmin = () => {
    navigate({ to: "/admin" });
  };
  const rawSearch = useSearch({ strict: false });
  const urlTags = reactExports.useMemo(() => {
    const raw = rawSearch.tags;
    return raw ? raw.split(",").filter(Boolean) : [];
  }, [rawSearch.tags]);
  const urlQ = rawSearch.q ?? "";
  const urlSort = rawSearch.sort ?? Variant_newest_mostLiked_oldest_mostViewed.newest;
  const urlPage = rawSearch.page ? Math.max(0, Number.parseInt(rawSearch.page, 10) - 1) : 0;
  const [searchInput, setSearchInput] = reactExports.useState(urlQ);
  const deferredSearch = reactExports.useDeferredValue(searchInput);
  reactExports.useEffect(() => {
    const t = setTimeout(() => {
      const next = {};
      if (urlTags.length) next.tags = urlTags.join(",");
      if (deferredSearch) next.q = deferredSearch;
      if (urlSort !== Variant_newest_mostLiked_oldest_mostViewed.newest)
        next.sort = urlSort;
      navigate({ to: "/", search: next, replace: true });
    }, 400);
    return () => clearTimeout(t);
  }, [deferredSearch, urlTags, urlSort, navigate]);
  const filter = reactExports.useMemo(
    () => ({
      status: PostStatus.published,
      sortBy: urlSort,
      page: BigInt(urlPage),
      pageSize: BigInt(PAGE_SIZE),
      ...urlTags.length === 1 ? { tag: urlTags[0] } : {},
      ...urlQ ? { search: urlQ } : {}
    }),
    [urlSort, urlPage, urlTags, urlQ]
  );
  const { data: posts, isLoading } = usePosts(filter);
  const allTags = reactExports.useMemo(() => {
    const set = /* @__PURE__ */ new Set();
    for (const p of posts ?? []) {
      for (const t of p.tags) {
        set.add(t);
      }
    }
    return Array.from(set).sort();
  }, [posts]);
  const filteredPosts = reactExports.useMemo(() => {
    if (!posts) return [];
    if (urlTags.length <= 1) return posts;
    return posts.filter((p) => urlTags.every((t) => p.tags.includes(t)));
  }, [posts, urlTags]);
  const hasMore = ((posts == null ? void 0 : posts.length) ?? 0) >= PAGE_SIZE;
  const pushParams = reactExports.useCallback(
    (overrides) => {
      const merged = {
        tags: urlTags.join(",") || void 0,
        q: urlQ || void 0,
        sort: urlSort !== Variant_newest_mostLiked_oldest_mostViewed.newest ? urlSort : void 0,
        page: urlPage > 0 ? String(urlPage + 1) : void 0,
        ...overrides
      };
      const next = {};
      for (const [k, v] of Object.entries(merged)) {
        if (v) next[k] = v;
      }
      navigate({ to: "/", search: next, replace: true });
    },
    [urlTags, urlQ, urlSort, urlPage, navigate]
  );
  const handleTagToggle = (tag) => {
    const next = urlTags.includes(tag) ? urlTags.filter((t) => t !== tag) : [...urlTags, tag];
    pushParams({ tags: next.join(",") || void 0, page: void 0 });
  };
  const handleClearTags = () => pushParams({ tags: void 0, page: void 0 });
  const handleSort = (value) => {
    pushParams({
      sort: value !== Variant_newest_mostLiked_oldest_mostViewed.newest ? value : void 0,
      page: void 0
    });
  };
  const handlePrev = () => {
    if (urlPage > 0) pushParams({ page: String(urlPage) });
  };
  const handleNext = () => {
    if (hasMore) pushParams({ page: String(urlPage + 2) });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background", children: [
    canSeeAdmin && !bannerDismissed && /* @__PURE__ */ jsxRuntimeExports.jsx(
      AdminBanner,
      {
        onNavigate: handleNavigateAdmin,
        onDismiss: handleDismissBanner
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "bg-card border-b border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-w-6xl mx-auto px-4 py-10 md:py-14", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col md:flex-row md:items-end justify-between gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "label-uppercase text-primary mb-2 tracking-widest", children: "BlogSpace" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "heading-lg text-foreground", children: "Ideas worth reading" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-muted-foreground text-base max-w-lg leading-relaxed", children: "Stories, insights and perspectives from our community of writers." })
      ] }),
      canPost && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Button,
        {
          onClick: () => navigate({ to: "/blog/create" }),
          className: "hidden md:flex shrink-0 gap-2",
          "data-ocid": "new-post-btn-header",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SquarePen, { className: "h-4 w-4" }),
            "New Post"
          ]
        }
      )
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-muted/30 border-b border-border sticky top-0 z-20 backdrop-blur-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1 min-w-0 max-w-sm w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            type: "search",
            value: searchInput,
            onChange: (e) => setSearchInput(e.target.value),
            placeholder: "Search posts…",
            className: "pl-9 bg-card border-input",
            "aria-label": "Search posts",
            "data-ocid": "search-input"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SlidersHorizontal,
          {
            className: "h-4 w-4 text-muted-foreground",
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: urlSort, onValueChange: handleSort, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SelectTrigger,
            {
              className: "w-36 bg-card border-input",
              "data-ocid": "sort-select",
              "aria-label": "Sort posts",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {})
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: SORT_OPTIONS.map((opt) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: opt.value, children: opt.label }, opt.value)) })
        ] })
      ] })
    ] }) }),
    (isLoading || allTags.length > 0) && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-background border-b border-border/40", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-w-6xl mx-auto px-4 py-3", children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2 flex-wrap", children: Array.from({ length: 6 }).map((_, i) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-6 w-16 rounded-full" }, i)
    )) }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
      TagFilterBar,
      {
        allTags,
        activeTags: urlTags,
        onToggle: handleTagToggle,
        onClear: handleClearTags
      }
    ) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "max-w-6xl mx-auto px-4 py-8 md:py-10", children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
        "aria-busy": "true",
        "aria-label": "Loading posts",
        children: Array.from({ length: 9 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton
          /* @__PURE__ */ jsxRuntimeExports.jsx(PostCardSkeleton, {}, i)
        ))
      }
    ) : filteredPosts.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        icon: BookOpen,
        title: urlQ || urlTags.length ? "No posts match your filters" : "No posts yet",
        description: urlQ || urlTags.length ? "Try different keywords or clear your filters to browse all posts." : canPost ? "Be the first to publish something great." : "Check back soon — our writers are working on something.",
        action: canPost && !urlQ && !urlTags.length ? {
          label: "Write your first post",
          onClick: () => navigate({ to: "/blog/create" })
        } : urlQ || urlTags.length ? {
          label: "Clear filters",
          onClick: () => {
            setSearchInput("");
            pushParams({
              tags: void 0,
              q: void 0,
              page: void 0
            });
          }
        } : void 0
      }
    ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      urlPage === 0 && filteredPosts.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        PostCard,
        {
          post: filteredPosts[0],
          variant: "featured",
          canEdit: canPost,
          onTagClick: handleTagToggle
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
          "data-ocid": "post-grid",
          children: (urlPage === 0 ? filteredPosts.slice(1) : filteredPosts).map(
            (post) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              PostCard,
              {
                post,
                variant: "grid",
                canEdit: canPost,
                onTagClick: handleTagToggle
              },
              post.id.toString()
            )
          )
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Pagination,
        {
          page: urlPage,
          hasMore,
          onPrev: handlePrev,
          onNext: handleNext
        }
      )
    ] }) }),
    canPost && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => navigate({ to: "/blog/create" }),
        className: "fixed bottom-6 right-6 z-30 flex items-center justify-center h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:opacity-90 transition-smooth md:hidden",
        "aria-label": "Write a new post",
        "data-ocid": "new-post-fab",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(SquarePen, { className: "h-6 w-6" })
      }
    )
  ] });
}
export {
  FeedPage as default
};
