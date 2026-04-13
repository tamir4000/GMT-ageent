import { useState, useCallback } from 'react';

const ANTHROPIC_KEY = import.meta.env.VITE_ANTHROPIC_KEY;
const MODEL = 'claude-sonnet-4-20250514';
const MAX_TOKENS = 2000;

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

function safeParseJSON(text) {
  try {
    // Try to extract JSON from code blocks
    const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match) return JSON.parse(match[1].trim());
    // Try direct parse
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      return JSON.parse(text.slice(start, end + 1));
    }
    return null;
  } catch {
    return null;
  }
}

async function callAnthropicAPI(system, userMessage, useWebSearch = false, retries = 3) {
  const body = {
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system,
    messages: [{ role: 'user', content: userMessage }],
  };

  if (useWebSearch) {
    body.tools = [{ type: 'web_search_20250305', name: 'web_search' }];
  }

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
          ...(useWebSearch ? { 'anthropic-beta': 'web-search-2025-03-05' } : {}),
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errText = await response.text();
        if (response.status === 529 || response.status === 503) {
          // Overloaded, retry with backoff
          if (attempt < retries - 1) {
            await sleep(Math.pow(2, attempt) * 1000);
            continue;
          }
        }
        throw new Error(`API Error ${response.status}: ${errText}`);
      }

      const data = await response.json();

      // Extract text from content blocks (may include tool_use blocks)
      let text = '';
      if (data.content) {
        for (const block of data.content) {
          if (block.type === 'text') text += block.text;
        }
      }

      return { text, raw: data };
    } catch (err) {
      if (attempt < retries - 1) {
        await sleep(Math.pow(2, attempt) * 1000);
        continue;
      }
      throw err;
    }
  }
}

export function useClaudeAPI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const callClaude = useCallback(async (system, userMessage, useWebSearch = false) => {
    setLoading(true);
    setError(null);
    try {
      const result = await callAnthropicAPI(system, userMessage, useWebSearch);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { callClaude, safeParseJSON, loading, error };
}

export { callAnthropicAPI, safeParseJSON };
