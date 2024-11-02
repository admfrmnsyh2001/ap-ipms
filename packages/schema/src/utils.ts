export function unionNames(arr1: string[], arr2: string[]) {
  const result: string[] = [];

  for (const name of arr1) {
    if (!result.includes(name)) {
      result.push(name);
    }
  }

  for (const name of arr2) {
    if (!result.includes(name)) {
      result.push(name);
    }
  }

  return result;
}
