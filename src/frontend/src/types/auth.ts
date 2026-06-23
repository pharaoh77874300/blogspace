export interface AuthState {
  principal: string | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  profile: import("../backend.d").UserProfile | null;
  isLoading: boolean;
}
