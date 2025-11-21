import { useState } from "react";
import { View, StyleSheet, Platform, Dimensions } from "react-native";
import { Id } from "../convex/_generated/dataModel";
import { Sidebar } from "./Sidebar";
import { DocumentEditor } from "./DocumentEditor";
import { Header } from "./Header";
import { WelcomeScreen } from "./WelcomeScreen";

const { width } = Dimensions.get('window');
const isTablet = width >= 768;
const isMobile = Platform.OS !== 'web' && !isTablet;

export function AuthenticatedApp() {
  const [selectedDocumentId, setSelectedDocumentId] = useState<Id<"documents"> | null>(null);
  const [sidebarVisible, setSidebarVisible] = useState(!isMobile);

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
    <View style={styles.container}>
      {/* Mobile/Tablet Layout */}
      {Platform.OS !== 'web' || width < 1024 ? (
        <>
          <Header 
            selectedDocumentId={selectedDocumentId}
            onToggleSidebar={toggleSidebar}
            showMenuButton={true}
          />
          <View style={styles.mobileContent}>
            {sidebarVisible ? (
              <Sidebar
                selectedDocumentId={selectedDocumentId}
                onSelectDocument={handleSelectDocument}
                isMobile={true}
              />
            ) : selectedDocumentId ? (
              <DocumentEditor documentId={selectedDocumentId} />
            ) : (
              <WelcomeScreen />
            )}
          </View>
        </>
      ) : (
        /* Desktop Layout */
        <View style={styles.desktopContainer}>
          <Sidebar
            selectedDocumentId={selectedDocumentId}
            onSelectDocument={setSelectedDocumentId}
            isMobile={false}
          />
          <View style={styles.mainContent}>
            <Header 
              selectedDocumentId={selectedDocumentId}
              showMenuButton={false}
            />
            <View style={styles.editorContainer}>
              {selectedDocumentId ? (
                <DocumentEditor documentId={selectedDocumentId} />
              ) : (
                <WelcomeScreen />
              )}
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  desktopContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'column',
  },
  mobileContent: {
    flex: 1,
  },
  editorContainer: {
    flex: 1,
  },
});
