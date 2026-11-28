export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

/** 24-hour time: "08:00", "23:59" */
export function isValidTime(time: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function isValidDisplayName(name: string): boolean {
  const t = name.trim();
  return t.length >= 1 && t.length <= 30;
}

export function isValidFamilyName(name: string): boolean {
  const t = name.trim();
  return t.length >= 1 && t.length <= 50;
}

export function isValidInviteCode(code: string): boolean {
  return /^[A-Z0-9]{4,8}$/i.test(code.trim());
}

export function isValidMedicineName(name: string): boolean {
  const t = name.trim();
  return t.length >= 1 && t.length <= 100;
}
