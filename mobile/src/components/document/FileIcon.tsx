import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { accents } from "../../theme/accents";

export default function FileIcon({ mimeType, size = 48 }: { mimeType: string; size?: number }) {
  const isPdf = mimeType === "application/pdf";
  const color = isPdf ? accents.pdf : accents.pptx;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: `${color}1F`,
        alignItems: "center",
        justifyContent: "center",
        gap: size * 0.02,
      }}
    >
      <Ionicons name={isPdf ? "document-text" : "easel"} size={size * 0.42} color={color} />
      <Text style={{ color, fontSize: size * 0.2, fontWeight: "800" }}>{isPdf ? "PDF" : "PPT"}</Text>
    </View>
  );
}