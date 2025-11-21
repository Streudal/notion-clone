import { components } from "./_generated/api";
import { ProsemirrorSync } from "@convex-dev/prosemirror-sync";
import { getAuthUserId } from "@convex-dev/auth/server";
import { GenericQueryCtx, GenericMutationCtx } from "convex/server";
import { DataModel } from "./_generated/dataModel";

const prosemirrorSync = new ProsemirrorSync(components.prosemirrorSync);

async function checkPermissions(
  ctx: GenericQueryCtx<DataModel> | GenericMutationCtx<DataModel>,
  documentId: string
) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Not authenticated");
  }

  // Parse the document ID and get the document from the documents table
  const doc = await ctx.db.get(documentId as any);
  if (!doc) {
    throw new Error("Document not found");
  }

  // Type guard to ensure we have a document from the documents table
  if (!('isPublic' in doc) || !('createdBy' in doc)) {
    throw new Error("Invalid document");
  }

  // Check if user can access this document
  if (!doc.isPublic && doc.createdBy !== userId) {
    throw new Error("Not authorized to access this document");
  }
}

export const {
  getSnapshot,
  submitSnapshot,
  latestVersion,
  getSteps,
  submitSteps,
} = prosemirrorSync.syncApi<DataModel>({
  checkRead: checkPermissions,
  checkWrite: checkPermissions,
  onSnapshot: async (ctx, id, snapshot, version) => {
    // Update the document's last modified time when content changes
    await ctx.db.patch(id as any, {
      lastModified: Date.now(),
    });
  },
});
