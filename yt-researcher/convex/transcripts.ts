import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a transcript
export const create = mutation({
  args: {
    video_id: v.id("videos"),
    text: v.string(),
    language: v.optional(v.string()),
    duration: v.optional(v.number()),
    segments: v.optional(v.array(v.any())),
  },
  handler: async (ctx, args) => {
    const transcriptId = await ctx.db.insert("transcripts", {
      ...args,
      created_at: Date.now(),
    });

    // Update video status
    await ctx.db.patch(args.video_id, { status: "classifying" });

    return transcriptId;
  },
});

// Get transcript by video ID
export const getByVideoId = query({
  args: { video_id: v.id("videos") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("transcripts")
      .withIndex("by_video_id", (q) => q.eq("video_id", args.video_id))
      .first();
  },
});

// Get transcript by ID
export const get = query({
  args: { id: v.id("transcripts") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
