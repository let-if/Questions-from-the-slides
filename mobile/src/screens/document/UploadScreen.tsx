// import React, { useState } from "react";
// import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import * as DocumentPicker from "expo-document-picker";
// import { useTranslation } from "react-i18next";
// import type { NativeStackScreenProps } from "@react-navigation/native-stack";
// import Button from "../../components/common/Button";
// import Input from "../../components/common/Input";
// import ProgressBar from "../../components/common/ProgressBar";
// import { useUploadDocument } from "../../hooks/useDocuments";
// import { useAuthStore } from "../../store/authStore";
// import { useTheme } from "../../theme/useTheme";
// import { formatFileSize } from "../../utils/formatFileSize";
// import { getErrorMessage } from "../../utils/getErrorMessage";
// import type { DocumentStackParamList } from "../../navigation/types";
// import type { AppLanguage } from "../../types/user";

// type Props = NativeStackScreenProps<DocumentStackParamList, "Upload">;

// const MAX_SIZE = 20 * 1024 * 1024;
// const MIME = {
//   pdf: "application/pdf",
//   pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
// };
// const LANGS: { code: AppLanguage; label: string }[] = [
//   { code: "EN", label: "English" },
//   { code: "AM", label: "አማርኛ" },
//   { code: "OM", label: "Afaan Oromoo" },
// ];

// type Picked = { uri: string; name: string; type: string; size?: number };

// export default function UploadScreen({ navigation }: Props) {
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const userLanguage = useAuthStore((s) => s.user?.language);
//   const upload = useUploadDocument();

//   const [file, setFile] = useState<Picked | null>(null);
//   const [title, setTitle] = useState("");
//   const [language, setLanguage] = useState<AppLanguage>(userLanguage ?? "EN");
//   const [progress, setProgress] = useState(0);
//   const [localError, setLocalError] = useState<string | null>(null);

//   const pick = async () => {
//     setLocalError(null);
//     const result = await DocumentPicker.getDocumentAsync({
//       type: [MIME.pdf, MIME.pptx],
//       copyToCacheDirectory: true,
//     });
//     if (result.canceled) return;

//     const asset = result.assets[0];
//     const ext = asset.name.split(".").pop()?.toLowerCase();
//     if (ext !== "pdf" && ext !== "pptx") return setLocalError(t("documents.wrongType"));
//     if (asset.size && asset.size > MAX_SIZE) return setLocalError(t("documents.tooLarge"));

//     setFile({ uri: asset.uri, name: asset.name, type: MIME[ext], size: asset.size });
//   };

//   const submit = () => {
//     if (!file) return;
//     setProgress(0);
//     upload.mutate(
//       {
//         file: { uri: file.uri, name: file.name, type: file.type },
//         title: title.trim() || undefined,
//         language,
//         onProgress: setProgress,
//       },
//       {
//         onSuccess: (doc) => navigation.replace("DocumentDetail", { documentId: doc.id }),
//       }
//     );
//   };

//   const busy = upload.isPending;

//   return (
//     <ScrollView
//       style={{ backgroundColor: colors.background }}
//       contentContainerStyle={styles.container}
//       keyboardShouldPersistTaps="handled"
//     >
//       <Pressable
//         onPress={pick}
//         disabled={busy}
//         style={[styles.picker, { borderColor: colors.primary, backgroundColor: colors.card }]}
//       >
//         <Ionicons name="cloud-upload-outline" size={44} color={colors.primary} />
//         <Text style={{ color: colors.text, fontWeight: "600", marginTop: 8, textAlign: "center" }}>
//           {file ? file.name : t("documents.choose")}
//         </Text>
//         {file?.size ? <Text style={{ color: colors.muted, marginTop: 4 }}>{formatFileSize(file.size)}</Text> : null}
//       </Pressable>

//       {localError ? <Text style={{ color: colors.danger }}>{localError}</Text> : null}

//       <Input label={t("documents.titleLabel")} value={title} onChangeText={setTitle} maxLength={120} editable={!busy} />

//       <View>
//         <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 8 }}>{t("documents.languageLabel")}</Text>
//         <View style={styles.chips}>
//           {LANGS.map((l) => (
//             <Pressable
//               key={l.code}
//               disabled={busy}
//               onPress={() => setLanguage(l.code)}
//               style={[
//                 styles.chip,
//                 {
//                   borderColor: colors.primary,
//                   backgroundColor: language === l.code ? colors.primary : "transparent",
//                 },
//               ]}
//             >
//               <Text style={{ color: language === l.code ? colors.onPrimary : colors.primary, fontWeight: "600" }}>
//                 {l.label}
//               </Text>
//             </Pressable>
//           ))}
//         </View>
//       </View>

//       {busy ? (
//         <View>
//           <Text style={{ color: colors.muted, marginBottom: 8 }}>{t("documents.uploading")}</Text>
//           <ProgressBar percent={progress} />
//         </View>
//       ) : null}

//       {upload.isError ? <Text style={{ color: colors.danger }}>{getErrorMessage(upload.error)}</Text> : null}

//       <Button title={t("documents.upload")} onPress={submit} disabled={!file} loading={busy} />
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { padding: 24, gap: 16 },
//   picker: {
//     borderWidth: 2,
//     borderStyle: "dashed",
//     borderRadius: 16,
//     padding: 28,
//     alignItems: "center",
//   },
//   chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
//   chip: { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
// });
import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Pill from "../../components/common/Pill";
import ProgressBar from "../../components/common/ProgressBar";
import FileIcon from "../../components/document/FileIcon";
import { useUploadDocument } from "../../hooks/useDocuments";
import { useAuthStore } from "../../store/authStore";
import { useTheme } from "../../theme/useTheme";
import { accents } from "../../theme/accents";
import { typography } from "../../theme/typography";
import { formatFileSize } from "../../utils/formatFileSize";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { DocumentStackParamList } from "../../navigation/types";
import type { AppLanguage } from "../../types/user";

type Props = NativeStackScreenProps<DocumentStackParamList, "Upload">;

const MAX_SIZE = 20 * 1024 * 1024;
const MIME = {
  pdf: "application/pdf",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};
const LANGS: { code: AppLanguage; label: string }[] = [
  { code: "EN", label: "English" },
  { code: "AM", label: "አማርኛ" },
  { code: "OM", label: "Afaan Oromoo" },
];

type Picked = { uri: string; name: string; type: string; size?: number };

export default function UploadScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const userLanguage = useAuthStore((s) => s.user?.language);
  const upload = useUploadDocument();

  const [file, setFile] = useState<Picked | null>(null);
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState<AppLanguage>(userLanguage ?? "EN");
  const [progress, setProgress] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);

  const pick = async () => {
    setLocalError(null);
    const result = await DocumentPicker.getDocumentAsync({
      type: [MIME.pdf, MIME.pptx],
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;

    const asset = result.assets[0];
    const ext = asset.name.split(".").pop()?.toLowerCase();
    if (ext !== "pdf" && ext !== "pptx") return setLocalError(t("documents.wrongType"));
    if (asset.size && asset.size > MAX_SIZE) return setLocalError(t("documents.tooLarge"));

    setFile({ uri: asset.uri, name: asset.name, type: MIME[ext], size: asset.size });
  };

  const submit = () => {
    if (!file) return;
    setProgress(0);
    upload.mutate(
      {
        file: { uri: file.uri, name: file.name, type: file.type },
        title: title.trim() || undefined,
        language,
        onProgress: setProgress,
      },
      {
        onSuccess: (doc) => navigation.replace("DocumentDetail", { documentId: doc.id }),
      }
    );
  };

  const busy = upload.isPending;
  const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20 };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 22 }} keyboardShouldPersistTaps="handled">
        {/* hero */}
        <View style={{ gap: 6 }}>
          <Text style={[typography.title, { color: colors.text }]}>{t("app.upload.headline")}</Text>
          <Text style={{ color: colors.muted, lineHeight: 21 }}>{t("app.upload.subline")}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            <Pill label={t("app.upload.featSummary")} icon="reader" color={accents.summary} />
            <Pill label={t("app.upload.featQuiz")} icon="help-circle" color={accents.quiz} />
            <Pill label={t("app.upload.featCards")} icon="albums" color={accents.cards} />
          </View>
        </View>

        {/* file zone */}
        {file ? (
          <View style={[card, { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 }]}>
            <FileIcon mimeType={file.type} size={54} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }} numberOfLines={2}>
                {file.name}
              </Text>
              {file.size ? <Text style={{ color: colors.muted, fontSize: 12 }}>{formatFileSize(file.size)}</Text> : null}
            </View>
            <Pressable
              onPress={pick}
              disabled={busy}
              hitSlop={8}
              accessibilityLabel={t("app.upload.changeFile")}
              style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: `${colors.primary}1A`, alignItems: "center", justifyContent: "center", opacity: busy ? 0.4 : 1 }}
            >
              <Ionicons name="swap-horizontal" size={20} color={colors.primary} />
            </Pressable>
            <Pressable
              onPress={() => setFile(null)}
              disabled={busy}
              hitSlop={8}
              accessibilityLabel={t("app.upload.removeFile")}
              style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: `${colors.danger}1A`, alignItems: "center", justifyContent: "center", opacity: busy ? 0.4 : 1 }}
            >
              <Ionicons name="close" size={20} color={colors.danger} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={pick}
            style={({ pressed }) => ({
              borderWidth: 2,
              borderStyle: "dashed",
              borderColor: colors.primary,
              backgroundColor: `${colors.primary}0D`,
              borderRadius: 24,
              paddingVertical: 40,
              paddingHorizontal: 20,
              alignItems: "center",
              gap: 10,
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: `${colors.primary}1F`, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="cloud-upload" size={40} color={colors.primary} />
            </View>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: "800" }}>{t("app.upload.dropTitle")}</Text>
            <Text style={{ color: colors.muted, fontSize: 13 }}>{t("app.upload.dropHint")}</Text>
          </Pressable>
        )}

        {localError ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: `${colors.danger}14`, borderRadius: 14, padding: 12 }}>
            <Ionicons name="alert-circle" size={20} color={colors.danger} />
            <Text style={{ color: colors.danger, flex: 1 }}>{localError}</Text>
          </View>
        ) : null}

        {/* details */}
        <View style={{ gap: 4 }}>
          <Text style={[typography.heading, { color: colors.text, marginBottom: 8 }]}>{t("app.upload.detailsTitle")}</Text>
          <Input label={t("documents.titleLabel")} value={title} onChangeText={setTitle} maxLength={120} editable={!busy} />

          <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 8 }}>{t("documents.languageLabel")}</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {LANGS.map((l) => {
              const active = language === l.code;
              return (
                <Pressable
                  key={l.code}
                  disabled={busy}
                  onPress={() => setLanguage(l.code)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    gap: 4,
                    paddingVertical: 12,
                    borderRadius: 16,
                    borderWidth: 1.5,
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active ? `${colors.primary}14` : colors.card,
                    opacity: busy ? 0.6 : 1,
                  }}
                >
                  <Ionicons name={active ? "checkmark-circle" : "ellipse-outline"} size={18} color={active ? colors.primary : colors.muted} />
                  <Text style={{ color: active ? colors.primary : colors.text, fontWeight: "700", fontSize: 13 }} numberOfLines={1} adjustsFontSizeToFit>
                    {l.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {busy ? (
          <View style={[card, { padding: 16, gap: 8 }]}>
            <Text style={{ color: colors.text, fontWeight: "700" }}>{t("documents.uploading")}</Text>
            <ProgressBar percent={progress} />
          </View>
        ) : null}

        {upload.isError ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: `${colors.danger}14`, borderRadius: 14, padding: 12 }}>
            <Ionicons name="alert-circle" size={20} color={colors.danger} />
            <Text style={{ color: colors.danger, flex: 1 }}>{getErrorMessage(upload.error)}</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* sticky action */}
      <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.background }}>
        <Button title={busy ? t("documents.uploading") : t("documents.upload")} onPress={submit} disabled={!file} loading={busy} />
      </View>
    </View>
  );
}