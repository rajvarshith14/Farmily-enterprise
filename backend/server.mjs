import { createServer } from "node:http";
import { randomUUID, createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { seedData } from "./seedData.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "data");
const dbFile = join(dataDir, "db.json");
const port = Number(process.env.PORT || 4000);

const ensureDb = () => {
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }
  if (!existsSync(dbFile)) {
    writeFileSync(dbFile, JSON.stringify(seedData, null, 2));
  }
};

const readDb = () => {
  ensureDb();
  const parsed = JSON.parse(readFileSync(dbFile, "utf8"));
  let mutated = false;

  for (const key of ["users", "farmers", "products", "listings", "orders", "sessions", "communityPosts", "communitySchemes", "learningContent", "marketNews", "cropCalendarRegions"]) {
    if (parsed[key] === undefined) {
      parsed[key] = structuredClone(seedData[key]);
      mutated = true;
    }
  }

  parsed.users = (parsed.users || []).map((user) => {
    const nextUser = {
      email: user.email || (String(user.identifier || "").includes("@") ? user.identifier : ""),
      phone: user.phone || "",
      identifier: user.identifier || "",
      ...user
    };
    if (nextUser.email !== user.email || nextUser.phone !== user.phone || nextUser.identifier !== user.identifier) {
      mutated = true;
    }
    return nextUser;
  });

  const mergeSeedById = (existingItems = [], seedItems = []) => {
    const existingIds = new Set(existingItems.map((item) => item.id));
    const missing = seedItems.filter((item) => !existingIds.has(item.id));
    if (missing.length > 0) {
      mutated = true;
      return [...existingItems, ...structuredClone(missing)];
    }
    return existingItems;
  };

  parsed.communityPosts = mergeSeedById(parsed.communityPosts, seedData.communityPosts);
  parsed.communitySchemes = mergeSeedById(parsed.communitySchemes, seedData.communitySchemes);
  parsed.marketNews = mergeSeedById(parsed.marketNews, seedData.marketNews);
  parsed.farmers = mergeSeedById(parsed.farmers, seedData.farmers);
  parsed.products = mergeSeedById(parsed.products, seedData.products);

  if (!parsed.learningContent || typeof parsed.learningContent !== "object") {
    parsed.learningContent = structuredClone(seedData.learningContent);
    mutated = true;
  } else {
    for (const key of Object.keys(seedData.learningContent)) {
      if (parsed.learningContent[key] === undefined) {
        parsed.learningContent[key] = structuredClone(seedData.learningContent[key]);
        mutated = true;
      }
    }
  }

  if (!parsed.cropCalendarRegions || typeof parsed.cropCalendarRegions !== "object") {
    parsed.cropCalendarRegions = structuredClone(seedData.cropCalendarRegions);
    mutated = true;
  } else {
    for (const [region, schedules] of Object.entries(seedData.cropCalendarRegions)) {
      if (parsed.cropCalendarRegions[region] === undefined) {
        parsed.cropCalendarRegions[region] = structuredClone(schedules);
        mutated = true;
      }
    }
  }

  if (mutated) {
    writeFileSync(dbFile, JSON.stringify(parsed, null, 2));
  }

  return parsed;
};

const writeDb = (db) => {
  writeFileSync(dbFile, JSON.stringify(db, null, 2));
};

const sendJson = (res, status, payload) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS"
  });
  res.end(JSON.stringify(payload));
};

const parseBody = async (req) => {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  if (!chunks.length) {
    return {};
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
};

const hashPassword = (value = "") =>
  createHash("sha256").update(String(value)).digest("hex");

const formatRelativeTime = (value) => {
  const timestamp = new Date(value).getTime();
  const now = Date.now();
  const diffMs = Math.max(0, now - timestamp);
  const diffMinutes = Math.floor(diffMs / 60000);
  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes} min${diffMinutes === 1 ? "" : "s"} ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, identifier, ...safeUser } = user;
  return safeUser;
};

const authenticate = (req, db) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return null;
  return db.users.find((user) => user.id === session.userId) || null;
};

const countReplies = (replies = []) =>
  replies.reduce((total, reply) => total + 1 + countReplies(reply.replies || []), 0);

const serializeReply = (reply, currentUser) => ({
  id: reply.id,
  authorId: reply.authorId,
  authorName: reply.authorName,
  authorRole: reply.authorRole,
  authorAvatar: reply.authorAvatar,
  content: reply.content,
  timestamp: formatRelativeTime(reply.createdAt),
  likes: reply.likes || 0,
  likedByCurrentUser: currentUser ? (reply.likedBy || []).includes(currentUser.id) : false,
  replies: (reply.replies || []).map((item) => serializeReply(item, currentUser))
});

const serializePost = (post, currentUser) => ({
  id: post.id,
  authorId: post.authorId,
  authorName: post.authorName,
  authorRole: post.authorRole,
  authorAvatar: post.authorAvatar,
  location: post.location,
  category: post.category,
  content: post.content,
  mediaAssets: post.mediaAssets || [],
  timestamp: formatRelativeTime(post.createdAt),
  likes: post.likes || 0,
  replyCount: countReplies(post.replies || []),
  shareCount: post.shareCount || 0,
  likedByCurrentUser: currentUser ? (post.likedBy || []).includes(currentUser.id) : false,
  replies: (post.replies || []).map((item) => serializeReply(item, currentUser))
});

const buildTrendingTags = (posts = []) => {
  const counts = new Map();
  const collect = (text = "") => {
    const matches = text.match(/#[\w-]+/g) || [];
    for (const tag of matches) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  };

  for (const post of posts) {
    collect(post.content);
    for (const reply of post.replies || []) {
      collect(reply.content);
    }
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([hashtag, postCount], index) => ({
      hashtag,
      postCount,
      isRising: index < 3
    }));
};

const getCommunityPayload = (db, currentUser) => ({
  posts: [...(db.communityPosts || [])]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((post) => serializePost(post, currentUser)),
  trendingTags: buildTrendingTags(db.communityPosts || []),
  schemes: db.communitySchemes || []
});

const buildFarmerListingProduct = (listing) => ({
  id: Number(String(listing.id).replace(/\D/g, "").slice(-9)) || Date.now(),
  name: listing.productTitle,
  images: listing.images?.mainPhoto
    ? [listing.images.mainPhoto]
    : ["https://placehold.co/600x400/e2e8f0/e2e8f0"],
  category:
    listing.productCategory === "fruits"
      ? "Fruits"
      : listing.productCategory === "vegetables"
        ? "Vegetables"
        : listing.productCategory === "grains"
          ? "Grains"
          : "Other",
  quantity: Number(listing.quantity) || 0,
  unit: listing.quantityUnit || "kg",
  price: Number(listing.price) || 0,
  farmerId: Number(listing.marketFarmerId) || 0,
  dateListed: listing.date,
  mandiPriceRange: {
    min: Math.floor(Number(listing.price) * 0.8) || 0,
    max: Math.ceil(Number(listing.price) * 1.2) || 0,
    modal: Number(listing.price) || 0
  },
  description: listing.productDescription || "",
  benefits: [],
  qualityInfo: listing.productQuality || "",
  grade:
    listing.productQuality === "premium"
      ? "A"
      : listing.productQuality === "good"
        ? "B"
        : "Standard",
  assay: { assayed: false, grade: "Standard", reportId: "" },
  location: {
    lat: 0,
    lng: 0,
    city: listing.location?.city || listing.sellerLocation || "",
    state: listing.location?.state || ""
  },
  deliveryOptions: [
    ...(listing.canDeliver ? ["Seller Delivery"] : []),
    ...(listing.buyerPickup ? ["Buyer Pickup"] : []),
    ...(listing.useDeliveryPartner ? ["Delivery Partner"] : [])
  ],
  eta: listing.deliveryTime ? `${listing.deliveryTime} days` : "2 days",
  isOrganic: listing.productQuality === "organic"
});

const getMarketplacePayload = (db) => {
  const listingFarmers = db.listings
    .filter((listing) => listing.status === "active" && listing.marketFarmerId)
    .map((listing) => ({
      id: Number(listing.marketFarmerId),
      name: listing.sellerName || "Local Farmer",
      image: listing.sellerProfileImage || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
      isVerified: true,
      kycId: "",
      isFpo: false,
      rating: 4.7,
      reviews: 0,
      location: {
        district: listing.location?.city || listing.sellerLocation || "Unknown",
        state: listing.location?.state || "Unknown"
      },
      bio: listing.sellerBio || "Farmer on the Farmily marketplace.",
      salesCount: 0,
      memberSince: new Date(listing.date).getFullYear(),
      reviewsList: []
    }));

  const farmersById = new Map([...db.farmers, ...listingFarmers].map((farmer) => [farmer.id, farmer]));
  const products = [
    ...db.products,
    ...db.listings.filter((listing) => listing.status === "active").map(buildFarmerListingProduct)
  ];

  return {
    farmers: Array.from(farmersById.values()),
    products
  };
};

ensureDb();

const server = createServer(async (req, res) => {
  if (!req.url) {
    return sendJson(res, 404, { error: "Not found" });
  }

  if (req.method === "OPTIONS") {
    return sendJson(res, 200, { ok: true });
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const { pathname, searchParams } = url;

  try {
    if (req.method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, service: "farmily-backend" });
    }

    if (req.method === "POST" && pathname === "/api/auth/register") {
      const db = readDb();
      const body = await parseBody(req);
      const { name, identifier, password, role, email, phone } = body;

      if (!name || !identifier || !password || !role) {
        return sendJson(res, 400, { error: "Missing required registration fields." });
      }

      const normalizedIdentifier = String(identifier).trim().toLowerCase();
      const existing = db.users.find((user) => user.identifier.toLowerCase() === normalizedIdentifier);
      if (existing) {
        return sendJson(res, 409, { error: "An account with that ID or email already exists." });
      }

      const userId = randomUUID();
      const createdAt = new Date();
      const user = {
        id: userId,
        identifier: normalizedIdentifier,
        email: String(email || (normalizedIdentifier.includes("@") ? normalizedIdentifier : "")).trim(),
        phone: String(phone || "").trim(),
        passwordHash: hashPassword(password),
        name: String(name).trim(),
        role,
        farmerId: role === "farmer" ? String(identifier).trim() : undefined,
        location: { city: "Unknown City", state: "Unknown State" },
        profileImage: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
        isPro: role === "farmer" || role === "expert",
        bio: `A dedicated ${role.replace("_", " ")} on the Farmily platform.`,
        memberSince: createdAt.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        farmerData: role === "farmer" ? {
          earnings: { total: 0, period: "This month" },
          activeListings: { count: 0, crops: [] },
          analytics: {
            monthlyRevenue: { value: 0, change: 0 },
            productsSold: { value: 0, change: 0 },
            customerRating: { value: 0, reviews: 0 },
            repeatCustomers: { value: 0, change: 0 },
            revenueChartData: [0, 0, 0, 0, 0, 0]
          },
          listings: [],
          tracking: []
        } : undefined,
        customerData: role === "buyer" ? {
          spending: { total: 0, period: "This month" },
          activeOrders: { count: 0, favorites: [] },
          orderHistory: []
        } : undefined
      };

      const token = randomUUID();
      db.users.push(user);
      db.sessions.push({ token, userId });
      writeDb(db);

      return sendJson(res, 201, { token, user: sanitizeUser(user) });
    }

    if (req.method === "POST" && pathname === "/api/auth/login") {
      const db = readDb();
      const body = await parseBody(req);
      const identifier = String(body.identifier || "").trim().toLowerCase();
      const passwordHash = hashPassword(body.password || "");

      const user = db.users.find((item) => item.identifier.toLowerCase() === identifier && item.role === body.role);
      if (!user || user.passwordHash !== passwordHash) {
        return sendJson(res, 401, { error: "Invalid credentials." });
      }

      const token = randomUUID();
      db.sessions.push({ token, userId: user.id });
      writeDb(db);

      return sendJson(res, 200, { token, user: sanitizeUser(user) });
    }

    if (req.method === "PUT" && pathname === "/api/profile") {
      const db = readDb();
      const currentUser = authenticate(req, db);
      if (!currentUser) {
        return sendJson(res, 401, { error: "Unauthorized." });
      }

      const body = await parseBody(req);
      currentUser.name = String(body.name || currentUser.name).trim();
      currentUser.email = String(body.email ?? currentUser.email ?? "").trim();
      currentUser.phone = String(body.phone ?? currentUser.phone ?? "").trim();
      currentUser.bio = String(body.bio ?? currentUser.bio ?? "").trim();
      currentUser.profileImage = String(body.profileImage || currentUser.profileImage).trim();

      if (body.location && (body.location.city || body.location.state)) {
        currentUser.location = {
          city: String(body.location.city || currentUser.location?.city || "Unknown City").trim(),
          state: String(body.location.state || currentUser.location?.state || "Unknown State").trim()
        };
      }

      writeDb(db);
      return sendJson(res, 200, { user: sanitizeUser(currentUser) });
    }

    if (req.method === "GET" && pathname === "/api/marketplace") {
      const db = readDb();
      return sendJson(res, 200, getMarketplacePayload(db));
    }

    if (req.method === "GET" && pathname === "/api/listings") {
      const db = readDb();
      const farmerId = searchParams.get("farmerId");
      const listings = farmerId
        ? db.listings.filter((listing) => String(listing.farmerId) === farmerId && listing.status === "active")
        : db.listings.filter((listing) => listing.status === "active");
      return sendJson(res, 200, { listings });
    }

    if (req.method === "GET" && pathname === "/api/community") {
      const db = readDb();
      const currentUser = authenticate(req, db);
      return sendJson(res, 200, getCommunityPayload(db, currentUser));
    }

    if (req.method === "GET" && pathname === "/api/learning/content") {
      const db = readDb();
      return sendJson(res, 200, db.learningContent || seedData.learningContent);
    }

    if (req.method === "GET" && pathname === "/api/learning/news") {
      const db = readDb();
      return sendJson(res, 200, { articles: db.marketNews || seedData.marketNews });
    }

    if (req.method === "GET" && pathname === "/api/learning/calendar") {
      const db = readDb();
      return sendJson(res, 200, { regions: db.cropCalendarRegions || seedData.cropCalendarRegions });
    }

    if (req.method === "POST" && pathname === "/api/community/posts") {
      const db = readDb();
      const currentUser = authenticate(req, db);
      if (!currentUser) {
        return sendJson(res, 401, { error: "Login required to post in the community." });
      }

      const body = await parseBody(req);
      if (!body.content || !body.category) {
        return sendJson(res, 400, { error: "Post content and category are required." });
      }

      const roleMap = {
        farmer: "Farmer",
        buyer: "Buyer",
        expert: "Expert",
        delivery_partner: "DeliveryPartner",
        storage_partner: "StoragePartner"
      };

      const post = {
        id: randomUUID(),
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: roleMap[currentUser.role] || "Farmer",
        authorAvatar: currentUser.profileImage,
        location: `${currentUser.location?.city || "Unknown City"}, ${currentUser.location?.state || "Unknown State"}`,
        category: body.category,
        content: String(body.content).trim(),
        mediaAssets: Array.isArray(body.mediaAssets) ? body.mediaAssets : [],
        createdAt: new Date().toISOString(),
        likes: 0,
        shareCount: 0,
        likedBy: [],
        replies: []
      };

      db.communityPosts = db.communityPosts || [];
      db.communityPosts.push(post);
      writeDb(db);
      return sendJson(res, 201, { post: serializePost(post, currentUser) });
    }

    if (req.method === "POST" && pathname.match(/^\/api\/community\/posts\/[^/]+\/like$/)) {
      const db = readDb();
      const currentUser = authenticate(req, db);
      if (!currentUser) {
        return sendJson(res, 401, { error: "Login required to like posts." });
      }

      const postId = pathname.split("/")[4];
      const post = (db.communityPosts || []).find((item) => item.id === postId);
      if (!post) {
        return sendJson(res, 404, { error: "Post not found." });
      }

      post.likedBy = post.likedBy || [];
      const existingIndex = post.likedBy.indexOf(currentUser.id);
      if (existingIndex >= 0) {
        post.likedBy.splice(existingIndex, 1);
      } else {
        post.likedBy.push(currentUser.id);
      }
      post.likes = post.likedBy.length;
      writeDb(db);

      return sendJson(res, 200, { post: serializePost(post, currentUser) });
    }

    if (req.method === "POST" && pathname === "/api/listings") {
      const db = readDb();
      const currentUser = authenticate(req, db);
      if (!currentUser) {
        return sendJson(res, 401, { error: "Unauthorized." });
      }

      const body = await parseBody(req);
      const listingId = randomUUID();
      const nextFarmerId =
        Math.max(0, ...db.farmers.map((farmer) => Number(farmer.id) || 0), ...db.listings.map((listing) => Number(listing.marketFarmerId) || 0)) + 1;
      const listing = {
        ...body,
        id: listingId,
        farmerId: currentUser.id,
        sellerName: currentUser.name,
        sellerProfileImage: currentUser.profileImage,
        sellerBio: currentUser.bio,
        marketFarmerId: body.marketFarmerId || nextFarmerId,
        location: currentUser.location,
        date: new Date().toISOString(),
        status: "active"
      };

      db.listings.push(listing);
      writeDb(db);
      return sendJson(res, 201, { listing });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/listings/")) {
      const db = readDb();
      const currentUser = authenticate(req, db);
      if (!currentUser) {
        return sendJson(res, 401, { error: "Unauthorized." });
      }

      const listingId = pathname.split("/").pop();
      const listing = db.listings.find((item) => item.id === listingId);
      if (!listing) {
        return sendJson(res, 404, { error: "Listing not found." });
      }
      if (listing.farmerId !== currentUser.id) {
        return sendJson(res, 403, { error: "You can only delete your own listings." });
      }

      listing.status = "deleted";
      writeDb(db);
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === "POST" && pathname === "/api/orders") {
      const db = readDb();
      const currentUser = authenticate(req, db);
      if (!currentUser) {
        return sendJson(res, 401, { error: "Unauthorized." });
      }

      const body = await parseBody(req);
      if (!Array.isArray(body.items) || body.items.length === 0) {
        return sendJson(res, 400, { error: "Cart is empty." });
      }

      const order = {
        id: randomUUID(),
        buyerId: currentUser.id,
        buyerName: currentUser.name,
        items: body.items,
        paymentMethod: body.paymentMethod || "escrow",
        subtotal: Number(body.subtotal) || 0,
        bulkDiscount: Number(body.bulkDiscount) || 0,
        deliveryFee: Number(body.deliveryFee) || 0,
        platformFee: Number(body.platformFee) || 0,
        total: Number(body.total) || 0,
        status: "placed",
        createdAt: new Date().toISOString()
      };

      db.orders.push(order);

      if (!currentUser.customerData) {
        currentUser.customerData = {
          spending: { total: 0, period: "This month" },
          activeOrders: { count: 0, favorites: [] },
          orderHistory: []
        };
      }
      currentUser.customerData.spending.total += order.total;
      currentUser.customerData.activeOrders.count += 1;
      currentUser.customerData.orderHistory.unshift({
        id: order.id,
        farm: body.items[0]?.product?.name || "Farmily Order",
        amount: order.total,
        status: "Placed",
        date: new Date(order.createdAt).toLocaleDateString("en-IN")
      });

      writeDb(db);
      return sendJson(res, 201, { order });
    }

    if (req.method === "GET" && pathname === "/api/me") {
      const db = readDb();
      const currentUser = authenticate(req, db);
      if (!currentUser) {
        return sendJson(res, 401, { error: "Unauthorized." });
      }
      return sendJson(res, 200, { user: sanitizeUser(currentUser) });
    }

    return sendJson(res, 404, { error: "Not found" });
  } catch (error) {
    console.error(error);
    return sendJson(res, 500, { error: "Internal server error." });
  }
});

const listenPort = async (startingPort) => {
  for (let p = startingPort; p < startingPort + 10; p++) {
    try {
      await new Promise((resolve, reject) => {
        server.once("error", reject);
        server.once("listening", resolve);
        server.listen(p);
      });
      console.log(`Farmily backend listening on http://localhost:${p}`);
      return;
    } catch (error) {
      if (error.code === "EADDRINUSE") {
        console.warn(`Port ${p} is in use, trying ${p + 1}...`);
        continue;
      }
      console.error(error);
      process.exit(1);
    }
  }
  console.error(`Unable to bind backend to any port from ${startingPort} to ${startingPort + 9}`);
  process.exit(1);
};

listenPort(port);
