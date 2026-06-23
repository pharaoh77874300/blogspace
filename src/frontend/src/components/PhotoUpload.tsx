import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../types";

interface PhotoEntry {
  blob: ExternalBlob;
  previewUrl: string;
  name: string;
}

interface PhotoUploadProps {
  photos: ExternalBlob[];
  onChange: (photos: ExternalBlob[]) => void;
  disabled?: boolean;
  className?: string;
}

export function PhotoUpload({
  photos,
  onChange,
  disabled,
  className,
}: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  // Keep local preview URLs in sync with props
  const [entries, setEntries] = useState<PhotoEntry[]>(() =>
    photos.map((blob) => ({ blob, previewUrl: blob.getDirectURL(), name: "" })),
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    e.target.value = "";

    setUploading(true);
    setProgress(0);

    const newEntries: PhotoEntry[] = [];
    try {
      for (const file of files) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
          setProgress(pct);
        });
        const previewUrl = URL.createObjectURL(file);
        newEntries.push({ blob, previewUrl, name: file.name });
      }
      const combined = [...entries, ...newEntries];
      setEntries(combined);
      onChange(combined.map((e) => e.blob));
    } catch {
      toast.error("Failed to process photo");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const removePhoto = (idx: number) => {
    const next = entries.filter((_, i) => i !== idx);
    setEntries(next);
    onChange(next.map((e) => e.blob));
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || uploading}
          className="gap-2"
          data-ocid="photo-upload-btn"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          {uploading ? `Uploading… ${progress}%` : "Add Photos"}
        </Button>
        <span className="text-xs text-muted-foreground">
          JPG, PNG, WebP · multiple allowed
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
          data-ocid="photo-file-input"
          aria-label="Upload photos"
        />
      </div>

      {entries.length > 0 && (
        <ul
          className="flex flex-wrap gap-2 list-none p-0 m-0"
          aria-label="Uploaded photos"
        >
          {entries.map((entry, idx) => (
            <li
              key={`${entry.name}-${idx}`}
              className="relative group rounded-lg overflow-hidden border border-border"
            >
              <img
                src={entry.previewUrl}
                alt={entry.name || `Photo ${idx + 1}`}
                className="h-24 w-32 object-cover block"
              />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  className={cn(
                    "absolute top-1 right-1 h-6 w-6 rounded-full",
                    "bg-destructive text-destructive-foreground",
                    "flex items-center justify-center",
                    "opacity-0 group-hover:opacity-100 transition-smooth",
                    "focus-visible:opacity-100",
                  )}
                  aria-label={`Remove photo ${idx + 1}`}
                  data-ocid="photo-remove-btn"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
