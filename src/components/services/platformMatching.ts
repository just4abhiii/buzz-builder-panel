import { platformConfigs } from "./platformConfig";

export const matchServiceToPlatform = (serviceCategory: string): string => {
  const categoryLower = serviceCategory.toLowerCase();

  for (const platform of platformConfigs) {
    if (platform.id === "all") continue;

    for (const keyword of platform.keywords) {
      if (categoryLower.includes(keyword)) return platform.id;
    }
  }

  return "other";
};
