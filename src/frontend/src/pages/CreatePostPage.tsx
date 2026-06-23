import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { PostEditor } from "../components/PostEditor";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { useCreatePost, useListUsers } from "../hooks/use-blog";
import type { CreatePostInput } from "../types";

export default function CreatePostPage() {
  return (
    <ProtectedRoute require="owner-or-admin">
      <CreatePostContent />
    </ProtectedRoute>
  );
}

function CreatePostContent() {
  const navigate = useNavigate();
  const createPost = useCreatePost();
  const { data: users = [] } = useListUsers();

  const handleSubmit = (
    data:
      | CreatePostInput
      | ({ id: bigint } & {
          title: string;
          content: string;
          tags: string[];
          photos: unknown[];
          status: unknown;
        }),
  ) => {
    const input = data as CreatePostInput;
    createPost.mutate(input, {
      onSuccess: (id) => {
        toast.success(
          input.status === "published" ? "Post published!" : "Draft saved",
        );
        navigate({ to: "/blog/$id", params: { id: id.toString() } });
      },
      onError: () => toast.error("Failed to create post"),
    });
  };

  return (
    <PostEditor
      mode="create"
      users={users}
      onSubmit={handleSubmit}
      isPending={createPost.isPending}
      backTo="/"
      backToLabel="Back to Feed"
    />
  );
}
