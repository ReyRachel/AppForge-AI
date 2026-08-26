import React, { useEffect, useRef } from "react";
import { View, Platform, Text, StyleSheet } from "react-native";

interface CodePreviewProps {
  code: string;
}

export function CodePreview({ code }: CodePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (code && iframeRef.current && Platform.OS === "web") {
      const iframeDoc = iframeRef.current.contentDocument;
      if (iframeDoc) {
        // Remove import statements and export default, make code browser-compatible
        let processedCode = code
          .replace(
            /import\s+React,?\s*{[^}]*}\s*from\s*['"]react['"];?\s*/g,
            "",
          )
          .replace(/import\s+React\s*from\s*['"]react['"];?\s*/g, "")
          .replace(/export\s+default\s+function/g, "function");

        const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    }
    * {
      box-sizing: border-box;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <script type="text/babel">
    const { useState, useEffect, useRef, useMemo, useCallback } = React;
    
    ${processedCode}
    
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(React.createElement(App));
  </script>
</body>
</html>`;

        iframeDoc.open();
        iframeDoc.write(htmlContent);
        iframeDoc.close();
      }
    }
  }, [code]);

  if (!code) {
    return (
      <View style={styles.container}>
        <Text style={styles.placeholderText}>
          No preview yet. Ask AI to create something!
        </Text>
      </View>
    );
  }

  if (Platform.OS !== "web") {
    return (
      <View style={styles.container}>
        <Text style={styles.placeholderText}>
          Preview only available on web
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <iframe
        ref={iframeRef as any}
        style={{
          width: "100%",
          height: "100%",
          border: "none",
          backgroundColor: "white",
        }}
        sandbox="allow-scripts allow-same-origin"
        title="Code Preview"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
  },
  placeholderText: {
    color: "#666",
    fontSize: 16,
    textAlign: "center",
    marginTop: 50,
  },
});
