import { cn } from "@/lib/utils";
import { AtSign } from "lucide-react";
import { useEffect, useRef } from "react";
import type { UserId, UserProfile } from "../types";

interface MentionDropdownProps {
  query: string;
  users: [UserId, UserProfile][];
  onSelect: (handle: string) => void;
  onClose: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export function MentionDropdown({
  query,
  users,
  onSelect,
  onClose,
  className,
  style,
}: MentionDropdownProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = users.filter(([, profile]) =>
    profile.displayName.toLowerCase().includes(query.toLowerCase()),
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  if (filtered.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className={cn(
        "absolute z-50 min-w-[200px] max-h-48 overflow-y-auto",
        "bg-popover border border-border rounded-lg shadow-lg",
        "py-1",
        className,
      )}
      style={style}
      data-ocid="mention-dropdown"
    >
      {filtered.slice(0, 8).map(([userId, profile]) => (
        <button
          key={userId.toText()}
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            onSelect(profile.displayName);
          }}
          className={cn(
            "w-full flex items-center gap-2 px-3 py-2 text-sm",
            "hover:bg-accent hover:text-accent-foreground transition-colors text-left",
          )}
          data-ocid="mention-option"
        >
          <div className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/15 text-primary shrink-0">
            <AtSign className="h-3 w-3" />
          </div>
          <span className="truncate font-medium">{profile.displayName}</span>
        </button>
      ))}
    </div>
  );
}
