import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../theme/useTheme";

type Props = { title?: string; children: React.ReactNode };

// a titled, rounded group; thin dividers are added between the rows automatically
export default function SettingsSection({ title, children }: Props) {
  const { colors } = useTheme();
  const items = React.Children.toArray(children);

  return (
    <View>
      {title ? (
        <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "600", marginLeft: 6, marginBottom: 8 }}>
          {title}
        </Text>
      ) : null}

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 18,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: "hidden",
        }}
      >
        {items.map((child, i) => (
          <React.Fragment key={i}>
            {child}
            {i < items.length - 1 ? (
              <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: 60 }} />
            ) : null}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}