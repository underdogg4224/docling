import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  videos: defineTable({
    yt_id: v.string(),
    title: v.string(),
    url: v.string(),
    description: v.optional(v.string()),
    thumbnail: v.optional(v.string()),
    channel: v.optional(v.string()),
    duration: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("transcribing"),
      v.literal("classifying"),
      v.literal("generating"),
      v.literal("completed"),
      v.literal("failed")
    ),
    created_at: v.number(),
  })
    .index("by_yt_id", ["yt_id"])
    .index("by_status", ["status"])
    .index("by_created_at", ["created_at"]),

  transcripts: defineTable({
    video_id: v.id("videos"),
    text: v.string(),
    language: v.optional(v.string()),
    duration: v.optional(v.number()),
    segments: v.optional(v.array(v.any())), // For timestamped segments
    created_at: v.number(),
  })
    .index("by_video_id", ["video_id"]),

  reports: defineTable({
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
    created_at: v.number(),
  })
    .index("by_video_id", ["video_id"])
    .index("by_content_type", ["content_type"])
    .index("by_created_at", ["created_at"]),
});
