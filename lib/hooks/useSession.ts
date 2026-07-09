"use client";

import { useSyncExternalStore } from "react";
import {
  getCurrentProfile,
  getSession,
  loginWithEmail,
  loginWithMagicLink,
  logout,
  subscribeSession,
  type Session,
} from "@/lib/auth/session";
import type { Profile } from "@/lib/types/entities";

export function useSession(): {
  session: Session | null;
  profile: Profile | undefined;
  login: typeof loginWithEmail;
  loginMagic: typeof loginWithMagicLink;
  logout: typeof logout;
} {
  const session = useSyncExternalStore(
    subscribeSession,
    getSession,
    () => null
  );
  const profile = session ? getCurrentProfile() : undefined;
  return {
    session,
    profile,
    login: loginWithEmail,
    loginMagic: loginWithMagicLink,
    logout,
  };
}
