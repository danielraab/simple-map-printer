const KEY = "ors_api_key";

export function getOrsKey(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEY);
}

export function setOrsKey(key: string): void {
  localStorage.setItem(KEY, key);
}

export function clearOrsKey(): void {
  localStorage.removeItem(KEY);
}
