import { useLocalSearchParams } from "expo-router";

import { DocumentEditor } from "@/components/app/DocumentEditor";

export default function EditInvoice() {
  const { id, customerId } = useLocalSearchParams<{ id?: string; customerId?: string }>();
  return <DocumentEditor kind="invoice" id={id} customerId={customerId} />;
}
