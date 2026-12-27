import { SymbolView } from "expo-symbols";
import { useMemo } from "react";
import { View } from "react-native";

import { Page } from "@/components/app/ui";
import { Meter } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { useT } from "@/lib/language";
import { FREE_INVOICES_PER_MONTH } from "@/lib/config";
import { invoicesThisMonth } from "@/lib/ledger";
import { useData } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const FREE = ["Customer management", "{n} invoices a month", "Financial overview", "Expenses, payments and quotations"];
const PREMIUM = ["Unlimited invoices", "Advanced reports", "Business analytics", "More features as they arrive"];

export default function Plan() {
  const tr = useT();
  const data = useData();
  const c = useThemeColors();
  const now = useMemo(() => new Date(), []);
  const used = invoicesThisMonth(data.invoices, now);
  return (
    <Page gap={0}>
      <Text className="text-[13px] font-medium text-primary">{tr("Your plan")}</Text>
      <Text accessibilityRole="header" className="text-[28px] font-bold text-foreground" style={{ lineHeight: 34 }}>
        {tr("Free")}
      </Text>
      <View className="mt-inset">
        <Meter label={tr("Invoices this month")} value={Math.min(used, FREE_INVOICES_PER_MONTH)} max={FREE_INVOICES_PER_MONTH} valueText={tr("{used} of {max}", { used, max: FREE_INVOICES_PER_MONTH })} />
      </View>
      {used > FREE_INVOICES_PER_MONTH ? (
        <Text className="mt-stack text-[13px] text-muted-foreground">{tr("You are over the free allowance. Nothing is blocked while Premium is not available yet.")}</Text>
      ) : null}
      <View className="mt-inset">
        {FREE.map((f) => (
          <Feature key={f} text={tr(f, { n: FREE_INVOICES_PER_MONTH })} tone={c.primary} />
        ))}
      </View>

      <View className="mt-group rounded-card bg-card p-inset">
        <Text className="text-[13px] font-medium text-muted-foreground">{tr("Coming later")}</Text>
        <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
          Premium
        </Text>
        <View className="mt-stack">
          {PREMIUM.map((f) => (
            <Feature key={f} text={tr(f)} tone={c.mutedForeground} />
          ))}
        </View>
        <Text className="mt-stack text-[13px] text-muted-foreground">{tr("Premium cannot be bought yet. You will not be charged for anything in this app.")}</Text>
      </View>
    </Page>
  );
}

function Feature({ text, tone }: { text: string; tone: string }) {
  return (
    <View className="min-h-[36px] flex-row items-center gap-item">
      <SymbolView {...symbolProps("checkmark.circle.fill")} size={18} tintColor={tone} />
      <Text className="flex-1 text-[17px] text-foreground">{text}</Text>
    </View>
  );
}
