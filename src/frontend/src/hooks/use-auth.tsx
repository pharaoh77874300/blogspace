import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import { createActor } from "../backend";
import type { UserProfile } from "../types";
import { PostRole } from "../types";

interface AuthContextValue {
  principal: string | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  profile: UserProfile | null;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
  refetchProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  principal: null,
  isLoggedIn: false,
  isAdmin: false,
  isOwner: false,
  profile: null,
  isLoading: true,
  login: () => {},
  logout: () => {},
  refetchProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const { identity, loginStatus, login, clear } = useInternetIdentity();
  const { actor, isFetching } = useActor(createActor);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isLoggedIn = loginStatus === "success" && !!identity;
  const principal = isLoggedIn ? identity.getPrincipal().toText() : null;
  const isAdmin = profile?.role === PostRole.admin;
  const isOwner = profile?.role === PostRole.owner;

  const refetchProfile = useCallback(async () => {
    if (!actor || isFetching || !isLoggedIn) {
      setProfile(null);
      setIsLoading(false);
      return;
    }
    try {
      const p = await actor.getCallerUserProfile();
      setProfile(p ?? null);
    } catch {
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, [actor, isFetching, isLoggedIn]);

  useEffect(() => {
    if (loginStatus === "idle" || loginStatus === "logging-in") {
      setIsLoading(true);
      return;
    }
    if (!isLoggedIn) {
      setProfile(null);
      setIsLoading(false);
      return;
    }
    refetchProfile();
  }, [refetchProfile, isLoggedIn, loginStatus]);

  return (
    <AuthContext.Provider
      value={{
        principal,
        isLoggedIn,
        isAdmin,
        isOwner,
        profile,
        isLoading,
        login,
        logout: clear,
        refetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
