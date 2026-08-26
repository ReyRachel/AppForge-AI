import { useChat } from "@ai-sdk/react";
import { useEffect, useRef, useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  View,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
  Dimensions,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";

// Only import Animated on web to avoid Expo Go compatibility issues
let Animated: any;
let useSharedValue: any;
let useAnimatedStyle: any;
let withRepeat: any;
let withTiming: any;
let withDelay: any;
let Easing: any;

if (Platform.OS === "web") {
  const reanimated = require("react-native-reanimated");
  Animated = reanimated.default;
  useSharedValue = reanimated.useSharedValue;
  useAnimatedStyle = reanimated.useAnimatedStyle;
  withRepeat = reanimated.withRepeat;
  withTiming = reanimated.withTiming;
  withDelay = reanimated.withDelay;
  Easing = reanimated.Easing;
}

import { supabase } from "@/lib/supabase";

import { KeyboardPaddingView } from "@/components/keyboard-padding";
import { CodePreview } from "@/components/code-preview";
import SyntaxDom from "./syntax-dom";
import MD from "react-native-markdown-renderer";
import * as AC from "@bacons/apple-colors";
import * as Fonts from "@/constants/fonts";
import Ionicons from "@expo/vector-icons/Ionicons";

// Particle component for web only
function Particle({
  delay,
  startX,
  startY,
  endX,
  endY,
}: {
  delay: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}) {
  if (Platform.OS !== "web") {
    return null; // Don't render particles on native
  }

  const translateX = useSharedValue(startX);
  const translateY = useSharedValue(startY);
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    translateX.value = withDelay(
      delay,
      withRepeat(
        withTiming(endX, { duration: 20000, easing: Easing.linear }),
        -1,
        false,
      ),
    );
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(endY, { duration: 20000, easing: Easing.linear }),
        -1,
        false,
      ),
    );
    opacity.value = withRepeat(
      withTiming(0.8, { duration: 3000 + delay }),
      -1,
      true,
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    "worklet";
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
      ] as any,
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: 2,
          height: 2,
          backgroundColor: "#ffffff",
          borderRadius: 1,
        },
        animatedStyle,
      ]}
    />
  );
}

function AnimatedBackground() {
  const { width, height } = Dimensions.get("window");

  if (Platform.OS === "web") {
    // Generate random particles for web
    const particles = Array.from({ length: 80 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.5 + 0.3,
    }));

    return (
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: "hidden",
          zIndex: 0,
          pointerEvents: "none",
        }}
      >
        {particles.map((particle) => (
          <div
            key={particle.id}
            style={{
              position: "absolute",
              left: particle.left,
              top: particle.top,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: "#ffffff",
              borderRadius: "50%",
              opacity: particle.opacity,
              boxShadow: "0 0 4px rgba(255,255,255,0.8)",
            }}
          />
        ))}
      </div>
    );
  }

  // React Native version for mobile
  const particles = Array.from({ length: 80 }, (_, i) => {
    const size = Math.random() * 2 + 1;
    return {
      id: i,
      left: Math.random() * width,
      top: Math.random() * height,
      size: size,
      opacity: Math.random() * 0.5 + 0.3,
    };
  });

  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: "hidden",
        zIndex: 0,
      }}
      pointerEvents="none"
    >
      {particles.map((particle) => (
        <View
          key={particle.id}
          style={{
            position: "absolute",
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            backgroundColor: "#ffffff",
            borderRadius: particle.size / 2,
            opacity: particle.opacity,
          }}
        />
      ))}
    </View>
  );
}

interface ChatHistory {
  id: string;
  title: string;
  timestamp: Date;
}

export function Chat() {
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [splitPosition, setSplitPosition] = useState(50); // percentage
  const [sidebarOpen, setSidebarOpen] = useState(Platform.OS === "web");
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const lastUserMessageRef = useRef<string>("");
  const scrollViewRef = useRef<ScrollView>(null);
  const { width } = Dimensions.get("window");
  const isMobile = width < 768;

  // Load chat history from Supabase on mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const { data, error } = await supabase
          .from("chat_history")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (data) {
          const history = data.map((item: any) => ({
            id: item.id,
            title: item.title,
            timestamp: new Date(item.timestamp),
          }));
          setChatHistory(history);
        }
      } catch (error) {
        console.error("Failed to load chat history:", error);
      }
    };

    loadHistory();
  }, []);

  // Save new chat to Supabase
  const saveToHistory = async (title: string) => {
    console.log("📤 Attempting to save to Supabase:", title);
    try {
      const { data, error } = await supabase
        .from("chat_history")
        .insert([{ title, timestamp: new Date().toISOString() }])
        .select();

      console.log("📊 Supabase response:", { data, error });

      if (error) throw error;

      if (data && data[0]) {
        const newItem = {
          id: data[0].id,
          title: data[0].title,
          timestamp: new Date(data[0].timestamp),
        };
        setChatHistory((prev) => [newItem, ...prev]);
        console.log("✅ Successfully saved to Supabase");
      }
    } catch (error) {
      console.error("❌ Failed to save chat history:", error);
    }
  };

  const { messages, isLoading, error, handleInputChange, input, handleSubmit } =
    useChat({
      maxSteps: 3,
      onFinish(message) {
        console.log("🏁 onFinish called");
        console.log("📝 Message content:", message.content);
        console.log("💬 Last user message:", lastUserMessageRef.current);

        scrollViewRef.current?.scrollToEnd({ animated: true });

        // Save to history in Supabase using the captured user message
        if (lastUserMessageRef.current) {
          const title =
            lastUserMessageRef.current.slice(0, 50) +
            (lastUserMessageRef.current.length > 50 ? "..." : "");
          console.log("💾 Saving to history:", title);
          saveToHistory(title);
          lastUserMessageRef.current = ""; // Clear after saving
        } else {
          console.warn("⚠️ No user message captured!");
        }

        // Extract code from markdown code blocks
        const codeBlockRegex = /```(?:jsx|javascript|js)\s*\n([\s\S]*?)```/g;
        const matches = [...message.content.matchAll(codeBlockRegex)];

        if (matches.length > 0) {
          const code = matches[0][1].trim();
          console.log("✅ Extracted code from markdown, length:", code.length);
          setPreviewCode(code);
        } else {
          console.log("❌ No code block found in response");
        }
      },
      onError(error) {
        console.error("💥 Chat error:", error);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      },
    });

  // Custom submit handler that captures the user message
  const customHandleSubmit = (e: any) => {
    console.log("📨 Submitting message:", input);
    lastUserMessageRef.current = input; // Store immediately in ref
    handleSubmit(e);
  };

  console.log(
    "🔄 Render - isLoading:",
    isLoading,
    "error:",
    error?.message,
    "messages:",
    messages.length,
  );

  const isGenerating =
    isLoading ||
    messages.some((msg) =>
      msg.parts.some(
        (part) =>
          part.type === "tool-invocation" &&
          (part as any).toolInvocation.toolName === "generateCode" &&
          (part as any).toolInvocation.state === "partial-call",
      ),
    );

  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText} selectable>
          {error.message}
        </Text>
      </View>
    );
  }

  const hasPreview = !!previewCode;

  const handleDividerDrag = (e: any) => {
    if (Platform.OS === "web") {
      const newPosition = (e.clientX / window.innerWidth) * 100;
      setSplitPosition(Math.min(Math.max(newPosition, 20), 80));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0a0a0a", flexDirection: "row" }}>
      <AnimatedBackground />
      {/* Sidebar */}
      {sidebarOpen && (
        <View
          style={[
            styles.sidebar,
            isMobile && {
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: "80%",
              maxWidth: 300,
              zIndex: 1000,
              shadowColor: "#000",
              shadowOffset: { width: 2, height: 0 },
              shadowOpacity: 0.5,
              shadowRadius: 8,
            },
          ]}
        >
          <View style={styles.sidebarHeader}>
            <TouchableOpacity
              style={styles.newChatButton}
              onPress={() => {
                setPreviewCode(null);
                window.location.reload();
              }}
            >
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.newChatText}>New Chat</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.historyList}>
            <Text style={styles.historySection}>History</Text>
            {chatHistory.map((chat) => (
              <TouchableOpacity key={chat.id} style={styles.historyItem}>
                <Ionicons name="chatbubble-outline" size={16} color="#666" />
                <Text style={styles.historyTitle} numberOfLines={1}>
                  {chat.title}
                </Text>
              </TouchableOpacity>
            ))}
            {chatHistory.length === 0 && (
              <Text style={styles.emptyHistory}>No history yet</Text>
            )}
          </ScrollView>

          <TouchableOpacity
            style={styles.collapseButton}
            onPress={() => setSidebarOpen(false)}
          >
            <Ionicons name="chevron-back" size={20} color="#666" />
          </TouchableOpacity>
        </View>
      )}

      {/* Backdrop overlay on mobile */}
      {sidebarOpen && isMobile && (
        <TouchableOpacity
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            zIndex: 999,
          }}
          onPress={() => setSidebarOpen(false)}
          activeOpacity={1}
        />
      )}

      {/* Toggle button when sidebar is closed */}
      {!sidebarOpen && (
        <TouchableOpacity
          style={styles.openSidebarButton}
          onPress={() => setSidebarOpen(true)}
        >
          <Ionicons name="menu" size={24} color="#666" />
        </TouchableOpacity>
      )}

      {/* Main Content */}
      <View style={{ flex: 1 }}>
        {hasPreview ? (
          <View style={{ 
            flex: 1, 
            flexDirection: isMobile ? "column" : "row"
          }}>
            {/* Live Preview Panel */}
            <View
              style={{ 
                width: isMobile ? "100%" : `${splitPosition}%`, 
                height: isMobile ? "50%" : "100%",
                backgroundColor: "#1a1a1a" 
              }}
            >
              <View style={styles.modernPanelHeader}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <View style={styles.statusDot} />
                  <Text style={styles.modernPanelTitle}>🚀 Live Preview</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setPreviewCode(null)}
                  style={styles.modernCloseButton}
                >
                  <Ionicons name="close" size={20} color="#888" />
                </TouchableOpacity>
              </View>
              <View style={{ flex: 1 }}>
                <CodePreview code={previewCode} />
              </View>
            </View>

            {/* Draggable Divider - only on web */}
            {Platform.OS === "web" && !isMobile ? (
              <div
                draggable
                onDrag={handleDividerDrag}
                style={{
                  width: 8,
                  backgroundColor: "#2a2a2a",
                  cursor: "col-resize",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  userSelect: "none",
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 40,
                    backgroundColor: "#3a3a3a",
                    borderRadius: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 3,
                    flexDirection: "column",
                  }}
                >
                  <div
                    style={{
                      width: 2,
                      height: 12,
                      backgroundColor: "#666",
                      borderRadius: 1,
                    }}
                  />
                  <div
                    style={{
                      width: 2,
                      height: 12,
                      backgroundColor: "#666",
                      borderRadius: 1,
                    }}
                  />
                </div>
              </div>
            ) : null}

            {/* Horizontal divider for mobile */}
            {isMobile && (
              <View style={{
                height: 4,
                backgroundColor: "#2a2a2a",
                width: "100%",
              }} />
            )}

            {/* Code Panel */}
            <View style={{ 
              flex: 1, 
              height: isMobile ? "50%" : "100%",
              backgroundColor: "#0f0f0f" 
            }}>
              <View style={styles.modernPanelHeader}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <View
                    style={[styles.statusDot, { backgroundColor: "#10b981" }]}
                  />
                  <Text style={styles.modernPanelTitle}>💻 Generated Code</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    if (Platform.OS === "web") {
                      (navigator as any).clipboard?.writeText(previewCode);
                    }
                  }}
                  style={styles.copyButton}
                >
                  <Ionicons name="copy-outline" size={18} color="#888" />
                  <Text style={{ color: "#888", fontSize: 12, marginLeft: 4 }}>
                    Copy
                  </Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={{ 
                flex: 1, 
                padding: isMobile ? 12 : 20 
              }}>
                <SyntaxDom code={previewCode} />
              </ScrollView>
            </View>
          </View>
        ) : (
          <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
            <View style={styles.grokContainer}>
              {messages.length === 0 ? (
                <View style={styles.emptyStateWithInput}>
                <View style={styles.emptyState}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Image
                      source={
                        Platform.OS === "web"
                          ? { uri: "/kiweX.png" }
                          : require("../../assets/kiweX.png")
                      }
                      style={{ width: 180, height: 80 }}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.subtitle}>Build React apps with AI</Text>
                </View>

                {/* Input field below logo */}
                <View style={styles.inputContainerGrok}>
                  <View style={styles.inputWrapperGrok}>
                    <TextInput
                      value={input}
                      onChange={(e) =>
                        handleInputChange({
                          ...e,
                          target: {
                            ...e.target,
                            value: e.nativeEvent.text,
                          },
                        } as unknown as React.ChangeEvent<HTMLInputElement>)
                      }
                      onSubmitEditing={(e) => {
                        e.preventDefault();
                        customHandleSubmit(e as any);
                      }}
                      multiline
                      placeholder="What do you want to build?"
                      placeholderTextColor="#666"
                      style={styles.textInputGrok}
                    />
                    <TouchableOpacity
                      onPress={(e) => customHandleSubmit(e as any)}
                      disabled={!input.trim() || isLoading}
                      style={[
                        styles.sendButtonGrok,
                        (!input.trim() || isLoading) &&
                          styles.sendButtonDisabledGrok,
                      ]}
                    >
                      <Ionicons
                        name="send"
                        size={20}
                        color={!input.trim() || isLoading ? "#999" : "#000"}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ) : (
              <>
                <ScrollView
                  ref={scrollViewRef}
                  style={{ flex: 1, maxWidth: 800, width: "100%" }}
                  contentContainerStyle={{
                    padding: 24,
                    gap: 24,
                  }}
                  keyboardShouldPersistTaps="handled"
                  onScrollBeginDrag={() => Keyboard.dismiss()}
                >
                  {messages.map((message) => {
                    if ((message as any).role === "user") {
                      return (
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "flex-end",
                          }}
                          key={message.id}
                        >
                          <View style={styles.userMessageGrok}>
                            <Text style={styles.messageText}>
                              {message.content}
                            </Text>
                          </View>
                        </View>
                      );
                    }

                    return (
                      <View
                        key={message.id}
                        style={styles.assistantMessageGrok}
                      >
                        {message.parts?.map((part, index) => {
                          if (part.type === "text") {
                            return (
                              <Text key={index} style={styles.assistantText}>
                                {part.text}
                              </Text>
                            );
                          }
                          return null;
                        })}
                      </View>
                    );
                  })}

                  {isGenerating && (
                    <View style={styles.loadingContainerGrok}>
                      <ActivityIndicator size="small" color="#666" />
                      <Text style={styles.loadingTextGrok}>Generating...</Text>
                    </View>
                  )}
                </ScrollView>

                {/* Input at bottom when there are messages */}
                <View style={styles.inputContainerGrok}>
                  <View style={styles.inputWrapperGrok}>
                    <TextInput
                      value={input}
                      onChange={(e) =>
                        handleInputChange({
                          ...e,
                          target: {
                            ...e.target,
                            value: e.nativeEvent.text,
                          },
                        } as unknown as React.ChangeEvent<HTMLInputElement>)
                      }
                      onSubmitEditing={(e) => {
                        e.preventDefault();
                        customHandleSubmit(e as any);
                      }}
                      multiline
                      placeholder="What do you want to build?"
                      placeholderTextColor="#666"
                      style={styles.textInputGrok}
                    />
                    <TouchableOpacity
                      onPress={(e) => customHandleSubmit(e as any)}
                      disabled={!input.trim() || isLoading}
                      style={[
                        styles.sendButtonGrok,
                        (!input.trim() || isLoading) &&
                          styles.sendButtonDisabledGrok,
                      ]}
                    >
                      <Ionicons
                        name="send"
                        size={20}
                        color={!input.trim() || isLoading ? "#999" : "#000"}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            )}
            </View>
          </TouchableWithoutFeedback>
        )}
      </View>
    </View>
  );
}

function MDR(props: any) {
  return (
    <MD
      {...props}
      style={{
        text: {
          color: AC.label,
          fontSize: 16,
        },
        code_inline: {
          borderWidth: 1,
          borderColor: AC.separator,
          backgroundColor: AC.systemGray5,
          padding: 4,
          borderRadius: 4,
          color: AC.label,
          fontFamily: Fonts.monospaced,
        },
      }}
    />
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  errorText: {
    color: AC.systemRed,
    textAlign: "center",
    fontSize: 16,
  },
  modernPanelHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Platform.OS === "web" ? 16 : 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2a2a2a",
    backgroundColor: "#0a0a0a",
  },
  modernPanelTitle: {
    fontSize: Platform.OS === "web" ? 14 : 13,
    fontWeight: "600",
    color: "#e0e0e0",
    letterSpacing: 0.5,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#3b82f6",
  },
  modernCloseButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: "#1a1a1a",
  },
  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#1a1a1a",
  },
  divider: {
    width: 4,
    backgroundColor: "#2a2a2a",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  dividerActive: {
    backgroundColor: "#3b82f6",
  },
  dividerHandle: {
    width: 20,
    height: 40,
    backgroundColor: "#2a2a2a",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  dividerLine: {
    width: 2,
    height: 12,
    backgroundColor: "#555",
    borderRadius: 1,
  },
  userMessage: {
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AC.separator,
    borderRadius: 16,
    backgroundColor: AC.systemBlue,
    maxWidth: "80%",
  },
  assistantMessage: {
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AC.separator,
    borderRadius: 16,
    backgroundColor: AC.secondarySystemBackground,
    gap: 12,
  },
  codeDescription: {
    fontSize: 14,
    color: AC.secondaryLabel,
    fontStyle: "italic",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
  },
  loadingText: {
    color: AC.secondaryLabel,
    fontSize: 14,
  },
  inputContainer: {
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AC.separator,
    backgroundColor: AC.secondarySystemBackground,
  },
  inputWrapper: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-end",
  },
  textInput: {
    flex: 1,
    backgroundColor: AC.systemBackground,
    color: AC.label,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AC.separator,
    fontSize: 16,
    maxHeight: 120,
  },
  sendButton: {
    backgroundColor: AC.systemBlue,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  // Sidebar styles
  sidebar: {
    width: 260,
    backgroundColor: "#0a0a0a",
    borderRightWidth: 1,
    borderRightColor: "#1a1a1a",
    flexDirection: "column",
    height: "100%",
  },
  sidebarHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1a1a",
  },
  newChatButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1a1a1a",
    padding: 12,
    borderRadius: 8,
  },
  newChatText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  historyList: {
    flex: 1,
    padding: 12,
  },
  historySection: {
    color: "#666",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    marginLeft: 4,
    textTransform: "uppercase",
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  historyTitle: {
    color: "#999",
    fontSize: 14,
    flex: 1,
  },
  emptyHistory: {
    color: "#444",
    fontSize: 13,
    textAlign: "center",
    marginTop: 20,
  },
  collapseButton: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#1a1a1a",
    alignItems: "center",
  },
  openSidebarButton: {
    position: "absolute",
    top: 16,
    left: 16,
    padding: 8,
    backgroundColor: "#1a1a1a",
    borderRadius: 8,
    zIndex: 100,
  },
  // Grok-style main container
  grokContainer: {
    flex: 1,
    backgroundColor: "#0a0a0a",
    alignItems: "center",
    justifyContent: "space-between",
  },
  emptyStateWithInput: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 20,
  },
  logo: {
    fontSize: 48,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 18,
    color: "#666",
  },
  userMessageGrok: {
    backgroundColor: "#1a1a1a",
    padding: 16,
    borderRadius: 16,
    maxWidth: Platform.OS === "web" ? "70%" : "85%",
  },
  messageText: {
    color: "#fff",
    fontSize: 15,
    lineHeight: 22,
  },
  assistantMessageGrok: {
    backgroundColor: "transparent",
    padding: 16,
  },
  assistantText: {
    color: "#e0e0e0",
    fontSize: 15,
    lineHeight: 24,
  },
  loadingContainerGrok: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  loadingTextGrok: {
    color: "#666",
    fontSize: 14,
  },
  inputContainerGrok: {
    width: "100%",
    maxWidth: 800,
    padding: Platform.OS === "web" ? 24 : 16,
    paddingBottom: Platform.OS === "web" ? 24 : 32,
  },
  inputWrapperGrok: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 24,
    padding: 4,
    paddingLeft: 20,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  textInputGrok: {
    flex: 1,
    color: "#fff",
    fontSize: 15,
    maxHeight: 120,
    minHeight: 40,
    textAlignVertical: "center",
  },
  sendButtonGrok: {
    backgroundColor: "#fff",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabledGrok: {
    opacity: 0.5,
  },
});
