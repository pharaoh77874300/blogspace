import { c as createLucideIcon, j as jsxRuntimeExports, h as useParams, u as useNavigate, i as usePost, x as useUpdatePost, w as useListUsers, p as ue } from "./index-Ck_90H1p.js";
import { S as Skeleton } from "./skeleton-DkpX4TNR.js";
import { E as EmptyState } from "./EmptyState-5mG2yV0i.js";
import { P as PostEditor } from "./PostEditor-DLnCQp3P.js";
import { P as ProtectedRoute } from "./ProtectedRoute-CnxdlXrc.js";
import "./input-CljrFwtl.js";
import "./index-BSDGI2Wr.js";
import "./send-D4TvBHa-.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 17h.01", key: "p32p05" }],
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z", key: "1mlx9k" }],
  ["path", { d: "M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3", key: "mhlwft" }]
];
const FileQuestion = createLucideIcon("file-question", __iconNode);
function EditPostPage() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ProtectedRoute, { require: "owner-or-admin", children: /* @__PURE__ */ jsxRuntimeExports.jsx(EditPostContent, {}) });
}
function EditPostContent() {
  const { id } = useParams({ from: "/blog/edit/$id" });
  const navigate = useNavigate();
  const postId = BigInt(id);
  const { data: post, isLoading } = usePost(postId);
  const updatePost = useUpdatePost();
  const { data: users = [] } = useListUsers();
  const handleSubmit = (data) => {
    const { id: _id, ...input } = data;
    updatePost.mutate(
      { id: postId, input },
      {
        onSuccess: () => {
          ue.success("Post updated");
          navigate({ to: "/blog/$id", params: { id } });
        },
        onError: () => ue.error("Failed to update post")
      }
    );
  };
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-3xl mx-auto px-4 py-10 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-8 w-48" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-12 w-full" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-64 w-full" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-10 w-32" })
    ] });
  }
  if (!post) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        icon: FileQuestion,
        title: "Post not found",
        description: "This post may have been removed or doesn't exist.",
        action: { label: "Back to Feed", onClick: () => navigate({ to: "/" }) },
        className: "min-h-[40vh]"
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    PostEditor,
    {
      mode: "edit",
      initialData: post,
      users,
      onSubmit: handleSubmit,
      isPending: updatePost.isPending,
      backTo: `/blog/${id}`,
      backToLabel: "Back to Post"
    }
  );
}
export {
  EditPostPage as default
};
