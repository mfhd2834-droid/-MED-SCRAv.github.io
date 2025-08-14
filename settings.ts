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

export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    
    const settings = await ctx.db.query("settings").collect();
    const settingsMap: Record<string, string> = {};
    
    settings.forEach(setting => {
      settingsMap[setting.key] = setting.value;
    });
    
    // Default values
    return {
      theme: settingsMap.theme || "blue",
      logo: settingsMap.logo || "",
      siteName: settingsMap.siteName || "إحصائيات تطوع الهلال الأحمر - المدينة المنورة",
      ...settingsMap,
    };
  },
});

export const updateSetting = mutation({
  args: {
    key: v.string(),
    value: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    
    const existing = await ctx.db
      .query("settings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .first();
    
    if (existing) {
      await ctx.db.patch(existing._id, {
        value: args.value,
        updatedBy: userId,
      });
    } else {
      await ctx.db.insert("settings", {
        key: args.key,
        value: args.value,
        updatedBy: userId,
      });
    }
  },
});
