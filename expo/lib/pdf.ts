import { requireOptionalNativeModule } from "expo";
import type * as PrintModule from "expo-print";
import type * as SharingModule from "expo-sharing";

// Loaded behind a check: a copy of the app built before these were added has no PDF maker yet.
const Print: typeof PrintModule | null = requireOptionalNativeModule("ExpoPrint") ? require("expo-print") : null;
const Sharing: typeof SharingModule | null = requireOptionalNativeModule("ExpoSharing") ? require("expo-sharing") : null;

/** Makes a PDF from the page and opens the share sheet, to save or send it. False when this copy of the app cannot. */
export async function sharePdf(html: string, title: string): Promise<boolean> {
  if (!Print) return false;
  const { uri } = await Print.printToFileAsync({ html });
  if (Sharing && (await Sharing.isAvailableAsync())) {
    await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: title });
  } else {
    await Print.printAsync({ uri });
  }
  return true;
}
