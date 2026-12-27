/** In a browser the page opens in the print dialog, where "Save as PDF" makes the file. */
export async function sharePdf(html: string, title: string): Promise<boolean> {
  const frame = document.createElement("iframe");
  frame.setAttribute("title", title);
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.srcdoc = html;
  await new Promise<void>((resolve) => {
    frame.onload = () => resolve();
    document.body.appendChild(frame);
  });
  frame.contentWindow?.focus();
  frame.contentWindow?.print();
  setTimeout(() => frame.remove(), 60_000);
  return true;
}
