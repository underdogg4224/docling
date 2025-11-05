import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a new video record
export const create = mutation({
  args: {
    yt_id: v.string(),
    title: v.string(),
    url: v.string(),
    description: v.optional(v.string()),
    thumbnail: v.optional(v.string()),
    channel: v.optional(v.string()),
    duration: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Check if video already exists
    const existing = await ctx.db
      .query("videos")
      .withIndex("by_yt_id", (q) => q.eq("yt_id", args.yt_id))
      .first();

    if (existing) {
      return existing._id;
    }

    const videoId = await ctx.db.insert("videos", {
      ...args,
      status: "pending",
      created_at: Date.now(),
    });

    return videoId;
  },
});

// Get all videos
export const list = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    return await ctx.db
      .query("videos")
      .withIndex("by_created_at")
      .order("desc")
      .take(limit);
  },
});

// Get video by ID
export const get = query({
  args: { id: v.id("videos") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Get video by YouTube ID
export const getByYtId = query({
  args: { yt_id: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("videos")
      .withIndex("by_yt_id", (q) => q.eq("yt_id", args.yt_id))
      .first();
  },
});

// Update video status
export const updateStatus = mutation({
  args: {
    id: v.id("videos"),
    status: v.union(
      v.literal("pending"),
      v.literal("transcribing"),
      v.literal("classifying"),
      v.literal("generating"),
      v.literal("completed"),
      v.literal("failed")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status });
  },
});

// Delete video
export const remove = mutation({
  args: { id: v.id("videos") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
