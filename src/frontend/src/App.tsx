import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { Suspense, lazy } from "react";
import { Layout } from "./components/Layout";
import { LoadingSpinner } from "./components/LoadingSpinner";
import { AuthProvider } from "./hooks/use-auth";

const FeedPage = lazy(() => import("./pages/FeedPage"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const CreatePostPage = lazy(() => import("./pages/CreatePostPage"));
const EditPostPage = lazy(() => import("./pages/EditPostPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));

const PageSuspense = ({ children }: { children: React.ReactNode }) => (
  <Suspense
    fallback={
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" label="Loading…" />
      </div>
    }
  >
    {children}
  </Suspense>
);

// ─── Routes ───────────────────────────────────────────────────────────────────

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const feedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <PageSuspense>
      <FeedPage />
    </PageSuspense>
  ),
});

const blogPostRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/blog/$id",
  component: () => (
    <PageSuspense>
      <BlogPostPage />
    </PageSuspense>
  ),
});

const createPostRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/blog/create",
  component: () => (
    <PageSuspense>
      <CreatePostPage />
    </PageSuspense>
  ),
});

const editPostRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/blog/edit/$id",
  component: () => (
    <PageSuspense>
      <EditPostPage />
    </PageSuspense>
  ),
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: () => (
    <PageSuspense>
      <AdminPage />
    </PageSuspense>
  ),
});

const routeTree = rootRoute.addChildren([
  feedRoute,
  createPostRoute,
  editPostRoute,
  blogPostRoute,
  adminRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster richColors position="top-right" />
      </AuthProvider>
    </ThemeProvider>
  );
}
