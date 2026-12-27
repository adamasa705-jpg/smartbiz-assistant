import { SymbolView, type SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, type TextInputProps, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { MenuButton } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { setLang, useLang, useT } from "@/lib/language";
import { readable } from "@/lib/layout";
import { money, totals, type InvoiceStatus } from "@/lib/ledger";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import type { LineItem, QuoteStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const tabular = { fontVariant: ["tabular-nums" as const] };

/** Top and bottom room for a tab screen's scroll content: the status bar above, the tab bar and + below. */
export function useTabInsets() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    // The iPhone's tab bar insets the scroll view itself.
    paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
    paddingBottom: clearance + (Platform.OS === "android" ? 96 : space.group),
  };
}

export function ScreenTitle({ children, note }: { children: string; note?: string }) {
  return (
    <View className="px-margin">
      {note ? <Text className="text-[13px] font-medium text-muted-foreground">{note}</Text> : null}
      <Text accessibilityRole="header" className="text-[34px] font-bold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.6 }}>
        {children}
      </Text>
    </View>
  );
}

export function SectionTitle({ children, action }: { children: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View className="min-h-[44px] flex-row items-center justify-between px-margin">
      <Text accessibilityRole="header" className="flex-1 text-[22px] font-bold text-foreground">
        {children}
      </Text>
      {action ? (
        <Pressable accessibilityRole="button" onPress={action.onPress} className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60">
          <Text className="text-[15px] font-medium text-primary">{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Separator() {
  return <View className="ml-margin h-hairline bg-border" />;
}

export function Avatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <View className="h-[40px] w-[40px] items-center justify-center rounded-full bg-primary/10">
      <Text className="text-[15px] font-semibold text-primary">{initials}</Text>
    </View>
  );
}

export function IconDisc({ symbol, tone }: { symbol: SFSymbol; tone?: string }) {
  const c = useThemeColors();
  return (
    <View className="h-[40px] w-[40px] items-center justify-center rounded-full bg-secondary">
      <SymbolView {...symbolProps(symbol)} size={20} tintColor={tone ?? c.foreground} />
    </View>
  );
}

type RowProps = {
  title: string;
  subtitle?: string;
  value?: string;
  note?: string;
  /** Color of the note under the value; the secondary ink otherwise. */
  noteColor?: string;
  valueColor?: string;
  leading?: ReactNode;
  chevron?: boolean;
  onPress?: () => void;
};

/** One line of a list: what it is on the left, its amount and state on the right. The whole row is the target. */
export function ListRow({ title, subtitle, value, note, noteColor, valueColor, leading, chevron, onPress }: RowProps) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      className="min-h-[60px] flex-row items-center gap-item px-margin py-item active:bg-secondary"
    >
      {leading}
      <View className="flex-1 gap-0.5">
        <Text numberOfLines={1} className="text-[17px] font-medium text-foreground">
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={1} className="text-[13px] text-muted-foreground">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value || note ? (
        <View className="items-end gap-0.5">
          {value ? (
            <Text className="text-[17px] font-semibold" style={[tabular, { color: valueColor ?? c.foreground }]}>
              {value}
            </Text>
          ) : null}
          {note ? (
            <Text className="text-[13px] font-medium" style={{ color: noteColor ?? c.mutedForeground }}>
              {note}
            </Text>
          ) : null}
        </View>
      ) : null}
      {chevron ? <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} /> : null}
    </Pressable>
  );
}

const INVOICE_WORDS: Record<InvoiceStatus, string> = { paid: "Paid", partial: "Part paid", overdue: "Overdue", unpaid: "Unpaid" };
const QUOTE_WORDS: Record<QuoteStatus, string> = { pending: "Pending", accepted: "Accepted", rejected: "Rejected" };

/** The word and color for an invoice's or a quotation's state, the same wherever it shows. */
export function useStatusLook() {
  const tr = useT();
  const c = useThemeColors();
  return {
    invoice: (s: InvoiceStatus) => ({
      label: tr(INVOICE_WORDS[s]),
      color: s === "paid" ? c.positive : s === "overdue" ? c.destructive : s === "partial" ? c.warning : c.mutedForeground,
    }),
    quote: (s: QuoteStatus) => ({
      label: tr(QUOTE_WORDS[s]),
      color: s === "accepted" ? c.positive : s === "rejected" ? c.destructive : c.warning,
    }),
  };
}

/** A form or detail page: one scrolling column that stays clear of the keyboard. */
export function Page({ children, gap = space.inset }: { children: ReactNode; gap?: number }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        keyboardShouldPersistTaps="handled"
        className="flex-1 bg-background"
        contentContainerStyle={[readable, { padding: space.margin, paddingBottom: insets.bottom + space.pause, gap }]}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Field({ label, error, className, inputClassName, ...props }: TextInputProps & { label: string; error?: string; className?: string; inputClassName?: string }) {
  return (
    <View className={cn("gap-inline", className)}>
      <Text className="text-[13px] font-medium text-muted-foreground">{label}</Text>
      <Input accessibilityLabel={label} className={inputClassName} {...props} />
      {error ? <Text className="text-[13px] text-destructive">{error}</Text> : null}
    </View>
  );
}

/** A label with a menu of choices at its end. `z` keeps an open menu above the rows that follow it. */
export function MenuField({ label, value, actions, z = 10 }: { label: string; value: string; actions: { label: string; onPress: () => void }[]; z?: number }) {
  return (
    <View style={{ zIndex: z }} className="min-h-[44px] flex-row items-center justify-between gap-item">
      <Text className="text-[17px] text-foreground">{label}</Text>
      <MenuButton label={value} actions={actions} />
    </View>
  );
}

export function Fact({ label, value, strong, color }: { label: string; value: string; strong?: boolean; color?: string }) {
  const c = useThemeColors();
  return (
    <View className="flex-row items-baseline justify-between gap-item py-inline">
      <Text className={cn("flex-1 text-[15px] text-muted-foreground", strong && "text-[17px] font-semibold text-foreground")}>{label}</Text>
      <Text className={cn("text-[15px]", strong && "text-[17px] font-bold")} style={[tabular, { color: color ?? c.foreground }]}>
        {value}
      </Text>
    </View>
  );
}

/** Subtotal, discount, tax and total for a set of lines, worked out as they change. */
export function TotalsBlock({ items, taxRate, discountRate }: { items: LineItem[]; taxRate: number; discountRate: number }) {
  const tr = useT();
  const t = totals({ items, taxRate, discountRate });
  return (
    <View>
      <Fact label={tr("Subtotal")} value={money(t.subtotal)} />
      {discountRate > 0 ? <Fact label={tr("Discount ({rate}%)", { rate: discountRate })} value={`-${money(t.discount)}`} /> : null}
      {taxRate > 0 ? <Fact label={tr("Tax ({rate}%)", { rate: taxRate })} value={money(t.tax)} /> : null}
      <View className="my-inline h-hairline bg-border" />
      <Fact label={tr("Total")} value={money(t.total)} strong />
    </View>
  );
}

export function ItemLines({ items }: { items: LineItem[] }) {
  return (
    <View>
      {items.map((i, index) => (
        <View key={i.id}>
          {index ? <View className="h-hairline bg-border" /> : null}
          <View className="flex-row items-center gap-item py-item">
            <View className="flex-1 gap-0.5">
              <Text className="text-[17px] text-foreground">{i.description}</Text>
              <Text className="text-[13px] text-muted-foreground" style={tabular}>
                {i.quantity} × {money(i.unitPrice)}
              </Text>
            </View>
            <Text className="text-[17px] font-medium text-foreground" style={tabular}>
              {money(i.quantity * i.unitPrice)}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function EmptyNote({ text }: { text: string }) {
  return <Text className="px-margin py-group text-center text-[15px] text-muted-foreground">{text}</Text>;
}

/** FR / EN: the language of the whole app, kept for next time. */
export function LanguageSwitch() {
  const lang = useLang();
  return (
    <View accessibilityRole="radiogroup" className="flex-row self-start rounded-control bg-secondary">
      {(["fr", "en"] as const).map((code) => (
        <Pressable
          key={code}
          accessibilityRole="radio"
          accessibilityState={{ checked: lang === code }}
          accessibilityLabel={code === "fr" ? "Français" : "English"}
          onPress={() => setLang(code)}
          className={cn("min-h-[44px] min-w-[52px] items-center justify-center rounded-control px-item active:opacity-70", lang === code && "bg-primary")}
        >
          <Text className={cn("text-[15px] font-semibold", lang === code ? "text-primary-foreground" : "text-muted-foreground")}>{code.toUpperCase()}</Text>
        </Pressable>
      ))}
    </View>
  );
}
