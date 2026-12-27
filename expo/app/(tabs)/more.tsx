import { router, type Href } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { useMemo } from "react";
import { ScrollView, View } from "react-native";

import { IconDisc, LanguageSwitch, ListRow, ScreenTitle, Separator, useTabInsets } from "@/components/app/ui";
import { Meter } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { Text } from "@/components/ui/Text";
import { useT, useTabAction } from "@/lib/language";
import { FREE_INVOICES_PER_MONTH } from "@/lib/config";
import { readable } from "@/lib/layout";
import { invoicesThisMonth } from "@/lib/ledger";
import { useData } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

export default function More() {
  const tr = useT();
  const data = useData();
  const c = useThemeColors();
  const pad = useTabInsets();
  const now = useMemo(() => new Date(), []);
  const used = invoicesThisMonth(data.invoices, now);
  const pending = data.quotes.filter((q) => q.status === "pending").length;

  const places: { title: string; subtitle: string; symbol: SFSymbol; href: Href; value?: string }[] = [
    { title: tr("Customers"), subtitle: tr("Names, contacts and what each one owes"), symbol: "person.2", href: "/customers", value: String(data.customers.length) },
    { title: tr("Quotations"), subtitle: pending ? tr("{n} waiting for an answer", { n: pending }) : tr("Offers you send before the work starts"), symbol: "doc.on.doc", href: "/quotes", value: String(data.quotes.length) },
    { title: tr("Payments"), subtitle: tr("Money received and balances still open"), symbol: "banknote", href: "/payments", value: String(data.payments.length) },
    { title: tr("All transactions"), subtitle: tr("Every payment and expense, searchable"), symbol: "list.bullet", href: "/transactions" },
    { title: tr("Business details"), subtitle: tr(data.business.name), symbol: "storefront", href: "/business" },
    { title: tr("Account"), subtitle: tr("Sign out or delete your account"), symbol: "person.circle", href: "/account" },
  ];

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" className="flex-1" contentContainerStyle={[readable, pad]}>
        <ScreenTitle>{tr("More")}</ScreenTitle>
        <View className="mt-inset">
          {places.map((p, i) => (
            <View key={p.title}>
              {i ? <Separator /> : null}
              <ListRow
                leading={<IconDisc symbol={p.symbol} tone={c.primary} />}
                title={p.title}
                subtitle={p.subtitle}
                note={p.value}
                chevron
                onPress={() => router.push(p.href)}
              />
            </View>
          ))}
        </View>

        <View className="mx-margin mt-group min-h-[44px] flex-row items-center justify-between gap-item">
          <Text className="flex-1 text-[17px] text-foreground">{tr("Language")}</Text>
          <LanguageSwitch />
        </View>

        <View className="mx-margin mt-group gap-item rounded-card bg-card p-inset">
          <Text className="text-[13px] font-medium text-muted-foreground">{tr("Your plan")}</Text>
          <Meter
            label={tr("Free plan")}
            value={Math.min(used, FREE_INVOICES_PER_MONTH)}
            max={FREE_INVOICES_PER_MONTH}
            valueText={tr("{used} of {max} invoices this month", { used, max: FREE_INVOICES_PER_MONTH })}
          />
          <ListRowLink onPress={() => router.push("/plan")} />
        </View>
      </ScrollView>
      <TabActionFab action={useTabAction()} />
    </View>
  );
}

function ListRowLink({ onPress }: { onPress: () => void }) {
  const tr = useT();
  return (
    <View className="-mx-inset">
      <ListRow title={tr("See what each plan includes")} chevron onPress={onPress} />
    </View>
  );
}
