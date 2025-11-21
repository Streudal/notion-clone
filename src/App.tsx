import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { DocumentEditor } from "./components/DocumentEditor";
import { Sidebar } from "./components/Sidebar";
import { useState, useEffect } from "react";
import { Id } from "../convex/_generated/dataModel";
import "./styles/mobile.css";

export default function App() {
  return (
    <div className="min-h-screen flex bg-gray-50">
      <Authenticated>
        <AuthenticatedApp />
      </Authenticated>
      <Unauthenticated>
        <UnauthenticatedApp />
      </Unauthenticated>
      <Toaster />
    </div>
  );
}

function AuthenticatedApp() {
  const [selectedDocumentId, setSelectedDocumentId] = useState<Id<"documents"> | null>(null);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) {
        setSidebarVisible(false);
      } else {
        setSidebarVisible(true);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSelectDocument = (id: Id<"documents"> | null) => {
    setSelectedDocumentId(id);
    if (isMobile) {
      setSidebarVisible(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  return (
    <>
      <Sidebar
        selectedDocumentId={selectedDocumentId}
        onSelectDocument={setSelectedDocumentId}
      />
      <main className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h1 className="text-lg font-medium text-gray-900">
            {selectedDocumentId ? "Document Editor" : "Select a document"}
          </h1>
          <SignOutButton />
        </header>
        <div className="flex-1 overflow-hidden">
          {selectedDocumentId ? (
            <DocumentEditor documentId={selectedDocumentId} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <h2 className="text-xl font-medium mb-2">Welcome to your workspace</h2>
                <p>Select a document from the sidebar to start editing</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

function UnauthenticatedApp() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Collaborative Editor
          </h1>
          <p className="text-lg text-gray-600">
            Create and edit documents together in real-time
          </p>
        </div>
        <SignInForm />
      </div>
    </div>
  );
}
