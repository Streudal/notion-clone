import { Authenticated, Unauthenticated } from "convex/react";
import { View, StyleSheet, Platform } from "react-native";
import { AuthenticatedApp } from "../components/AuthenticatedApp";
import { UnauthenticatedApp } from "../components/UnauthenticatedApp";

export default function App() {
  return (
    <View style={styles.container}>
      <Authenticated>
        <AuthenticatedApp />
      </Authenticated>
      <Unauthenticated>
        <UnauthenticatedApp />
      </Unauthenticated>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    ...Platform.select({
      web: {
        minHeight: '100vh',
      },
    }),
  },
});
