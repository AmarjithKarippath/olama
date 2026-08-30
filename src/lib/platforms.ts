export const PLATFORMS = ["mac", "windows", "linux", "chrome"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABELS: Record<Platform, string> = {
  mac: "Mac",
  windows: "Windows",
  linux: "Linux",
  chrome: "Chrome extension",
};

export function isPlatform(value: string): value is Platform {
  return (PLATFORMS as readonly string[]).includes(value);
}
