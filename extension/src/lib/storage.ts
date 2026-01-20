// TODO: Implement Chrome storage wrapper
// Step 17 in the roadmap

export async function getFromStorage(key: string) {
  const result = await chrome.storage.local.get(key);
  return result[key];
}

export async function setInStorage(key: string, value: any) {
  await chrome.storage.local.set({ [key]: value });
}
