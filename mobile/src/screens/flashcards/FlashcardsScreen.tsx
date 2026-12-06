// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { Alert, Pressable, ScrollView, Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useTranslation } from "react-i18next";
// import type { NativeStackScreenProps } from "@react-navigation/native-stack";
// import Button from "../../components/common/Button";
// import EmptyState from "../../components/common/EmptyState";
// import Loader from "../../components/common/Loader";
// import ProgressBar from "../../components/common/ProgressBar";
// import FlipCard from "../../components/flashcards/FlipCard";
// import { useDeck, useResetDeck, useSetCardProgress } from "../../hooks/useFlashcards";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";
// import type { DocumentStackParamList } from "../../navigation/types";

// type Props = NativeStackScreenProps<DocumentStackParamList, "Flashcards">;

// function shuffled<T>(arr: T[]): T[] {
//   const a = [...arr];
//   for (let i = a.length - 1; i > 0; i--) {
//     const j = Math.floor(Math.random() * (i + 1));
//     [a[i], a[j]] = [a[j], a[i]];
//   }
//   return a;
// }

// export default function FlashcardsScreen({ route }: Props) {
//   const { documentId } = route.params;
//   const { t } = useTranslation();
//   const { colors } = useTheme();

//   const { data: deck, isLoading, isError } = useDeck(documentId);
//   const save = useSetCardProgress();
//   const reset = useResetDeck();

//   const initialized = useRef(false);
//   const [known, setKnown] = useState<Record<string, boolean>>({});
//   const [session, setSession] = useState<string[]>([]); // card ids in study order
//   const [index, setIndex] = useState(0);
//   const [flipped, setFlipped] = useState(false);
//   const [mode, setMode] = useState<"all" | "review">("all");
//   const [saveError, setSaveError] = useState(false);

//   // load the deck into local state once
//   useEffect(() => {
//     if (deck && !initialized.current) {
//       initialized.current = true;
//       const map: Record<string, boolean> = {};
//       deck.cards.forEach((c) => (map[c.id] = c.known));
//       setKnown(map);
//       setSession(deck.cards.map((c) => c.id));
//     }
//   }, [deck]);

//   const byId = useMemo(() => new Map((deck?.cards ?? []).map((c) => [c.id, c])), [deck]);

//   if (isLoading) return <Loader />;
//   if (isError || !deck) {
//     return (
//       <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
//         <Text style={{ color: colors.danger }}>{t("flashcards.loadError")}</Text>
//       </View>
//     );
//   }
//   if (deck.cards.length === 0) {
//     return (
//       <View style={{ flex: 1, backgroundColor: colors.background }}>
//         <EmptyState title={t("flashcards.empty")} icon="albums-outline" />
//       </View>
//     );
//   }

//   const total = deck.cards.length;
//   const knownCount = Object.values(known).filter(Boolean).length;
//   const unknownCount = total - knownCount;
//   const current = session[index] ? byId.get(session[index]) : undefined;
//   const finished = session.length > 0 && index >= session.length;

//   const startSession = (ids: string[], nextMode: "all" | "review") => {
//     setSession(ids);
//     setMode(nextMode);
//     setIndex(0);
//     setFlipped(false);
//   };
//   const showAll = () => startSession(deck.cards.map((c) => c.id), "all");
//   const showReview = () => startSession(deck.cards.filter((c) => !known[c.id]).map((c) => c.id), "review");
//   const doShuffle = () => {
//     setSession((s) => shuffled(s));
//     setIndex(0);
//     setFlipped(false);
//   };

//   const answer = (cardId: string, value: boolean) => {
//     const previous = known[cardId] ?? false;
//     setKnown((k) => ({ ...k, [cardId]: value })); // instant UI, saved in the background
//     setSaveError(false);
//     save.mutate(
//       { flashcardId: cardId, known: value },
//       {
//         onError: () => {
//           setKnown((k) => ({ ...k, [cardId]: previous }));
//           setSaveError(true);
//         },
//       }
//     );
//     setIndex((i) => i + 1);
//     setFlipped(false);
//   };

//   const confirmReset = () =>
//     Alert.alert(t("flashcards.resetTitle"), t("flashcards.resetText"), [
//       { text: t("documents.cancel"), style: "cancel" },
//       {
//         text: t("flashcards.reset"),
//         style: "destructive",
//         onPress: () =>
//           reset.mutate(documentId, {
//             onSuccess: () => {
//               setKnown({});
//               startSession(deck.cards.map((c) => c.id), "all");
//             },
//           }),
//       },
//     ]);

//   const chip = (active: boolean) => ({
//     borderWidth: 1.5,
//     borderColor: colors.primary,
//     backgroundColor: active ? colors.primary : "transparent",
//     borderRadius: 20,
//     paddingHorizontal: 14,
//     paddingVertical: 7,
//   });

//   return (
//     <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, gap: 16 }}>
//       {/* mode chips + shuffle */}
//       <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
//         <Pressable onPress={showAll} style={chip(mode === "all")}>
//           <Text style={{ color: mode === "all" ? colors.onPrimary : colors.primary, fontWeight: "600" }}>
//             {t("flashcards.all", { count: total })}
//           </Text>
//         </Pressable>
//         <Pressable onPress={showReview} style={chip(mode === "review")}>
//           <Text style={{ color: mode === "review" ? colors.onPrimary : colors.primary, fontWeight: "600" }}>
//             {t("flashcards.toReview", { count: unknownCount })}
//           </Text>
//         </Pressable>
//         <View style={{ flex: 1 }} />
//         <Pressable onPress={doShuffle} hitSlop={10} accessibilityLabel={t("flashcards.shuffle")}>
//           <Ionicons name="shuffle" size={26} color={colors.primary} />
//         </Pressable>
//       </View>

//       {session.length === 0 ? (
//         <View style={{ alignItems: "center", gap: 12, paddingTop: 40 }}>
//           <Ionicons name="checkmark-circle" size={64} color={colors.success} />
//           <Text style={{ color: colors.success, fontWeight: "600", textAlign: "center" }}>
//             {t("flashcards.allKnown")}
//           </Text>
//         </View>
//       ) : finished ? (
//         <View style={{ alignItems: "center", gap: 14, paddingTop: 24 }}>
//           <Ionicons name="trophy-outline" size={64} color={colors.primary} />
//           <Text style={[typography.title, { color: colors.text }]}>{t("flashcards.doneTitle")}</Text>
//           <Text style={{ color: colors.muted }}>{t("flashcards.doneText", { known: knownCount, total })}</Text>

//           <View style={{ alignSelf: "stretch", gap: 12, marginTop: 8 }}>
//             {unknownCount > 0 ? (
//               <Button title={t("flashcards.reviewUnknown")} onPress={showReview} />
//             ) : (
//               <Text style={{ color: colors.success, textAlign: "center", fontWeight: "600" }}>
//                 {t("flashcards.allKnown")}
//               </Text>
//             )}
//             <Button title={t("flashcards.startOver")} variant="outline" onPress={showAll} />
//           </View>
//         </View>
//       ) : current ? (
//         <>
//           <View>
//             <Text style={{ color: colors.muted, marginBottom: 8 }}>
//               {t("flashcards.cardOf", { current: index + 1, total: session.length })}
//             </Text>
//             <ProgressBar percent={Math.round((index / session.length) * 100)} />
//           </View>

//           {/* key = new card starts un-flipped, so the next answer never flashes */}
//           <FlipCard
//             key={current.id}
//             front={current.front}
//             back={current.back}
//             flipped={flipped}
//             onPress={() => setFlipped((f) => !f)}
//             hint={flipped ? undefined : t("flashcards.tapToFlip")}
//           />

//           <View style={{ flexDirection: "row", gap: 12, height: 52 }}>
//             {flipped ? (
//               <>
//                 <AnswerButton
//                   label={t("flashcards.learning")}
//                   color={colors.danger}
//                   icon="close"
//                   onPress={() => answer(current.id, false)}
//                 />
//                 <AnswerButton
//                   label={t("flashcards.know")}
//                   color={colors.success}
//                   icon="checkmark"
//                   onPress={() => answer(current.id, true)}
//                 />
//               </>
//             ) : null}
//           </View>

//           {saveError ? <Text style={{ color: colors.danger, textAlign: "center" }}>{t("flashcards.saveError")}</Text> : null}
//         </>
//       ) : null}

//       <Pressable onPress={confirmReset} style={{ alignSelf: "center", padding: 8, marginTop: 8 }}>
//         <Text style={{ color: colors.muted, fontSize: 13 }}>{t("flashcards.resetProgress")}</Text>
//       </Pressable>
//     </ScrollView>
//   );
// }

// function AnswerButton({
//   label,
//   color,
//   icon,
//   onPress,
// }: {
//   label: string;
//   color: string;
//   icon: keyof typeof Ionicons.glyphMap;
//   onPress: () => void;
// }) {
//   return (
//     <Pressable
//       onPress={onPress}
//       style={({ pressed }) => ({
//         flex: 1,
//         flexDirection: "row",
//         alignItems: "center",
//         justifyContent: "center",
//         gap: 8,
//         borderRadius: 12,
//         borderWidth: 1.5,
//         borderColor: color,
//         backgroundColor: `${color}22`,
//         opacity: pressed ? 0.8 : 1,
//       })}
//     >
//       <Ionicons name={icon} size={20} color={color} />
//       <Text style={{ color, fontWeight: "700", fontSize: 15 }}>{label}</Text>
//     </Pressable>
//   );
// }
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import Pill from "../../components/common/Pill";
import StepProgress from "../../components/common/StepProgress";
import FlipCard from "../../components/flashcards/FlipCard";
import { useDeck, useResetDeck, useSetCardProgress } from "../../hooks/useFlashcards";
import { useTheme } from "../../theme/useTheme";
import { accents } from "../../theme/accents";
import { typography } from "../../theme/typography";
import type { DocumentStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<DocumentStackParamList, "Flashcards">;

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function FlashcardsScreen({ route }: Props) {
  const { documentId } = route.params;
  const { t } = useTranslation();
  const { colors } = useTheme();

  const { data: deck, isLoading, isError } = useDeck(documentId);
  const save = useSetCardProgress();
  const reset = useResetDeck();

  const initialized = useRef(false);
  const [known, setKnown] = useState<Record<string, boolean>>({});
  const [session, setSession] = useState<string[]>([]); // card ids in study order
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mode, setMode] = useState<"all" | "review">("all");
  const [saveError, setSaveError] = useState(false);

  // load the deck into local state once
  useEffect(() => {
    if (deck && !initialized.current) {
      initialized.current = true;
      const map: Record<string, boolean> = {};
      deck.cards.forEach((c) => (map[c.id] = c.known));
      setKnown(map);
      setSession(deck.cards.map((c) => c.id));
    }
  }, [deck]);

  const byId = useMemo(() => new Map((deck?.cards ?? []).map((c) => [c.id, c])), [deck]);

  if (isLoading) return <Loader />;
  if (isError || !deck) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Text style={{ color: colors.danger }}>{t("flashcards.loadError")}</Text>
      </View>
    );
  }
  if (deck.cards.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <EmptyState title={t("flashcards.empty")} icon="albums-outline" />
      </View>
    );
  }

  const total = deck.cards.length;
  const knownCount = Object.values(known).filter(Boolean).length;
  const unknownCount = total - knownCount;
  const current = session[index] ? byId.get(session[index]) : undefined;
  const finished = session.length > 0 && index >= session.length;

  const startSession = (ids: string[], nextMode: "all" | "review") => {
    setSession(ids);
    setMode(nextMode);
    setIndex(0);
    setFlipped(false);
  };
  const showAll = () => startSession(deck.cards.map((c) => c.id), "all");
  const showReview = () => startSession(deck.cards.filter((c) => !known[c.id]).map((c) => c.id), "review");
  const doShuffle = () => {
    setSession((s) => shuffled(s));
    setIndex(0);
    setFlipped(false);
  };

  const answer = (cardId: string, value: boolean) => {
    const previous = known[cardId] ?? false;
    setKnown((k) => ({ ...k, [cardId]: value })); // instant UI, saved in the background
    setSaveError(false);
    save.mutate(
      { flashcardId: cardId, known: value },
      {
        onError: () => {
          setKnown((k) => ({ ...k, [cardId]: previous }));
          setSaveError(true);
        },
      }
    );
    setIndex((i) => i + 1);
    setFlipped(false);
  };

  const confirmReset = () =>
    Alert.alert(t("flashcards.resetTitle"), t("flashcards.resetText"), [
      { text: t("documents.cancel"), style: "cancel" },
      {
        text: t("flashcards.reset"),
        style: "destructive",
        onPress: () =>
          reset.mutate(documentId, {
            onSuccess: () => {
              setKnown({});
              startSession(deck.cards.map((c) => c.id), "all");
            },
          }),
      },
    ]);

  const chip = (active: boolean) => ({
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: active ? colors.primary : colors.card,
    borderWidth: 1,
    borderColor: active ? colors.primary : colors.border,
  });

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 40 }}>
      {/* counters */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Pill label={t("app.cards.known", { count: knownCount })} icon="checkmark-circle" color={colors.success} />
        <Pill label={t("app.cards.learning", { count: unknownCount })} icon="time" color={colors.danger} />
      </View>

      {/* mode + shuffle */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Pressable onPress={showAll} style={chip(mode === "all")}>
          <Text style={{ color: mode === "all" ? colors.onPrimary : colors.text, fontWeight: "600", fontSize: 13 }}>
            {t("flashcards.all", { count: total })}
          </Text>
        </Pressable>
        <Pressable onPress={showReview} style={chip(mode === "review")}>
          <Text style={{ color: mode === "review" ? colors.onPrimary : colors.text, fontWeight: "600", fontSize: 13 }}>
            {t("flashcards.toReview", { count: unknownCount })}
          </Text>
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={doShuffle}
          hitSlop={10}
          accessibilityLabel={t("flashcards.shuffle")}
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: `${accents.cards}1F`, alignItems: "center", justifyContent: "center" }}
        >
          <Ionicons name="shuffle" size={22} color={accents.cards} />
        </Pressable>
      </View>

      {session.length === 0 ? (
        <View style={{ alignItems: "center", gap: 12, paddingTop: 40 }}>
          <Ionicons name="checkmark-circle" size={72} color={colors.success} />
          <Text style={{ color: colors.success, fontWeight: "700", textAlign: "center" }}>{t("flashcards.allKnown")}</Text>
        </View>
      ) : finished ? (
        <View style={{ alignItems: "center", gap: 14, paddingTop: 16 }}>
          <View style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: `${colors.primary}1F`, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="trophy" size={46} color={colors.primary} />
          </View>
          <Text style={[typography.title, { color: colors.text }]}>{t("flashcards.doneTitle")}</Text>
          <Text style={{ color: colors.muted }}>{t("flashcards.doneText", { known: knownCount, total })}</Text>

          <View style={{ flexDirection: "row", gap: 10, alignSelf: "stretch", marginTop: 6 }}>
            <View style={{ flex: 1, alignItems: "center", paddingVertical: 14, borderRadius: 18, backgroundColor: `${colors.success}14`, borderWidth: 1, borderColor: `${colors.success}33` }}>
              <Text style={{ color: colors.success, fontSize: 26, fontWeight: "800" }}>{knownCount}</Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>{t("app.cards.known", { count: knownCount })}</Text>
            </View>
            <View style={{ flex: 1, alignItems: "center", paddingVertical: 14, borderRadius: 18, backgroundColor: `${colors.danger}14`, borderWidth: 1, borderColor: `${colors.danger}33` }}>
              <Text style={{ color: colors.danger, fontSize: 26, fontWeight: "800" }}>{unknownCount}</Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>{t("app.cards.learning", { count: unknownCount })}</Text>
            </View>
          </View>

          <View style={{ alignSelf: "stretch", gap: 12, marginTop: 8 }}>
            {unknownCount > 0 ? (
              <Button title={t("flashcards.reviewUnknown")} onPress={showReview} />
            ) : (
              <Text style={{ color: colors.success, textAlign: "center", fontWeight: "700" }}>{t("flashcards.allKnown")}</Text>
            )}
            <Button title={t("flashcards.startOver")} variant="outline" onPress={showAll} />
          </View>
        </View>
      ) : current ? (
        <>
          <View style={{ gap: 10 }}>
            <Text style={{ color: colors.text, fontWeight: "800", fontSize: 15 }}>
              {t("flashcards.cardOf", { current: index + 1, total: session.length })}
            </Text>
            <StepProgress
              total={session.length}
              current={index}
              done={session.map((_, i) => i < index)}
              doneColor={accents.cards}
            />
          </View>

          {/* key = new card starts un-flipped, so the next answer never flashes */}
          <FlipCard
            key={current.id}
            front={current.front}
            back={current.back}
            flipped={flipped}
            onPress={() => setFlipped((f) => !f)}
            hint={flipped ? undefined : t("flashcards.tapToFlip")}
          />

          <View style={{ flexDirection: "row", gap: 12, height: 58 }}>
            {flipped ? (
              <>
                <AnswerButton label={t("flashcards.learning")} color={colors.danger} icon="close" onPress={() => answer(current.id, false)} />
                <AnswerButton label={t("flashcards.know")} color={colors.success} icon="checkmark" onPress={() => answer(current.id, true)} />
              </>
            ) : null}
          </View>

          {saveError ? <Text style={{ color: colors.danger, textAlign: "center" }}>{t("flashcards.saveError")}</Text> : null}
        </>
      ) : null}

      <Pressable
        onPress={confirmReset}
        style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, padding: 10 }}
      >
        <Ionicons name="refresh" size={14} color={colors.muted} />
        <Text style={{ color: colors.muted, fontSize: 13 }}>{t("flashcards.resetProgress")}</Text>
      </Pressable>
    </ScrollView>
  );
}

function AnswerButton({
  label,
  color,
  icon,
  onPress,
}: {
  label: string;
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: color,
        backgroundColor: `${color}1A`,
        opacity: pressed ? 0.8 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      <Ionicons name={icon} size={22} color={color} />
      <Text style={{ color, fontWeight: "800", fontSize: 15 }} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}