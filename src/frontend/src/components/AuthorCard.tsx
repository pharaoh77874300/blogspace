import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PostRole } from "../types";

interface AuthorCardProps {
  displayName: string;
  role?: PostRole;
  joinedAt?: bigint;
  readTime?: number;
  size?: "sm" | "md";
  className?: string;
}

const roleColors: Record<PostRole, string> = {
  [PostRole.owner]: "bg-accent text-accent-foreground",
  [PostRole.admin]: "bg-primary text-primary-foreground",
  [PostRole.viewer]: "bg-secondary text-secondary-foreground",
};

const roleLabels: Record<PostRole, string> = {
  [PostRole.owner]: "Owner",
  [PostRole.admin]: "Admin",
  [PostRole.viewer]: "Viewer",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function AuthorCard({
  displayName,
  role,
  readTime,
  size = "md",
  className,
}: AuthorCardProps) {
  const avatarSize = size === "sm" ? "h-7 w-7 text-xs" : "h-9 w-9 text-sm";

  return (
    <div
      className={cn("flex items-center gap-2.5", className)}
      data-ocid="author-card"
    >
      <Avatar className={avatarSize}>
        <AvatarFallback className="bg-muted text-muted-foreground font-semibold">
          {getInitials(displayName)}
        </AvatarFallback>
      </Avatar>
      <div className="flex items-center gap-2 min-w-0">
        <span
          className={cn(
            "font-medium text-foreground truncate",
            size === "sm" ? "text-sm" : "text-sm",
          )}
        >
          {displayName}
        </span>
        {role && role !== PostRole.viewer && (
          <Badge
            className={cn("text-xs px-1.5 py-0 shrink-0", roleColors[role])}
          >
            {roleLabels[role]}
          </Badge>
        )}
        {readTime !== undefined && (
          <span className="text-xs text-muted-foreground shrink-0">
            · {readTime} min read
          </span>
        )}
      </div>
    </div>
  );
}
