import "../global.css";
import "@/utils/fetch-polyfill";
import ThemeProvider from "@/components/ui/ThemeProvider";
import { Stack } from "expo-router";
import { Image, View, Platform } from "react-native";
import { NativeStackNavigationOptions } from "@react-navigation/native-stack";

export { ErrorBoundary } from "expo-router";

const DEFAULT_STACK_HEADER: NativeStackNavigationOptions =
  process.env.EXPO_OS !== "ios"
    ? {}
    : {
        headerTransparent: false,
        headerShadowVisible: true,
        headerLargeTitleShadowVisible: false,
      };

export default function Layout() {
  return (
    <ThemeProvider>
      <Stack screenOptions={DEFAULT_STACK_HEADER}>
        <Stack.Screen
          name="index"
          options={{
            headerTitle: () => (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Image
                  source={{ uri: "/kiweX.png" }}
                  style={{ width: 100, height: 100 }}
                  resizeMode="contain"
                />
              </View>
            ),
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
