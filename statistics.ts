import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

async function requireAuth(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Authentication required");
  }
  return userId;
}

export const getStatistics = query({
  args: { year: v.optional(v.number()) },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    
    const currentYear = args.year || new Date().getFullYear();
    
    const stats = await ctx.db
      .query("statistics")
      .withIndex("by_year_month", (q) => q.eq("year", currentYear))
      .collect();
    
    return stats.sort((a, b) => a.month - b.month);
  },
});

export const getAllYears = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    
    const stats = await ctx.db.query("statistics").collect();
    const years = [...new Set(stats.map(s => s.year))].sort();
    
    return years.length > 0 ? years : [new Date().getFullYear()];
  },
});

export const addStatistic = mutation({
  args: {
    year: v.number(),
    month: v.number(),
    menCount: v.number(),
    womenCount: v.number(),
    fileName: v.optional(v.string()),
    fileId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    
    // Check if statistic already exists for this year/month
    const existing = await ctx.db
      .query("statistics")
      .withIndex("by_year_month", (q) => q.eq("year", args.year).eq("month", args.month))
      .first();
    
    if (existing) {
      // Update existing
      await ctx.db.patch(existing._id, {
        menCount: args.menCount,
        womenCount: args.womenCount,
        totalCount: args.menCount + args.womenCount,
        uploadedBy: userId,
        fileName: args.fileName,
        fileId: args.fileId,
      });
      return existing._id;
    } else {
      // Create new
      return await ctx.db.insert("statistics", {
        year: args.year,
        month: args.month,
        menCount: args.menCount,
        womenCount: args.womenCount,
        totalCount: args.menCount + args.womenCount,
        uploadedBy: userId,
        fileName: args.fileName,
        fileId: args.fileId,
      });
    }
  },
});

export const deleteStatistic = mutation({
  args: { id: v.id("statistics") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    await ctx.db.delete(args.id);
  },
});

export const clearAllStatistics = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    
    const allStats = await ctx.db.query("statistics").collect();
    for (const stat of allStats) {
      await ctx.db.delete(stat._id);
    }
  },
});
