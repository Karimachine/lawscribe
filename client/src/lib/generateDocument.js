// Shared by the authenticated dashboard generator (AppShell) and the public
// homepage demo (DemoGenerator) so there is exactly one place that calls the
// Claude API integration. Authorization is optional here on purpose --
// /api/generate accepts anonymous calls (the public demo) as well as
// authenticated ones; passing accessToken when available gets the caller
// identified server-side and a higher rate-limit tier (see generate.js).
//
// `onDelta(text, fullContentSoFar)` is optional -- pass it to render the
// document as it streams in instead of waiting for the whole thing (a full
// document can take tens of seconds; see generate.js for why this is
// streamed). Every caller still gets the complete text back as the
// resolved value either way, whether or not they use the callback.
export async function generateDocument({ prompt, documentType, accessToken, onDelta }) {
  const headers = { 'Content-Type': 'application/json' };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch('/api/generate', {
    method: 'POST',
    headers,
    body: JSON.stringify({ prompt, documentType })
  });

  // A rejected request (401/403/429/500) never enters streaming mode --
  // generate.js only switches into it once every upfront check has passed
  // and it's actually about to call Claude -- so a non-ok response here is
  // always still one plain JSON body, exactly as it was before streaming.
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    // status/serverMessage let callers distinguish "session expired" (401)
    // and "rate limited" (429) from a generic failure, instead of
    // collapsing every failure into the same message.
    const error = new Error(data?.error || 'Failed to generate document');
    error.status = response.status;
    error.serverMessage = data?.message;
    throw error;
  }

  // A 200 here is always the newline-delimited-JSON stream generate.js
  // writes (see its comment on the try block) -- one `{"type":...}` object
  // per line: 'delta' (a text chunk), 'error' (a failure that happened
  // after the 200/headers were already committed, so it couldn't be
  // reported as a normal HTTP error status), or 'done' (clean finish).
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let content = '';

  const handleLine = (line) => {
    if (!line) return;
    const event = JSON.parse(line);
    if (event.type === 'delta') {
      content += event.text;
      onDelta?.(event.text, content);
    } else if (event.type === 'error') {
      throw new Error(event.error || 'Failed to generate document');
    }
    // 'done' carries no data of its own -- a clean finish is just the read
    // loop below ending without having thrown.
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop(); // last element is the incomplete tail, if any -- kept for the next read
    lines.forEach(handleLine);
  }

  buffer += decoder.decode(); // flush any trailing partial line
  handleLine(buffer.trim());

  return content;
}
