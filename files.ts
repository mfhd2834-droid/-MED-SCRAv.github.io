import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

async function requireAuth(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Authentication required");
  }
  return userId;
}

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const saveUploadedFile = mutation({
  args: {
    fileName: v.string(),
    fileId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    
    return await ctx.db.insert("uploadedFiles", {
      fileName: args.fileName,
      fileId: args.fileId,
      uploadedBy: userId,
      status: "pending",
    });
  },
});

export const getUploadedFiles = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    
    const files = await ctx.db.query("uploadedFiles").order("desc").collect();
    
    return Promise.all(
      files.map(async (file) => ({
        ...file,
        url: await ctx.storage.getUrl(file.fileId),
      }))
    );
  },
});

export const deleteFile = mutation({
  args: { id: v.id("uploadedFiles") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    
    const file = await ctx.db.get(args.id);
    if (file) {
      await ctx.storage.delete(file.fileId);
      await ctx.db.delete(args.id);
    }
  },
});
