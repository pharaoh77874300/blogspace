import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { BookOpen, LogIn, LogOut, Menu, PenSquare, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/use-auth";
import {
  saveSeenCommentCount,
  useAllComments,
  useUnreadCommentCount,
} from "../hooks/use-blog";
import { PostRole } from "../types";

interface NavItem {
  label: string;
  to: string;
  icon?: React.ElementType;
  requireAuth?: boolean;
  requireRole?: "admin" | "owner-or-admin";
  isAdmin?: boolean;
}

const navItems: NavItem[] = [
  { label: "Feed", to: "/", icon: BookOpen },
  {
    label: "Admin",
    to: "/admin",
    requireRole: "owner-or-admin",
    isAdmin: true,
  },
];

const roleColors: Record<PostRole, string> = {
  [PostRole.owner]: "bg-accent text-accent-foreground",
  [PostRole.admin]: "bg-primary text-primary-foreground",
  [PostRole.viewer]: "bg-muted text-muted-foreground",
};

const roleLabels: Record<PostRole, string> = {
  [PostRole.owner]: "Owner",
  [PostRole.admin]: "Admin",
  [PostRole.viewer]: "Viewer",
};

interface LayoutProps {
  children: ReactNode;
}

// ─── Admin badge ─────────────────────────────────────────────────────────────

function AdminNavBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span
      className="inline-flex items-center justify-center min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold leading-none"
      aria-label={`${count} new comment${count !== 1 ? "s" : ""}`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function Layout({ children }: LayoutProps) {
  const { isLoggedIn, isAdmin, isOwner, profile, login, logout } = useAuth();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const canCreate = isAdmin || isOwner;
  const canSeeAdmin = isAdmin || isOwner;

  // Unread comment badge — hooks always called unconditionally
  const rawUnreadCount = useUnreadCommentCount();
  const { data: allComments = [] } = useAllComments();
  const unreadCount = canSeeAdmin ? rawUnreadCount : 0;

  // When navigating to /admin, mark all comments as seen
  useEffect(() => {
    if (
      canSeeAdmin &&
      (currentPath === "/admin" || currentPath.startsWith("/admin"))
    ) {
      saveSeenCommentCount(allComments.length);
    }
  }, [currentPath, allComments.length, canSeeAdmin]);

  // Keyboard shortcut: Ctrl+Shift+A / Cmd+Shift+A → navigate to /admin
  useEffect(() => {
    if (!canSeeAdmin) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not trigger when typing in inputs/textareas/contenteditable
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "A") {
        e.preventDefault();
        navigate({ to: "/admin" });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canSeeAdmin, navigate]);

  const isActive = (to: string) =>
    to === "/" ? currentPath === "/" : currentPath.startsWith(to);

  const visibleNavItems = navItems.filter((item) => {
    if (item.requireRole === "owner-or-admin") return isAdmin || isOwner;
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="sticky top-0 z-40 bg-card border-b border-border shadow-sm"
        data-ocid="nav-header"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 transition-smooth hover:opacity-80"
            data-ocid="nav-logo"
          >
            <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
            <span className="font-display font-bold text-lg text-foreground">
              BlogSpace
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {visibleNavItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-smooth",
                  isActive(item.to)
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
                )}
                data-ocid={`nav-item-${item.label.toLowerCase()}`}
                title={item.isAdmin ? "Admin Panel (Ctrl+Shift+A)" : undefined}
              >
                {item.icon && (
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                )}
                {item.label}
                {item.to === "/admin" && <AdminNavBadge count={unreadCount} />}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {isLoggedIn && profile && (
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-sm text-muted-foreground truncate max-w-[120px]">
                  {profile.displayName}
                </span>
                <Badge className={cn("text-xs", roleColors[profile.role])}>
                  {roleLabels[profile.role]}
                </Badge>
              </div>
            )}
            {canCreate && (
              <Link to="/blog/create" data-ocid="nav-create-post">
                <Button
                  size="sm"
                  className="hidden sm:flex items-center gap-1.5"
                >
                  <PenSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  New Post
                </Button>
              </Link>
            )}
            {isLoggedIn ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="gap-1.5"
                data-ocid="nav-logout"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={login}
                className="gap-1.5"
                data-ocid="nav-login"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign In
              </Button>
            )}
            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden h-8 w-8 p-0"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              data-ocid="nav-mobile-toggle"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div
            className="md:hidden border-t border-border bg-card"
            data-ocid="nav-mobile-menu"
          >
            <nav className="px-4 py-3 space-y-1" aria-label="Mobile navigation">
              {visibleNavItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-smooth",
                    isActive(item.to)
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
                  )}
                >
                  {item.icon && (
                    <item.icon className="h-4 w-4" aria-hidden="true" />
                  )}
                  {item.label}
                  {item.to === "/admin" && (
                    <AdminNavBadge count={unreadCount} />
                  )}
                </Link>
              ))}
              {canCreate && (
                <Link
                  to="/blog/create"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-primary hover:bg-secondary/60"
                >
                  <PenSquare className="h-4 w-4" aria-hidden="true" />
                  New Post
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1 bg-background" id="main-content">
        {children}
      </main>

      {/* Footer */}
      <footer
        className="bg-card border-t border-border mt-auto"
        data-ocid="footer"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Separator className="mb-6" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span className="font-display font-semibold text-foreground">
                BlogSpace
              </span>
            </div>
            <p>
              © {new Date().getFullYear()}. Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline transition-smooth"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
