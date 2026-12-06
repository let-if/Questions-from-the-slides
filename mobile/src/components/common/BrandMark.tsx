import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function BrandMark({ size = 72 }: { size?: number }) {
  const s = size;
  return (
    <View
      style={{
        width: s,
        height: s,
        borderRadius: s * 0.26,
        backgroundColor: "#4F46E5",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: s * 0.03,
        borderColor: "rgba(255,255,255,0.35)",
      }}
    >
      <View
        style={{
          position: "absolute",
          width: s * 0.52,
          height: s * 0.4,
          borderRadius: s * 0.07,
          backgroundColor: "rgba(255,255,255,0.45)",
          transform: [{ translateX: s * 0.04 }, { translateY: -s * 0.05 }, { rotate: "6deg" }],
        }}
      />
      <View
        style={{
          width: s * 0.52,
          height: s * 0.4,
          borderRadius: s * 0.07,
          backgroundColor: "#FFFFFF",
          alignItems: "center",
          justifyContent: "center",
          transform: [{ rotate: "-5deg" }],
        }}
      >
        <Text style={{ color: "#4F46E5", fontSize: s * 0.3, fontWeight: "900" }}>?</Text>
      </View>
      <View
        style={{
          position: "absolute",
          right: s * 0.12,
          bottom: s * 0.14,
          width: s * 0.26,
          height: s * 0.26,
          borderRadius: s * 0.13,
          backgroundColor: "#22C55E",
          borderWidth: s * 0.025,
          borderColor: "#4F46E5",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name="checkmark" size={s * 0.17} color="#FFFFFF" />
      </View>
    </View>
  );
}