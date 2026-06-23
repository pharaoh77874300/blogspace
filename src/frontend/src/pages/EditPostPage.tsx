import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate, useParams } from "@tanstack/react-router";
import { FileQuestion } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "../components/EmptyState";
import { PostEditor } from "../components/PostEditor";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { useListUsers, usePost, useUpdatePost } from "../hooks/use-blog";
import type { UpdatePostInput } from "../types";

export default function EditPostPage() {
  return (
    <ProtectedRoute require="owner-or-admin">
      <EditPostContent />
    </ProtectedRoute>
  );
}

function EditPostContent() {
  const { id } = useParams({ from: "/blog/edit/$id" });
  const navigate = useNavigate();
  const postId = BigInt(id);

  const { data: post, isLoading } = usePost(postId);
  const updatePost = useUpdatePost();
  const { data: users = [] } = useListUsers();

  const handleSubmit = (
    data: UpdatePostInput | ({ id: bigint } & UpdatePostInput),
  ) => {
    const { id: _id, ...input } = data as { id: bigint } & UpdatePostInput;
    updatePost.mutate(
      { id: postId, input: input as UpdatePostInput },
      {
        onSuccess: () => {
          toast.success("Post updated");
          navigate({ to: "/blog/$id", params: { id } });
        },
        onError: () => toast.error("Failed to update post"),
      },
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    );
  }

  if (!post) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Post not found"
        description="This post may have been removed or doesn't exist."
        action={{ label: "Back to Feed", onClick: () => navigate({ to: "/" }) }}
        className="min-h-[40vh]"
      />
    );
  }

  return (
    <PostEditor
      mode="edit"
      initialData={post}
      users={users}
      onSubmit={handleSubmit}
      isPending={updatePost.isPending}
      backTo={`/blog/${id}`}
      backToLabel="Back to Post"
    />
  );
}
