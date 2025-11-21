import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView } from "react-native";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import { useState } from "react";

interface DocumentEditorProps {
  documentId: Id<"documents">;
}

export function DocumentEditor({ documentId }: DocumentEditorProps) {
  const document = useQuery(api.documents.get, { id: documentId });
  const updateTitle = useMutation(api.documents.updateTitle);
  const updateVisibility = useMutation(api.documents.updateVisibility);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState("");
  const [content, setContent] = useState("Start typing your document here...");

  if (!document) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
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
      } catch (error) {
        Alert.alert("Error", "Failed to update title");
      }
    }
    setIsEditingTitle(false);
  };

  const handleVisibilityToggle = async () => {
    try {
      await updateVisibility({ id: documentId, isPublic: !document.isPublic });
    } catch (error) {
      Alert.alert("Error", "Failed to update visibility");
    }
  };

  return (
    <View style={styles.container}>
      {/* Document Header */}
      <View style={styles.header}>
        <View style={styles.titleSection}>
          {isEditingTitle ? (
            <TextInput
              style={styles.titleInput}
              value={titleValue}
              onChangeText={setTitleValue}
              onBlur={handleTitleSave}
              onSubmitEditing={handleTitleSave}
              autoFocus
              multiline={false}
            />
          ) : (
            <TouchableOpacity onPress={handleTitleEdit}>
              <Text style={styles.title}>{document.title}</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.visibilityButton,
              document.isPublic ? styles.publicButton : styles.privateButton,
            ]}
            onPress={handleVisibilityToggle}
          >
            <Text style={[
              styles.visibilityButtonText,
              document.isPublic ? styles.publicButtonText : styles.privateButtonText,
            ]}>
              {document.isPublic ? "Public" : "Private"}
            </Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.lastModified}>
          Last modified: {new Date(document.lastModified).toLocaleString()}
        </Text>
      </View>

      {/* Editor */}
      <ScrollView style={styles.editorContainer} contentContainerStyle={styles.editorContent}>
        <TextInput
          style={styles.editor}
          value={content}
          onChangeText={setContent}
          placeholder="Start typing your document here..."
          multiline
          textAlignVertical="top"
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    padding: 24,
  },
  titleSection: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    padding: 8,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    padding: 8,
    borderWidth: 1,
    borderColor: '#3b82f6',
    borderRadius: 4,
    ...Platform.select({
      web: {
        outlineStyle: 'none',
      },
    }),
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  visibilityButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  publicButton: {
    backgroundColor: '#dcfce7',
  },
  privateButton: {
    backgroundColor: '#f3f4f6',
  },
  visibilityButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  publicButtonText: {
    color: '#166534',
  },
  privateButtonText: {
    color: '#374151',
  },
  lastModified: {
    fontSize: 14,
    color: '#6b7280',
  },
  editorContainer: {
    flex: 1,
  },
  editorContent: {
    padding: 24,
    minHeight: '100%',
  },
  editor: {
    fontSize: 16,
    lineHeight: 24,
    color: '#111827',
    minHeight: 400,
    ...Platform.select({
      web: {
        outlineStyle: 'none',
        minHeight: '60vh',
      },
    }),
  },
});
