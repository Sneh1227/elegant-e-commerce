export function validateName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return "Name must contain at least 2 characters.";
  }
  if (!/^[\p{L}\p{M}][\p{L}\p{M}\s'-]*$/u.test(trimmed)) {
    return "Name can contain only letters, spaces, hyphens and apostrophes.";
  }
  return "";
}

export function validateUsername(username: string): string {
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.trim())) {
    return "Username must be 3–20 characters and contain only letters, numbers or underscores.";
  }
  return "";
}

export function getPasswordChecks(password: string) {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export function isStrongPassword(password: string): boolean {
  return Object.values(getPasswordChecks(password)).every(Boolean);
}
