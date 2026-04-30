// Helpers to derive a believable decision-maker per account so the demo
// stays authentic without needing a contacts table.

export interface DecisionMaker {
  name: string;
  firstName: string;
  title: string;
  email: string;
  initial: string;
}

const directory: Record<string, DecisionMaker> = {
  acc_loom:    { name: "Daniel Reyes",   firstName: "Daniel",  title: "VP Engineering",         email: "daniel.reyes@loom.com",     initial: "D" },
  acc_vercel:  { name: "Priya Banerjee", firstName: "Priya",   title: "Director, Platform",     email: "priya.banerjee@vercel.com", initial: "P" },
  acc_retool:  { name: "Jordan Wei",     firstName: "Jordan",  title: "Head of Internal Tools", email: "jordan@retool.com",         initial: "J" },
  acc_linear:  { name: "Mia Foster",     firstName: "Mia",     title: "Operations Lead",        email: "mia.foster@linear.app",     initial: "M" },
  acc_notion:  { name: "Hannah Park",    firstName: "Hannah",  title: "Workspace Admin",        email: "hannah.park@notion.so",     initial: "H" },
  acc_ramp:    { name: "Kenji Sato",     firstName: "Kenji",   title: "Finance Lead",           email: "kenji.sato@ramp.com",       initial: "K" },
  acc_mercury: { name: "Lara Mendes",    firstName: "Lara",    title: "Controller",             email: "lara.mendes@mercury.com",   initial: "L" },
  acc_figma:   { name: "Tomás Álvarez",  firstName: "Tomás",   title: "Design Manager",         email: "tomas@figma.com",           initial: "T" },
};

const fallback: DecisionMaker = {
  name: "Operations lead",
  firstName: "there",
  title: "Operations",
  email: "ops@example.com",
  initial: "O",
};

export function getDecisionMaker(accountId?: string | null): DecisionMaker {
  if (!accountId) return fallback;
  return directory[accountId] ?? fallback;
}

export function personalizeDraft(
  body: string | null | undefined,
  dm: DecisionMaker,
  companyName: string,
): string {
  if (!body) return "";
  return body
    .replace(/\{Name\}/g, dm.name)
    .replace(/\{firstName\}/g, dm.firstName)
    .replace(/\{first_name\}/g, dm.firstName)
    .replace(/\{Company\}/g, companyName)
    .replace(/\{company\}/g, companyName)
    .replace(/\{title\}/g, dm.title);
}

export function channelLabel(ch?: string | null): string {
  if (!ch) return "Email";
  const lower = ch.toLowerCase();
  if (lower === "linkedin" || lower === "zoominfo") return "ZoomInfo Verified";
  return ch.charAt(0).toUpperCase() + ch.slice(1);
}
