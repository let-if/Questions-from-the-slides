import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../theme/useTheme";

export type SheetOption = { key: string; label: string; sublabel?: string };

type Props = {
  visible: boolean;
  title: string;
  options: SheetOption[];
  selected: string;
  onSelect: (key: string) => void;
  onClose: () => void;
};

export default function OptionSheet({ visible, title, options, selected, onSelect, onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(anim, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    } else {
      Animated.timing(anim, { toValue: 0, duration: 200, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(
        ({ finished }) => {
          if (finished) setMounted(false);
        }
      );
    }
  }, [visible, anim]);

  if (!mounted) return null;

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [420, 0] });
  const backdrop = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.45] });

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "#000000", opacity: backdrop }]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" />
        </Animated.View>

        <Animated.View
          style={{
            transform: [{ translateY }],
            backgroundColor: colors.card,
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            paddingTop: 10,
            paddingBottom: insets.bottom + 16,
            paddingHorizontal: 16,
          }}
        >
          <View style={{ alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: colors.border, marginBottom: 14 }} />
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700", marginBottom: 8, marginLeft: 4 }}>{title}</Text>

          {options.map((opt) => {
            const active = opt.key === selected;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  onSelect(opt.key);
                  onClose();
                }}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 14,
                  paddingHorizontal: 14,
                  borderRadius: 14,
                  marginTop: 6,
                  backgroundColor: active ? `${colors.primary}1A` : pressed ? `${colors.primary}0D` : "transparent",
                })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: active ? colors.primary : colors.text, fontSize: 17, fontWeight: active ? "700" : "500" }}>
                    {opt.label}
                  </Text>
                  {opt.sublabel ? <Text style={{ color: colors.muted, fontSize: 13, marginTop: 2 }}>{opt.sublabel}</Text> : null}
                </View>
                {active ? <Ionicons name="checkmark-circle" size={24} color={colors.primary} /> : null}
              </Pressable>
            );
          })}
        </Animated.View>
      </View>
    </Modal>
  );
}