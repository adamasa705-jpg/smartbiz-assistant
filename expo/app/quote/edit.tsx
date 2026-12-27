import { useLocalSearchParams } from "expo-router";

import { DocumentEditor } from "@/components/app/DocumentEditor";

export default function EditQuote() {
  const { id, customerId } = useLocalSearchParams<{ id?: string; customerId?: string }>();
  return <DocumentEditor kind="quote" id={id} customerId={customerId} />;
}
