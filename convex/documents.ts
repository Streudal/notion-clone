import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const create = mutation({
  args: {
    title: v.string(),
    isPublic: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    return await ctx.db.insert("documents", {
      title: args.title,
      isPublic: args.isPublic,
      createdBy: userId,
      lastModified: Date.now(),
    });
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    // Get user's own documents and public documents
    const [ownDocs, publicDocs] = await Promise.all([
      ctx.db
        .query("documents")
        .withIndex("by_creator", (q) => q.eq("createdBy", userId))
        .order("desc")
        .collect(),
      ctx.db
        .query("documents")
        .withIndex("by_public", (q) => q.eq("isPublic", true))
        .order("desc")
        .collect(),
    ]);

    // Combine and deduplicate
    const allDocs = [...ownDocs];
    for (const doc of publicDocs) {
      if (!allDocs.find((d) => d._id === doc._id)) {
        allDocs.push(doc);
      }
    }

    // Sort by last modified
    return allDocs.sort((a, b) => b.lastModified - a.lastModified);
  },
});

export const get = query({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const doc = await ctx.db.get(args.id);
    
    if (!doc) {
      return null;
    }

    // Check permissions
    if (!doc.isPublic && doc.createdBy !== userId) {
      throw new Error("Not authorized to view this document");
    }

    return doc;
  },
});

export const updateTitle = mutation({
  args: {
    id: v.id("documents"),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const doc = await ctx.db.get(args.id);
    if (!doc) {
      throw new Error("Document not found");
    }

    // Check permissions
    if (!doc.isPublic && doc.createdBy !== userId) {
      throw new Error("Not authorized to edit this document");
    }

    await ctx.db.patch(args.id, {
      title: args.title,
      lastModified: Date.now(),
    });
  },
});

export const updateVisibility = mutation({
  args: {
    id: v.id("documents"),
    isPublic: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const doc = await ctx.db.get(args.id);
    if (!doc) {
      throw new Error("Document not found");
    }

    // Only creator can change visibility
    if (doc.createdBy !== userId) {
      throw new Error("Not authorized to change document visibility");
    }

    await ctx.db.patch(args.id, {
      isPublic: args.isPublic,
      lastModified: Date.now(),
    });
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    if (!args.query.trim()) {
      return [];
    }

    // Search in user's documents and public documents
    const [ownResults, publicResults] = await Promise.all([
      ctx.db
        .query("documents")
        .withSearchIndex("search_title", (q) =>
          q.search("title", args.query).eq("createdBy", userId)
        )
        .take(10),
      ctx.db
        .query("documents")
        .withSearchIndex("search_title", (q) =>
          q.search("title", args.query).eq("isPublic", true)
        )
        .take(10),
    ]);

    // Combine and deduplicate
    const allResults = [...ownResults];
    for (const doc of publicResults) {
      if (!allResults.find((d) => d._id === doc._id)) {
        allResults.push(doc);
      }
    }

    return allResults.slice(0, 10);
  },
});

export const deleteDocument = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const doc = await ctx.db.get(args.id);
    if (!doc) {
      throw new Error("Document not found");
    }

    // Only creator can delete
    if (doc.createdBy !== userId) {
      throw new Error("Not authorized to delete this document");
    }

    await ctx.db.delete(args.id);
  },
});
