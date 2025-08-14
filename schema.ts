import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  statistics: defineTable({
    year: v.number(),
    month: v.number(),
    menCount: v.number(),
    womenCount: v.number(),
    totalCount: v.number(),
    uploadedBy: v.id("users"),
    fileName: v.optional(v.string()),
    fileId: v.optional(v.id("_storage")),
  }).index("by_year_month", ["year", "month"]),
  
  settings: defineTable({
    key: v.string(),
    value: v.string(),
    updatedBy: v.id("users"),
  }).index("by_key", ["key"]),
  
  uploadedFiles: defineTable({
    fileName: v.string(),
    fileId: v.id("_storage"),
    uploadedBy: v.id("users"),
    processedData: v.optional(v.object({
      year: v.number(),
      month: v.number(),
      menCount: v.number(),
      womenCount: v.number(),
    })),
    status: v.string(), // "pending", "processed", "error"
  }),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
