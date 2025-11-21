import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Platform } from "react-native";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";

interface SidebarProps {
  selectedDocumentId: Id<"documents"> | null;
  onSelectDocument: (id: Id<"documents"> | null) => void;
  isMobile: boolean;
}

export function Sidebar({ selectedDocumentId, onSelectDocument, isMobile }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState("");
  const [newDocIsPublic, setNewDocIsPublic] = useState(false);

  const documents = useQuery(api.documents.list);
  const searchResults = useQuery(api.documents.search, { query: searchQuery });
  const createDocument = useMutation(api.documents.create);
  const deleteDocument = useMutation(api.documents.deleteDocument);

  const displayedDocuments = searchQuery.trim() ? searchResults : documents;

  const handleCreateDocument = async () => {
    if (!newDocTitle.trim()) return;

    try {
      const docId = await createDocument({
        title: newDocTitle.trim(),
        isPublic: newDocIsPublic,
      });
      setNewDocTitle("");
      setNewDocIsPublic(false);
      setShowCreateForm(false);
      onSelectDocument(docId);
    } catch (error) {
      Alert.alert("Error", "Failed to create document");
    }
  };

  const handleDeleteDocument = async (docId: Id<"documents">) => {
    Alert.alert(
      "Delete Document",
      "Are you sure you want to delete this document?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDocument({ id: docId });
              if (selectedDocumentId === docId) {
                onSelectDocument(null);
              }
            } catch (error) {
              Alert.alert("Error", "Failed to delete document");
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, isMobile && styles.mobileContainer]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Documents</Text>
        
        {/* Search */}
        <TextInput
          style={styles.searchInput}
          placeholder="Search documents..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {/* Create Document Button */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateForm(true)}
        >
          <Text style={styles.createButtonText}>+ New Document</Text>
        </TouchableOpacity>
      </View>

      {/* Create Document Form */}
      {showCreateForm && (
        <View style={styles.createForm}>
          <TextInput
            style={styles.input}
            placeholder="Document title"
            value={newDocTitle}
            onChangeText={setNewDocTitle}
            autoFocus
          />
          <View style={styles.checkboxContainer}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => setNewDocIsPublic(!newDocIsPublic)}
            >
              <Text style={styles.checkboxText}>
                {newDocIsPublic ? "☑" : "☐"} Make public
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.formButtons}>
            <TouchableOpacity
              style={[styles.button, styles.createFormButton]}
              onPress={handleCreateDocument}
            >
              <Text style={styles.buttonText}>Create</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => {
                setShowCreateForm(false);
                setNewDocTitle("");
                setNewDocIsPublic(false);
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Documents List */}
      <ScrollView style={styles.documentsList}>
        {displayedDocuments?.map((doc) => (
          <TouchableOpacity
            key={doc._id}
            style={[
              styles.documentItem,
              selectedDocumentId === doc._id && styles.selectedDocument,
            ]}
            onPress={() => onSelectDocument(doc._id)}
          >
            <View style={styles.documentContent}>
              <Text style={styles.documentTitle} numberOfLines={1}>
                {doc.title}
              </Text>
              <View style={styles.documentMeta}>
                <View style={[
                  styles.badge,
                  doc.isPublic ? styles.publicBadge : styles.privateBadge,
                ]}>
                  <Text style={[
                    styles.badgeText,
                    doc.isPublic ? styles.publicBadgeText : styles.privateBadgeText,
                  ]}>
                    {doc.isPublic ? "Public" : "Private"}
                  </Text>
                </View>
                <Text style={styles.dateText}>
                  {new Date(doc.lastModified).toLocaleDateString()}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteDocument(doc._id)}
            >
              <Text style={styles.deleteButtonText}>🗑</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
        
        {displayedDocuments?.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {searchQuery.trim() ? "No documents found" : "No documents yet"}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 320,
    backgroundColor: '#ffffff',
    borderRightWidth: 1,
    borderRightColor: '#e5e7eb',
    flexDirection: 'column',
  },
  mobileContainer: {
    width: '100%',
    borderRightWidth: 0,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  searchInput: {
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    fontSize: 14,
    marginBottom: 16,
    backgroundColor: '#ffffff',
    ...Platform.select({
      web: {
        outlineStyle: 'none',
      },
    }),
  },
  createButton: {
    width: '100%',
    paddingVertical: 8,
    backgroundColor: '#3b82f6',
    borderRadius: 6,
    alignItems: 'center',
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  createForm: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  input: {
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    fontSize: 14,
    marginBottom: 12,
    backgroundColor: '#ffffff',
    ...Platform.select({
      web: {
        outlineStyle: 'none',
      },
    }),
  },
  checkboxContainer: {
    marginBottom: 12,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxText: {
    fontSize: 14,
    color: '#374151',
  },
  formButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  createFormButton: {
    backgroundColor: '#3b82f6',
  },
  cancelButton: {
    backgroundColor: '#d1d5db',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
  },
  documentsList: {
    flex: 1,
  },
  documentItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedDocument: {
    backgroundColor: '#dbeafe',
    borderBottomColor: '#93c5fd',
  },
  documentContent: {
    flex: 1,
    minWidth: 0,
  },
  documentTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  documentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  publicBadge: {
    backgroundColor: '#dcfce7',
  },
  privateBadge: {
    backgroundColor: '#f3f4f6',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  publicBadgeText: {
    color: '#166534',
  },
  privateBadgeText: {
    color: '#374151',
  },
  dateText: {
    fontSize: 12,
    color: '#6b7280',
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
  },
  deleteButtonText: {
    fontSize: 16,
  },
  emptyState: {
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 14,
  },
});
