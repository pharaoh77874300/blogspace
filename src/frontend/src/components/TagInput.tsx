import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Tag, X } from "lucide-react";

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
  className?: string;
  dataOcidPrefix?: string;
}

export function TagInput({
  tags,
  onChange,
  disabled,
  className,
  dataOcidPrefix = "tag",
}: TagInputProps) {
  const addTag = (raw: string) => {
    const t = raw.trim().replace(/^#/, "").toLowerCase();
    if (t && !tags.includes(t)) onChange([...tags, t]);
  };

  const removeTag = (tag: string) => onChange(tags.filter((t) => t !== tag));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = (e.currentTarget as HTMLInputElement).value;
      addTag(val);
      e.currentTarget.value = "";
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value.trim()) {
      addTag(e.target.value);
      e.target.value = "";
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative">
        <Tag
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none"
          aria-hidden="true"
        />
        <Input
          placeholder="Add tags… press Enter or comma to add"
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          disabled={disabled}
          className="pl-9"
          data-ocid={`${dataOcidPrefix}-input`}
          aria-label="Add tag"
        />
      </div>
      {tags.length > 0 && (
        <ul
          className="flex flex-wrap gap-1.5 list-none p-0 m-0"
          aria-label="Tags"
        >
          {tags.map((tag) => (
            <li key={tag}>
              <Badge variant="secondary" className="gap-1 pr-1 group">
                #{tag}
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove tag ${tag}`}
                    className="rounded-full hover:bg-destructive/20 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
