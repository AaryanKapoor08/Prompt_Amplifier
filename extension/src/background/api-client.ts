// TODO: Implement API client
// Step 11 in the roadmap

export async function enhancePrompt(prompt: string) {
  const response = await fetch('http://localhost:3000/api/enhance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  return response.json();
}
