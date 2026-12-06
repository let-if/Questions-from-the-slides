// // import ScreenPlaceholder from "../../components/common/ScreenPlaceholder";

// // export default function LibraryScreen() {
// //   return <ScreenPlaceholder title="Library" />;
// // }
// import React from "react";
// import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useTranslation } from "react-i18next";
// import type { NativeStackScreenProps } from "@react-navigation/native-stack";
// import Button from "../../components/common/Button";
// import EmptyState from "../../components/common/EmptyState";
// import Loader from "../../components/common/Loader";
// import DocumentCard from "../../components/document/DocumentCard";
// import { useDeleteDocument, useDocuments } from "../../hooks/useDocuments";
// import { useTheme } from "../../theme/useTheme";
// import type { DocumentStackParamList } from "../../navigation/types";
// import type { DocumentItem } from "../../types/document";

// type Props = NativeStackScreenProps<DocumentStackParamList, "LibraryList">;

// export default function LibraryScreen({ navigation }: Props) {
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const { data, isLoading, isError, refetch, isRefetching } = useDocuments();
//   const del = useDeleteDocument();

//   const confirmDelete = (doc: DocumentItem) =>
//     Alert.alert(t("documents.deleteTitle"), t("documents.deleteText"), [
//       { text: t("documents.cancel"), style: "cancel" },
//       { text: t("documents.delete"), style: "destructive", onPress: () => del.mutate(doc.id) },
//     ]);

//   if (isLoading) return <Loader />;

//   if (isError) {
//     return (
//       <View style={[styles.center, { backgroundColor: colors.background }]}>
//         <Text style={{ color: colors.danger, marginBottom: 12 }}>{t("documents.loadError")}</Text>
//         <Button title={t("documents.retry")} onPress={() => refetch()} />
//       </View>
//     );
//   }

//   return (
//     <View style={{ flex: 1, backgroundColor: colors.background }}>
//       <FlatList
//         data={data?.items ?? []}
//         keyExtractor={(d) => d.id}
//         contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
//         refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
//         ListEmptyComponent={<EmptyState title={t("documents.emptyTitle")} text={t("documents.emptyText")} />}
//         renderItem={({ item }) => (
//           <DocumentCard
//             doc={item}
//             onPress={() => navigation.navigate("DocumentDetail", { documentId: item.id })}
//             onLongPress={() => confirmDelete(item)}
//           />
//         )}
//       />

//       <Pressable
//         onPress={() => navigation.navigate("Upload")}
//         style={[styles.fab, { backgroundColor: colors.primary }]}
//       >
//         <Ionicons name="add" size={30} color={colors.onPrimary} />
//       </Pressable>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
//   fab: {
//     position: "absolute",
//     right: 20,
//     bottom: 20,
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     alignItems: "center",
//     justifyContent: "center",
//     elevation: 4,
//   },
// });
import React, { useMemo, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import SearchBar from "../../components/common/SearchBar";
import DocumentCard from "../../components/document/DocumentCard";
import { useDeleteDocument, useDocuments } from "../../hooks/useDocuments";
import { useTheme } from "../../theme/useTheme";
import type { DocumentStackParamList } from "../../navigation/types";
import type { DocumentItem } from "../../types/document";

type Props = NativeStackScreenProps<DocumentStackParamList, "LibraryList">;
type Filter = "all" | "ready" | "progress" | "failed";

const groupOf = (d: DocumentItem): Exclude<Filter, "all"> =>
  d.status === "DONE" ? "ready" : d.status === "FAILED" ? "failed" : "progress";

export default function LibraryScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data, isLoading, isError, refetch, isRefetching } = useDocuments();
  const del = useDeleteDocument();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const items = data?.items ?? [];

  const counts = useMemo(() => {
    const c = { all: items.length, ready: 0, progress: 0, failed: 0 };
    items.forEach((d) => c[groupOf(d)]++);
    return c;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (d) => (filter === "all" || groupOf(d) === filter) && (!q || d.title.toLowerCase().includes(q))
    );
  }, [items, filter, query]);

  const confirmDelete = (doc: DocumentItem) =>
    Alert.alert(t("documents.deleteTitle"), t("documents.deleteText"), [
      { text: t("documents.cancel"), style: "cancel" },
      { text: t("documents.delete"), style: "destructive", onPress: () => del.mutate(doc.id) },
    ]);

  if (isLoading) return <Loader />;

  if (isError) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.background }}>
        <Text style={{ color: colors.danger, marginBottom: 12 }}>{t("documents.loadError")}</Text>
        <Button title={t("documents.retry")} onPress={() => refetch()} />
      </View>
    );
  }

  // no documents at all: a friendly start screen
  if (items.length === 0) {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 20 }}>
        <EmptyState title={t("documents.emptyTitle")} text={t("documents.emptyText")} icon="cloud-upload-outline">
          <Button title={t("home.upload")} onPress={() => navigation.navigate("Upload")} />
        </EmptyState>
      </ScrollView>
    );
  }

  const chips: { key: Filter; label: string }[] = [
    { key: "all", label: t("app.library.filterAll") },
    { key: "ready", label: t("app.library.filterReady") },
    { key: "progress", label: t("app.library.filterProgress") },
    { key: "failed", label: t("app.library.filterFailed") },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* search + filters stay fixed while the list scrolls */}
      <View style={{ paddingHorizontal: 16, paddingTop: 4, gap: 12 }}>
        <SearchBar value={query} onChangeText={setQuery} placeholder={t("app.library.searchPlaceholder")} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
          {chips
            .filter((c) => c.key === "all" || counts[c.key] > 0)
            .map((c) => {
              const active = filter === c.key;
              return (
                <Pressable
                  key={c.key}
                  onPress={() => setFilter(c.key)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 20,
                    backgroundColor: active ? colors.primary : colors.card,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: "600", fontSize: 13 }}>{c.label}</Text>
                  <Text style={{ color: active ? colors.onPrimary : colors.muted, fontWeight: "700", fontSize: 12 }}>{counts[c.key]}</Text>
                </Pressable>
              );
            })}
        </ScrollView>

        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "600" }}>
          {t("app.library.docCount", { count: filtered.length })}
        </Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(d) => d.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingTop: 8, gap: 12, paddingBottom: 110, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        ListEmptyComponent={
          <EmptyState title={t("app.library.noResults")} text={t("app.library.noResultsText")} icon="search-outline" />
        }
        renderItem={({ item }) => (
          <DocumentCard
            doc={item}
            onPress={() => navigation.navigate("DocumentDetail", { documentId: item.id })}
            onLongPress={() => confirmDelete(item)}
            onMore={() => confirmDelete(item)}
          />
        )}
      />

      <Pressable
        onPress={() => navigation.navigate("Upload")}
        style={({ pressed }) => ({
          position: "absolute",
          right: 20,
          bottom: 20,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          height: 54,
          paddingHorizontal: 20,
          borderRadius: 27,
          backgroundColor: colors.primary,
          opacity: pressed ? 0.92 : 1,
          elevation: 6,
          shadowColor: "#000000",
          shadowOpacity: 0.25,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
        })}
      >
        <Ionicons name="add" size={24} color={colors.onPrimary} />
        <Text style={{ color: colors.onPrimary, fontWeight: "800", fontSize: 15 }}>{t("app.library.uploadFab")}</Text>
      </Pressable>
    </View>
  );
}