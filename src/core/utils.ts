export const sleep = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

export const isValidAdm4 = (adm4: string): boolean =>
  /^\d{2}\.\d{2}\.\d{2}\.\d{4}$/.test(adm4);

export const isValidProvinceId = (id: string): boolean =>
  /^\d{2}$/.test(id);

export const isValidRegencyId = (id: string): boolean =>
  /^\d{4}$/.test(id);

export const isValidDistrictId = (id: string): boolean =>
  /^\d{6}$/.test(id);

export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}
