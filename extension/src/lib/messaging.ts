// TODO: Implement typed messaging helpers
// Step 6 in the roadmap

export function sendToBackground(message: any) {
  return chrome.runtime.sendMessage(message);
}
