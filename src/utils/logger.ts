const IS_DEV = __DEV__;

export function log(context: string, ...args: any[]) {
  if (IS_DEV) {
    console.log(`[${context}]`, ...args);
  }
}

export function logError(context: string, ...args: any[]) {
  if (IS_DEV) {
    console.error(`[${context}]`, ...args);
  }
}