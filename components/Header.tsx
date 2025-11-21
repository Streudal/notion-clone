import { View, Text, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { Id } from "../convex/_generated/dataModel";
import { SignOutButton } from "./SignOutButton";

interface HeaderProps {
  selectedDocumentId: Id<"documents"> | null;
  onToggleSidebar?: () => void;
  showMenuButton: boolean;
}

export function Header({ selectedDocumentId, onToggleSidebar, showMenuButton }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        {showMenuButton && (
          <TouchableOpacity onPress={onToggleSidebar} style={styles.menuButton}>
            <Text style={styles.menuIcon}>☰</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.title}>
          {selectedDocumentId ? "Document Editor" : "Select a document"}
        </Text>
      </View>
      <SignOutButton />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingHorizontal: 24,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        paddingTop: 60, // Account for status bar
      },
      android: {
        paddingTop: 40,
      },
    }),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    marginRight: 16,
    padding: 8,
  },
  menuIcon: {
    fontSize: 20,
    color: '#374151',
  },
  title: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111827',
  },
});
