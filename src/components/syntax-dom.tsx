import { ScrollView, Text, StyleSheet } from "react-native";
import * as AC from "@bacons/apple-colors";

export default function SyntaxDom({
  language,
  code,
}: {
  language?: string;
  code?: string;
  dom?: any;
}) {
  if (!code) return null;

  return (
    <ScrollView
      style={styles.container}
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.code} selectable>
          {code}
        </Text>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 16,
    maxHeight: 400,
  },
  code: {
    fontFamily: "monospace",
    fontSize: 14,
    color: "#D4D4D4",
    lineHeight: 20,
  },
});
