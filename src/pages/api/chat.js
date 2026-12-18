const MAX_LENGTH = 500;
const TIMEOUT_MS = 12000;

// Passes a visitor's question to the assistant service set in API_ENDPOINT.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question || question.length > MAX_LENGTH) {
    return res.status(400).json({ error: `Question must be 1 to ${MAX_LENGTH} characters` });
  }
  try {
    const response = await fetch(process.env.API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Assistant answered ${response.status}`);
    const { answer } = await response.json();
    return res.status(200).json({ answer });
  } catch (error) {
    console.error('Chat failed:', error.message);
    return res.status(502).json({ error: 'The assistant is unavailable' });
  }
}
