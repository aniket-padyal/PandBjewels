// Makes text safe to put inside an email's HTML.
// Buyers type their own name, company and message: without this, someone could
// type <a href="..."> or <img ...> and change how the owner's email looks
// (e.g. add a fake "pay here" link). After escaping, it just shows as text.
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;") // first, so the & of the codes below isn't escaped again
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
