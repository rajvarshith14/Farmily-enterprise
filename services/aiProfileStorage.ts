import { FarmerAIProfile, User } from "../types";

const LEGACY_KEY = "farmily_ai_profile";

const getUserProfileKey = (user: User | null | undefined) => {
  const userId = user?.id || user?.farmerId;
  return userId ? `farmily_ai_profile_${userId}` : null;
};

export const readAIProfile = (user: User | null | undefined): FarmerAIProfile | null => {
  const userKey = getUserProfileKey(user);
  const scoped = userKey ? localStorage.getItem(userKey) : null;
  const raw = scoped || localStorage.getItem(LEGACY_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as FarmerAIProfile;
  } catch {
    return null;
  }
};

export const writeAIProfile = (user: User | null | undefined, profile: FarmerAIProfile) => {
  localStorage.setItem(LEGACY_KEY, JSON.stringify(profile));
  const userKey = getUserProfileKey(user);
  if (userKey) {
    localStorage.setItem(userKey, JSON.stringify(profile));
  }
};

export const syncAIProfileForUser = (user: User | null | undefined) => {
  const profile = readAIProfile(user);
  if (profile) {
    localStorage.setItem(LEGACY_KEY, JSON.stringify(profile));
    return true;
  }

  localStorage.removeItem(LEGACY_KEY);
  return false;
};

export const clearCurrentAIProfileAlias = () => {
  localStorage.removeItem(LEGACY_KEY);
};
