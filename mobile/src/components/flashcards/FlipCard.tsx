// import React, { useEffect, useRef } from "react";
// import { Animated, Pressable, StyleSheet, Text } from "react-native";
// import { useTheme } from "../../theme/useTheme";

// type Props = {
//   front: string;
//   back: string;
//   flipped: boolean;
//   onPress: () => void;
//   hint?: string;
// };

// // smaller text for longer content so it fits the card
// const fontFor = (s: string) =>
//   s.length <= 60 ? 24 : s.length <= 140 ? 20 : s.length <= 280 ? 17 : s.length <= 500 ? 15 : 13;

// export default function FlipCard({ front, back, flipped, onPress, hint }: Props) {
//   const { colors } = useTheme();
//   const anim = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     Animated.timing(anim, { toValue: flipped ? 1 : 0, duration: 350, useNativeDriver: true }).start();
//   }, [flipped, anim]);

//   const frontRotate = anim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
//   const backRotate = anim.interpolate({ inputRange: [0, 1], outputRange: ["180deg", "360deg"] });

//   return (
//     <Pressable onPress={onPress} style={styles.wrap}>
//       <Animated.View
//         style={[
//           styles.face,
//           { backgroundColor: colors.card, borderColor: colors.border },
//           { transform: [{ perspective: 1000 }, { rotateY: frontRotate }] },
//         ]}
//       >
//         <Text style={{ color: colors.text, fontSize: fontFor(front), fontWeight: "600", textAlign: "center" }}>
//           {front}
//         </Text>
//         {hint ? <Text style={[styles.hint, { color: colors.muted }]}>{hint}</Text> : null}
//       </Animated.View>

//       <Animated.View
//         style={[
//           styles.face,
//           { backgroundColor: colors.card, borderColor: colors.primary },
//           { transform: [{ perspective: 1000 }, { rotateY: backRotate }] },
//         ]}
//       >
//         <Text style={{ color: colors.text, fontSize: fontFor(back), textAlign: "center", lineHeight: fontFor(back) * 1.4 }}>
//           {back}
//         </Text>
//       </Animated.View>
//     </Pressable>
//   );
// }

// const styles = StyleSheet.create({
//   wrap: { height: 320 },
//   face: {
//     ...StyleSheet.absoluteFillObject,
//     backfaceVisibility: "hidden",
//     borderWidth: 1.5,
//     borderRadius: 20,
//     padding: 24,
//     alignItems: "center",
//     justifyContent: "center",
//     overflow: "hidden",
//   },
//   hint: { position: "absolute", bottom: 14, fontSize: 12 },
// });
import React, { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../theme/useTheme";

type Props = {
  front: string;
  back: string;
  flipped: boolean;
  onPress: () => void;
  hint?: string;
};

// smaller text for longer content so it fits the card
const fontFor = (s: string) =>
  s.length <= 60 ? 24 : s.length <= 140 ? 20 : s.length <= 280 ? 17 : s.length <= 500 ? 15 : 13;

export default function FlipCard({ front, back, flipped, onPress, hint }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: flipped ? 1 : 0, duration: 380, useNativeDriver: true }).start();
  }, [flipped, anim]);

  const frontRotate = anim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  const backRotate = anim.interpolate({ inputRange: [0, 1], outputRange: ["180deg", "360deg"] });

  const faceBase = {
    backgroundColor: colors.card,
    shadowColor: "#000000",
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  };

  return (
    <Pressable onPress={onPress} style={styles.wrap}>
      {/* front: the question */}
      <Animated.View
        style={[
          styles.face,
          faceBase,
          { borderColor: colors.border, transform: [{ perspective: 1200 }, { rotateY: frontRotate }] },
        ]}
      >
        <View style={[styles.tag, { backgroundColor: `${colors.primary}1A` }]}>
          <Ionicons name="help-circle" size={14} color={colors.primary} />
          <Text style={{ color: colors.primary, fontSize: 12, fontWeight: "800" }}>{t("app.cards.question")}</Text>
        </View>

        <Text style={{ color: colors.text, fontSize: fontFor(front), fontWeight: "700", textAlign: "center", lineHeight: fontFor(front) * 1.35 }}>
          {front}
        </Text>

        {hint ? (
          <View style={styles.hintRow}>
            <Ionicons name="sync" size={14} color={colors.muted} />
            <Text style={{ color: colors.muted, fontSize: 12 }}>{hint}</Text>
          </View>
        ) : null}
      </Animated.View>

      {/* back: the answer */}
      <Animated.View
        style={[
          styles.face,
          faceBase,
          { borderColor: colors.success, transform: [{ perspective: 1200 }, { rotateY: backRotate }] },
        ]}
      >
        <View style={[styles.tag, { backgroundColor: `${colors.success}1F` }]}>
          <Ionicons name="checkmark-circle" size={14} color={colors.success} />
          <Text style={{ color: colors.success, fontSize: 12, fontWeight: "800" }}>{t("app.cards.answer")}</Text>
        </View>

        <Text style={{ color: colors.text, fontSize: fontFor(back), textAlign: "center", lineHeight: fontFor(back) * 1.45 }}>
          {back}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 340 },
  face: {
    ...StyleSheet.absoluteFillObject,
    backfaceVisibility: "hidden",
    borderWidth: 1.5,
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingVertical: 28,
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    overflow: "hidden",
  },
  tag: {
    position: "absolute",
    top: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  hintRow: { position: "absolute", bottom: 16, flexDirection: "row", alignItems: "center", gap: 6 },
});