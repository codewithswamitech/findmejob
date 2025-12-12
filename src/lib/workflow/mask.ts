export function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!domain) return "***";
  const visible = local?.slice(0, 1) ?? "";
  return `${visible}***@${domain}`;
}

export function maskPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const last4 = digits.slice(-4);
  return `***-***-${last4 || "****"}`;
}

export function maskText(text: string) {
  if (!text.trim()) return "";
  return "***";
}
