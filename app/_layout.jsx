import { useEffect, useState } from "react";
import { Redirect, Stack, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { subscribeToAuthChanges } from "../services/firebase";
import { Colors } from "../constants/theme";
import { View, ActivityIndicator, StyleSheet } from "react-native";

export default function RootLayout() {
  const [user, setUser] = useState(undefined); // undefined = loading
  const segments = useSegments();

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((firebaseUser) => {
      setUser(firebaseUser);
    });
    return unsubscribe;
  }, []);

  if (user === undefined) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <StatusBar style="light" />
      </View>
    );
  }

  const inAuthGroup = segments[0] === "(auth)";

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="post/[id]"
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: Colors.primary },
            headerTintColor: Colors.white,
            title: "Post Detail",
          }}
        />
        <Stack.Screen
          name="edit/[id]"
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: Colors.primary },
            headerTintColor: Colors.white,
            title: "Edit Post",
          }}
        />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack>
      {!user && !inAuthGroup && <Redirect href="/(auth)/login" />}
      {user && inAuthGroup && <Redirect href="/(tabs)" />}
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.primary,
  },
});
