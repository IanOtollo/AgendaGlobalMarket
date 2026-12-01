// Rules for any password a person chooses (the admin setting a pro's login, a pro changing their own). The demo seed writes its
// hashes directly and is not subject to this, on purpose.
export const MIN_PASSWORD = 10;
const COMMON = new Set([
  "password", "password1", "password123", "passw0rd", "qwerty123", "qwertyuiop", "1234567890", "12345678910", "0123456789", "letmein123",
  "welcome123", "admin12345", "administrator", "iloveyou123", "abc1234567", "changeme123", "kenya12345", "nairobi123", "agenda12345", "oneagenda",
]);

/** Returns a message if the password is not acceptable, otherwise null. */
export function passwordProblem(password: string, loginId = ""): string | null {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (password.length > 100) return "Use 100 characters or fewer.";
  const lower = password.toLowerCase();
  if (COMMON.has(lower)) return "That password is too common. Choose something harder to guess.";
  if (new Set(password).size < 4) return "That password is too repetitive. Mix in more different characters.";
  if (/^(?:0123456789|1234567890|abcdefghij)/.test(lower)) return "Avoid simple sequences like 1234567890.";
  const local = loginId.includes("@") ? loginId.split("@")[0].toLowerCase() : loginId.replace(/\D/g, "");
  if (local.length >= 4 && lower.includes(local)) return "The password must not contain your sign-in name.";
  return null;
}
