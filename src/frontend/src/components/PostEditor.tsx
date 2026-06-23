import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Save, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { toast } from "sonner";
import type {
  BlogPostPublic,
  CreatePostInput,
  ExternalBlob,
  UpdatePostInput,
  UserId,
  UserProfile,
} from "../types";
import { PostStatus } from "../types";
import { MentionDropdown } from "./MentionDropdown";
import { PhotoUpload } from "./PhotoUpload";
import { TagInput } from "./TagInput";

// ─── Quill config ─────────────────────────────────────────────────────────────

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "blockquote"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link"],
    ["clean"],
  ],
};
const QUILL_FORMATS = [
  "header",
  "bold",
  "italic",
  "underline",
  "blockquote",
  "list",
  "link",
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface PostEditorProps {
  mode: "create" | "edit";
  initialData?: BlogPostPublic;
  users: [UserId, UserProfile][];
  onSubmit: (
    data: CreatePostInput | ({ id: bigint } & UpdatePostInput),
  ) => void;
  isPending: boolean;
  backTo?: string;
  backToLabel?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function PostEditor({
  mode,
  initialData,
  users,
  onSubmit,
  isPending,
  backTo = "/",
  backToLabel = "Back to Feed",
}: PostEditorProps) {
  const navigate = useNavigate();

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [tags, setTags] = useState<string[]>(initialData?.tags ?? []);
  const [photos, setPhotos] = useState<ExternalBlob[]>(
    initialData?.photos ?? [],
  );
  const [status, setStatus] = useState<PostStatus>(
    initialData?.status ?? PostStatus.draft,
  );

  // Mention state
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionCoords, setMentionCoords] = useState({ top: 0, left: 0 });
  const quillRef = useRef<ReactQuill>(null);
  const editorWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setContent(initialData.content);
      setTags(initialData.tags);
      setPhotos(initialData.photos);
      setStatus(initialData.status);
    }
  }, [initialData]);

  const closeMention = useCallback(() => {
    setMentionOpen(false);
    setMentionQuery("");
  }, []);

  const handleContentChange = useCallback(
    (
      value: string,
      _delta: unknown,
      _source: unknown,
      editor: { getText(): string; getSelection(): { index: number } | null },
    ) => {
      setContent(value);

      // Detect @mention
      const sel = editor.getSelection();
      if (!sel) {
        closeMention();
        return;
      }
      const text = editor.getText().slice(0, sel.index);
      const atIdx = text.lastIndexOf("@");
      if (atIdx === -1) {
        closeMention();
        return;
      }
      const query = text.slice(atIdx + 1);
      if (/\s/.test(query)) {
        closeMention();
        return;
      }
      setMentionQuery(query);
      setMentionOpen(true);

      // Position dropdown relative to editor wrapper
      const editorEl = editorWrapperRef.current;
      if (!editorEl) return;
      try {
        const quill = quillRef.current?.getEditor();
        if (!quill) return;
        const bounds = quill.getBounds(sel.index);
        if (bounds) {
          setMentionCoords({
            top: (bounds as { top: number; bottom: number }).bottom + 4,
            left: (bounds as { left: number }).left,
          });
        }
      } catch {
        // ignore
      }
    },
    [closeMention],
  );

  const insertMention = useCallback(
    (displayName: string) => {
      const quill = quillRef.current?.getEditor();
      if (!quill) {
        closeMention();
        return;
      }
      const sel = quill.getSelection();
      if (!sel) {
        closeMention();
        return;
      }
      const text = quill.getText(0, sel.index);
      const atIdx = text.lastIndexOf("@");
      if (atIdx === -1) {
        closeMention();
        return;
      }
      // Replace @query with @displayName
      quill.deleteText(atIdx, sel.index - atIdx);
      quill.insertText(atIdx, `@${displayName} `);
      quill.setSelection(atIdx + displayName.length + 2, 0);
      closeMention();
    },
    [closeMention],
  );

  const titleMissing = !title.trim();
  const contentMissing = !content.replace(/<(.|\n)*?>/g, "").trim();
  const canSubmit = !titleMissing && !contentMissing && !isPending;

  const handleSubmit = () => {
    if (titleMissing || contentMissing) {
      toast.error("Title and content are required");
      return;
    }
    if (mode === "edit" && initialData) {
      onSubmit({ id: initialData.id, title, content, tags, photos, status });
    } else {
      onSubmit({ title, content, tags, photos, status } as CreatePostInput);
    }
  };

  const isPublished = status === PostStatus.published;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({ to: backTo })}
          className="gap-1.5 -ml-2"
          aria-label={backToLabel}
          data-ocid="editor-back-btn"
        >
          <ArrowLeft className="h-4 w-4" />
          {backToLabel}
        </Button>
        <h1 className="heading-display text-2xl text-foreground">
          {mode === "create" ? "New Post" : "Edit Post"}
        </h1>
      </div>

      <div className="card-elevated p-6 space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <Label
            htmlFor="post-title"
            className="label-uppercase text-muted-foreground"
          >
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="post-title"
            placeholder="Your post title…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isPending}
            className={cn(
              "text-lg font-display",
              titleMissing && title !== "" && "border-destructive",
            )}
            data-ocid="editor-title"
          />
        </div>

        {/* Rich-text editor with @mention */}
        <div className="space-y-2">
          <Label className="label-uppercase text-muted-foreground">
            Content <span className="text-destructive">*</span>
          </Label>
          <div
            ref={editorWrapperRef}
            className="relative quill-dark"
            data-ocid="editor-content"
          >
            <ReactQuill
              ref={quillRef}
              theme="snow"
              value={content}
              onChange={
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                handleContentChange as any
              }
              modules={QUILL_MODULES}
              formats={QUILL_FORMATS}
              readOnly={isPending}
              placeholder="Write your post here…  type @ to mention someone"
            />
            {mentionOpen && (
              <MentionDropdown
                query={mentionQuery}
                users={users}
                onSelect={insertMention}
                onClose={closeMention}
                style={{ top: mentionCoords.top, left: mentionCoords.left }}
              />
            )}
          </div>
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label className="label-uppercase text-muted-foreground">Tags</Label>
          <TagInput
            tags={tags}
            onChange={setTags}
            disabled={isPending}
            dataOcidPrefix="editor-tag"
          />
        </div>

        {/* Photos */}
        <div className="space-y-2">
          <Label className="label-uppercase text-muted-foreground">
            Photos
          </Label>
          <PhotoUpload
            photos={photos}
            onChange={setPhotos}
            disabled={isPending}
          />
        </div>

        {/* Status toggle */}
        <div className="flex items-center gap-3 py-1 border-t border-border pt-4">
          <Switch
            id="post-status"
            checked={isPublished}
            onCheckedChange={(v) =>
              setStatus(v ? PostStatus.published : PostStatus.draft)
            }
            disabled={isPending}
            data-ocid="editor-status-toggle"
            aria-label="Toggle publish status"
          />
          <Label htmlFor="post-status" className="cursor-pointer select-none">
            {isPublished ? (
              <span className="text-primary font-medium">Published</span>
            ) : (
              <span className="text-muted-foreground">Draft</span>
            )}
          </Label>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="gap-2"
            data-ocid="editor-submit-btn"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPublished ? (
              <Send className="h-4 w-4" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isPending ? "Saving…" : isPublished ? "Publish" : "Save Draft"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate({ to: backTo })}
            disabled={isPending}
            data-ocid="editor-cancel-btn"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
