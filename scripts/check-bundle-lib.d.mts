export function firstLoadAssets(html: string): { js: string[]; css: string[] };
export function overBudget(
  measured: Record<string, number>,
  limits: Record<string, number>,
): string[];
