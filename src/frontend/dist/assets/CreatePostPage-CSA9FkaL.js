import { j as jsxRuntimeExports, u as useNavigate, v as useCreatePost, w as useListUsers, p as ue } from "./index-Ck_90H1p.js";
import { P as PostEditor } from "./PostEditor-DLnCQp3P.js";
import { P as ProtectedRoute } from "./ProtectedRoute-CnxdlXrc.js";
import "./input-CljrFwtl.js";
import "./EmptyState-5mG2yV0i.js";
import "./index-BSDGI2Wr.js";
import "./send-D4TvBHa-.js";
function CreatePostPage() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ProtectedRoute, { require: "owner-or-admin", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CreatePostContent, {}) });
}
function CreatePostContent() {
  const navigate = useNavigate();
  const createPost = useCreatePost();
  const { data: users = [] } = useListUsers();
  const handleSubmit = (data) => {
    const input = data;
    createPost.mutate(input, {
      onSuccess: (id) => {
        ue.success(
          input.status === "published" ? "Post published!" : "Draft saved"
        );
        navigate({ to: "/blog/$id", params: { id: id.toString() } });
      },
      onError: () => ue.error("Failed to create post")
    });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    PostEditor,
    {
      mode: "create",
      users,
      onSubmit: handleSubmit,
      isPending: createPost.isPending,
      backTo: "/",
      backToLabel: "Back to Feed"
    }
  );
}
export {
  CreatePostPage as default
};
