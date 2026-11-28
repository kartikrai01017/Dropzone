import { ActivityView } from "@/components/views/ActivityView";
import { DeadlinesView } from "@/components/views/DeadlinesView";
import { HomeView } from "@/components/views/HomeView";
import { LibraryView } from "@/components/views/LibraryView";


import { MembersView } from "@/components/views/MembersView";

export type WorkspaceView = "home" | "library" | "deadlines" | "activity" | "members";

export function LegacyView({ view }: { view: WorkspaceView }) {
  switch (view) {
    case "library": return <LibraryView />;
    case "deadlines": return <DeadlinesView />;
    case "activity": return <ActivityView />;
    case "members": return <MembersView />;
    default: return <HomeView />;
  }
}
