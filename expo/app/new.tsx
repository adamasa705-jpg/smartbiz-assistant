import { router, type Href } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { View } from "react-native";

import { IconDisc, ListRow, Page, Separator } from "@/components/app/ui";
import { HeaderActions } from "@/components/native";
import { useT } from "@/lib/language";
import { useThemeColors } from "@/lib/theme";

const CHOICES: { title: string; subtitle: string; symbol: SFSymbol; href: Href }[] = [
  { title: "Invoice", subtitle: "Bill a customer for work or goods", symbol: "doc.text", href: "/invoice/edit" },
  { title: "Expense", subtitle: "Record something your business paid for", symbol: "creditcard", href: "/expense/edit" },
  { title: "Payment", subtitle: "A customer paid all or part of an invoice", symbol: "banknote", href: "/payment/new" },
  { title: "Quotation", subtitle: "Send a price before the work starts", symbol: "doc.on.doc", href: "/quote/edit" },
  { title: "Customer", subtitle: "Save a name, email, phone and address", symbol: "person.badge.plus", href: "/customer/edit" },
];

export default function New() {
  const tr = useT();
  const c = useThemeColors();
  return (
    <Page gap={0}>
      <HeaderActions actions={[{ icon: "xmark", label: tr("Close"), onPress: () => router.back() }]} />
      <View className="-mx-margin">
        {CHOICES.map((choice, i) => (
          <View key={choice.title}>
            {i ? <Separator /> : null}
            <ListRow
              leading={<IconDisc symbol={choice.symbol} tone={c.primary} />}
              title={tr(choice.title)}
              subtitle={tr(choice.subtitle)}
              chevron
              onPress={() => router.replace(choice.href)}
            />
          </View>
        ))}
      </View>
    </Page>
  );
}
