const MODEL = process.env.DEVFORGE_MODEL || 'claude-sonnet-4-20250514';
const MAX_RETRIES = 2;

async function callClaude({ systemPrompt, messages, maxTokens = 8192, label = 'Agent' }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY environment variable is not set');

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: maxTokens,
        system: systemPrompt,
        messages,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      if (attempt < MAX_RETRIES && res.status === 529) {
        await new Promise(r => setTimeout(r, 3000 * (attempt + 1)));
        continue;
      }
      throw new Error(`${label} API error ${res.status}: ${data.error?.message || JSON.stringify(data)}`);
    }

    const text = data.content?.find(b => b.type === 'text')?.text || '{}';
    const cleaned = text.replace(/^```json\s*/m, '').replace(/\s*```\s*$/m, '').trim();

    try {
      return {
        result: JSON.parse(cleaned),
        usage: data.usage,
      };
    } catch {
      throw new Error(`${label} returned non-JSON response:\n${text.slice(0, 500)}`);
    }
  }
}

module.exports = { callClaude, MODEL };
