import { cn } from "@/lib/utils";

interface TagBadgeProps {
  tag: string;
  onClick?: () => void;
  className?: string;
  active?: boolean;
}

export function TagBadge({ tag, onClick, className, active }: TagBadgeProps) {
  const label = tag.startsWith("#") ? tag : `#${tag}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "badge-tag transition-smooth cursor-pointer",
          "hover:text-foreground hover:border-primary",
          active && "border-primary text-foreground bg-secondary",
          className,
        )}
        data-ocid="tag-badge"
      >
        {label}
      </button>
    );
  }

  return (
    <span className={cn("badge-tag", className)} data-ocid="tag-badge">
      {label}
    </span>
  );
}
