import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { Edit2, Eye, Heart } from "lucide-react";
import type { BlogPostPublic } from "../types";
import { PostStatus } from "../types";
import { AuthorCard } from "./AuthorCard";
import { TagBadge } from "./TagBadge";

interface PostCardProps {
  post: BlogPostPublic;
  variant?: "featured" | "grid" | "list";
  authorName?: string;
  canEdit?: boolean;
  onTagClick?: (tag: string) => void;
  className?: string;
}

function estimateReadTime(content: string): number {
  return Math.max(1, Math.round(content.split(" ").length / 200));
}

function formatCount(n: bigint): string {
  const num = Number(n);
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

function getExcerpt(content: string, maxLength = 150): string {
  if (content.length <= maxLength) return content;
  return `${content.slice(0, maxLength).trimEnd()}…`;
}

export function PostCard({
  post,
  variant = "grid",
  authorName,
  canEdit,
  onTagClick,
  className,
}: PostCardProps) {
  const navigate = useNavigate();
  const readTime = estimateReadTime(post.content);
  const photoUrl = post.photos[0]?.getDirectURL();

  const handleCardClick = () => {
    navigate({ to: "/blog/$id", params: { id: post.id.toString() } });
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate({ to: "/blog/edit/$id", params: { id: post.id.toString() } });
  };

  if (variant === "featured") {
    return (
      <Card
        className={cn(
          "card-elevated overflow-hidden cursor-pointer group transition-smooth hover:shadow-md",
          className,
        )}
        onClick={handleCardClick}
        data-ocid="post-card-featured"
      >
        {photoUrl && (
          <div className="relative h-56 overflow-hidden">
            <img
              src={photoUrl}
              alt={post.title}
              className="w-full h-full object-cover transition-smooth group-hover:scale-105"
            />
          </div>
        )}
        <CardContent className="p-6 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <AuthorCard
              displayName={authorName ?? `${post.authorId.slice(0, 8)}…`}
              readTime={readTime}
              size="sm"
            />
            <div className="flex items-center gap-2">
              {post.status === PostStatus.draft && (
                <Badge variant="outline" className="text-xs shrink-0">
                  Draft
                </Badge>
              )}
              {canEdit && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 shrink-0"
                  onClick={handleEdit}
                  aria-label="Edit post"
                  data-ocid="post-card-edit"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
          <h2 className="heading-display text-xl leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200">
            {post.title}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 4).map((tag) => (
              <TagBadge
                key={tag}
                tag={tag}
                onClick={onTagClick ? () => onTagClick(tag) : undefined}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {getExcerpt(post.content)}
          </p>
          <div className="flex items-center gap-4 pt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Heart className="h-3.5 w-3.5" />
              {formatCount(post.likeCount)}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {formatCount(post.viewCount)}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "card-elevated overflow-hidden cursor-pointer group transition-smooth hover:shadow-md",
        className,
      )}
      onClick={handleCardClick}
      data-ocid="post-card"
    >
      {photoUrl && variant === "grid" && (
        <div className="relative h-44 overflow-hidden">
          <img
            src={photoUrl}
            alt={post.title}
            className="w-full h-full object-cover transition-smooth group-hover:scale-105"
          />
        </div>
      )}
      <CardContent
        className={cn(
          "space-y-2.5",
          photoUrl && variant === "grid" ? "p-4" : "p-5",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <AuthorCard
            displayName={authorName ?? `${post.authorId.slice(0, 8)}…`}
            readTime={readTime}
            size="sm"
          />
          <div className="flex items-center gap-1.5">
            {post.status === PostStatus.draft && (
              <Badge variant="outline" className="text-xs">
                Draft
              </Badge>
            )}
            {canEdit && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0"
                onClick={handleEdit}
                aria-label="Edit post"
                data-ocid="post-card-edit"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
        <h3 className="heading-display text-lg leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200">
          {post.title}
        </h3>
        <div className="flex flex-wrap gap-1">
          {post.tags.slice(0, 3).map((tag) => (
            <TagBadge
              key={tag}
              tag={tag}
              onClick={
                onTagClick
                  ? (((e) => {
                      e?.stopPropagation?.();
                      onTagClick(tag);
                    }) as () => void)
                  : undefined
              }
            />
          ))}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {getExcerpt(post.content, 120)}
        </p>
        <div className="flex items-center gap-4 pt-0.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Heart className="h-3 w-3" />
            {formatCount(post.likeCount)}
          </span>
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {formatCount(post.viewCount)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
