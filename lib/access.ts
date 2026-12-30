/** Lower-cases an address and drops any "+tag", so one person's extra accounts match one entry. */
function baseAddress(email: string) {
  const [name = "", domain = ""] = email.trim().toLowerCase().split("@");
  return `${name.split("+")[0]}@${domain}`;
}

/** Whether an account may spend money on AI requests. An empty list allows nobody. */
export function mayUseAi(email: string, allowed = process.env.ALLOWED_EMAILS ?? "") {
  if (!email.includes("@")) return false;
  return allowed
    .split(",")
    .filter((entry) => entry.includes("@"))
    .some((entry) => baseAddress(entry) === baseAddress(email));
}
