import { CartItem, CommunityFeed, CropCalendarContent, FarmilyConnectPost, LearningContent, MarketFarmer, MarketNewsArticle, MarketProduct, User, UserRole } from "../types";

const resolveApiBase = () => {
  const explicitBase = import.meta.env.VITE_API_BASE_URL;
  if (explicitBase) {
    return explicitBase.replace(/\/$/, "");
  }

  if (typeof window !== "undefined" && window.location.port === "3000") {
    return `${window.location.protocol}//${window.location.hostname}:4000/api`;
  }

  return "/api";
};

const API_BASE = resolveApiBase();
const TOKEN_KEY = "farmily_token";

type AuthPayload = {
  token: string;
  user: User;
};

type ProfileUpdateInput = {
  name?: string;
  email?: string;
  phone?: string;
  bio?: string;
  profileImage?: string;
  location?: {
    city: string;
    state: string;
  };
};

const getAuthHeaders = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
        ...(options.headers || {})
      },
      ...options
    });
  } catch {
    throw new Error("Backend connection failed. Start `npm run dev` and try again.");
  }

  const raw = await response.text();
  const data = raw ? (() => {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  })() : null;

  if (!response.ok) {
    throw new Error((data && typeof data === "object" && "error" in data ? String((data as any).error) : "") || `Request failed (${response.status})`);
  }

  if (data === null) {
    throw new Error("Server returned an invalid response.");
  }

  return data as T;
};

export const persistAuth = (payload: AuthPayload) => {
  localStorage.setItem(TOKEN_KEY, payload.token);
  localStorage.setItem("farmily_user", JSON.stringify(payload.user));
};

export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("farmily_user");
};

export const registerUser = async (input: {
  name: string;
  identifier: string;
  password: string;
  role: UserRole;
  email?: string;
  phone?: string;
}) => {
  return request<AuthPayload>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input)
  });
};

export const loginUser = async (input: {
  identifier: string;
  password: string;
  role: UserRole;
}) => {
  return request<AuthPayload>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input)
  });
};

export const fetchCurrentUser = async () => {
  return request<{ user: User }>("/me");
};

export const updateProfile = async (input: ProfileUpdateInput) => {
  return request<{ user: User }>("/profile", {
    method: "PUT",
    body: JSON.stringify(input)
  });
};

export const fetchMarketplace = async () => {
  return request<{ farmers: MarketFarmer[]; products: MarketProduct[] }>("/marketplace");
};

export const fetchListings = async (farmerId: string) => {
  return request<{ listings: any[] }>(`/listings?farmerId=${encodeURIComponent(farmerId)}`);
};

export const createListing = async (listing: Record<string, unknown>) => {
  return request<{ listing: any }>("/listings", {
    method: "POST",
    body: JSON.stringify(listing)
  });
};

export const deleteListingById = async (listingId: string) => {
  return request<{ ok: boolean }>(`/listings/${listingId}`, {
    method: "DELETE"
  });
};

export const createOrder = async (payload: {
  items: CartItem[];
  paymentMethod: string;
  subtotal: number;
  bulkDiscount: number;
  deliveryFee: number;
  platformFee: number;
  total: number;
}) => {
  return request<{ order: any }>("/orders", {
    method: "POST",
    body: JSON.stringify(payload)
  });
};

export const fetchCommunityFeed = async () => {
  return request<CommunityFeed>("/community");
};

export const fetchLearningContent = async () => {
  return request<LearningContent>("/learning/content");
};

export const fetchMarketNews = async () => {
  const payload = await request<{ articles: MarketNewsArticle[] }>("/learning/news");
  return payload.articles;
};

export const fetchCropCalendar = async () => {
  const payload = await request<{ regions: CropCalendarContent }>("/learning/calendar");
  return payload.regions;
};

export const createCommunityPost = async (payload: {
  category: string;
  content: string;
  mediaAssets?: { type: "image" | "video"; url: string; thumbnail?: string }[];
}) => {
  return request<{ post: FarmilyConnectPost }>("/community/posts", {
    method: "POST",
    body: JSON.stringify(payload)
  });
};

export const toggleCommunityPostLike = async (postId: string) => {
  return request<{ post: FarmilyConnectPost }>(`/community/posts/${postId}/like`, {
    method: "POST"
  });
};
