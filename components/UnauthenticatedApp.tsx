import { View, Text, StyleSheet, Platform } from "react-native";
import { SignInForm } from "./SignInForm";

export function UnauthenticatedApp() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Collaborative Editor</Text>
          <Text style={styles.subtitle}>
            Create and edit documents together in real-time
          </Text>
        </View>
        <SignInForm />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#ffffff',
  },
  content: {
    width: '100%',
    maxWidth: 400,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: Platform.OS === 'web' ? 36 : 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Platform.OS === 'web' ? 18 : 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
  },
});
