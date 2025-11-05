import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a report
export const create = mutation({
  args: {
    video_id: v.id("videos"),
    content_type: v.union(
      v.literal("tutorial"),
      v.literal("review"),
      v.literal("vlog"),
      v.literal("interview"),
      v.literal("lecture"),
      v.literal("other")
    ),
    markdown: v.string(),
    summary: v.optional(v.string()),
    key_points: v.optional(v.array(v.string())),
    metadata: v.optional(v.any()),
    value_score: v.optional(v.object({
      overall_score: v.number(),
      recommendation: v.union(
        v.literal("watch"),
        v.literal("skim"),
        v.literal("skip")
      ),
      criteria_scores: v.object({
        content_quality: v.number(),
        information_density: v.number(),
        production_quality: v.number(),
        uniqueness: v.number(),
        practicality: v.number(),
        clarity: v.number(),
      }),
      reasoning: v.string(),
      skim_timestamps: v.optional(v.array(v.object({
        start: v.string(),
        end: v.string(),
        reason: v.string(),
      }))),
    })),
  },
  handler: async (ctx, args) => {
    const reportId = await ctx.db.insert("reports", {
      ...args,
      created_at: Date.now(),
    });

    // Update video status to completed
    await ctx.db.patch(args.video_id, { status: "completed" });

    return reportId;
  },
});

// Get all reports
export const list = query({
  args: {
    limit: v.optional(v.number()),
    content_type: v.optional(
      v.union(
        v.literal("tutorial"),
        v.literal("review"),
        v.literal("vlog"),
        v.literal("interview"),
        v.literal("lecture"),
        v.literal("other")
      )
    ),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;

    if (args.content_type) {
      return await ctx.db
        .query("reports")
        .withIndex("by_content_type", (q) => q.eq("content_type", args.content_type))
        .order("desc")
        .take(limit);
    }

    return await ctx.db
      .query("reports")
      .withIndex("by_created_at")
      .order("desc")
      .take(limit);
  },
});

// Get report by video ID
export const getByVideoId = query({
  args: { video_id: v.id("videos") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reports")
      .withIndex("by_video_id", (q) => q.eq("video_id", args.video_id))
      .first();
  },
});

// Get report by ID
export const get = query({
  args: { id: v.id("reports") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
