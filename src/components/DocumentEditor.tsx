import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useBlockNoteSync } from "@convex-dev/prosemirror-sync/blocknote";
import { BlockNoteView } from "@blocknote/mantine";
import { BlockNoteEditor } from "@blocknote/core";
import { useState } from "react";
import { toast } from "sonner";
import { PresenceIndicator } from "./PresenceIndicator";

import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";

interface DocumentEditorProps {
  documentId: Id<"documents">;
}

export function DocumentEditor({ documentId }: DocumentEditorProps) {
  const document = useQuery(api.documents.get, { id: documentId });
  const updateTitle = useMutation(api.documents.updateTitle);
  const updateVisibility = useMutation(api.documents.updateVisibility);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState("");

  const sync = useBlockNoteSync<BlockNoteEditor>(api.prosemirror, documentId);

  if (!document) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const handleTitleEdit = () => {
    setTitleValue(document.title);
    setIsEditingTitle(true);
  };

  const handleTitleSave = async () => {
    if (titleValue.trim() && titleValue !== document.title) {
      try {
        await updateTitle({ id: documentId, title: titleValue.trim() });
        toast.success("Title updated");
      } catch (error) {
        toast.error("Failed to update title");
      }
    }
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleTitleSave();
    } else if (e.key === "Escape") {
      setIsEditingTitle(false);
    }
  };

  const handleVisibilityToggle = async () => {
    try {
      await updateVisibility({ id: documentId, isPublic: !document.isPublic });
      toast.success(`Document is now ${!document.isPublic ? "public" : "private"}`);
    } catch (error) {
      toast.error("Failed to update visibility");
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Document Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            {isEditingTitle ? (
              <input
                type="text"
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                onBlur={handleTitleSave}
                onKeyDown={handleTitleKeyDown}
                className="text-2xl font-bold text-gray-900 bg-transparent border-none outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 w-full"
                autoFocus
              />
            ) : (
              <h1
                onClick={handleTitleEdit}
                className="text-2xl font-bold text-gray-900 cursor-pointer hover:bg-gray-50 rounded px-2 py-1 -mx-2"
              >
                {document.title}
              </h1>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            <PresenceIndicator documentId={documentId} />
            
            <button
              onClick={handleVisibilityToggle}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                document.isPublic
                  ? "bg-green-100 text-green-800 hover:bg-green-200"
                  : "bg-gray-100 text-gray-800 hover:bg-gray-200"
              }`}
            >
              {document.isPublic ? "Public" : "Private"}
            </button>
          </div>
        </div>
        
        <div className="text-sm text-gray-500">
          Last modified: {new Date(document.lastModified).toLocaleString()}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        {sync.isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : sync.editor ? (
          <div className="h-full overflow-y-auto">
            <div className="max-w-4xl mx-auto p-6">
              <BlockNoteView editor={sync.editor} />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <button
              onClick={() => sync.create({ type: "doc", content: [] })}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Initialize Document
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
