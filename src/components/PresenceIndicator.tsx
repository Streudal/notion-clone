import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import usePresence from "@convex-dev/presence/react";
import FacePile from "@convex-dev/presence/facepile";

interface PresenceIndicatorProps {
  documentId: Id<"documents">;
}

export function PresenceIndicator({ documentId }: PresenceIndicatorProps) {
  const userId = useQuery(api.presence.getUserId);
  const presenceState = usePresence(api.presence, documentId, userId || "");
  console.log(presenceState);
  if (!userId || !presenceState) {
    return null;
  }

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm text-gray-600">
        {presenceState.length > 0 && `${presenceState.length} online`}
      </span>
      <FacePile presenceState={presenceState} />
    </div>
  );
}
