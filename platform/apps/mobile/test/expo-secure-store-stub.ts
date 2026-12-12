/**
 * Vitest-only native module stub. The browser preview must never call these
 * methods; native builds resolve the real expo-secure-store package.
 */
export async function getItemAsync(): Promise<string | null> {
  return null;
}

export async function setItemAsync(): Promise<void> {
  return undefined;
}

export async function deleteItemAsync(): Promise<void> {
  return undefined;
}
