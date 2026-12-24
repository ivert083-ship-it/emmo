export async function consumeEventStream(response, onEvent) {
  if (!response.ok) {
    const raw = await response.text().catch(() => "");
    let payload = {};
    try { payload = raw ? JSON.parse(raw) : {}; } catch {}
    const message = payload?.error?.message || payload?.message || raw || `Provider returned HTTP ${response.status}`;
    const error = new Error(String(message).slice(0, 500));
    error.status = response.status;
    error.providerStatus = response.status;
    throw error;
  }
  if (!response.body) throw new Error("Provider returned an empty stream.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const dispatch = async block => {
    const lines = block.split(/\r?\n/);
    const eventName = lines.find(line => line.startsWith("event:"))?.slice(6).trim();
    const data = lines.filter(line => line.startsWith("data:"))
      .map(line => line.slice(5).trimStart()).join("\n");
    if (!data || data === "[DONE]") return;
    let event;
    try { event = JSON.parse(data); } catch { event = { response: data }; }
    if (eventName && !event.event_type) event.event_type = eventName;
    if (event?.error || event?.event_type === "error" || event?.type === "error") {
      const message = event?.error?.message || event?.message || "Provider stream reported an error.";
      const error = new Error(String(message).slice(0, 500));
      error.status = event?.error?.code || event?.status || 502;
      error.providerStatus = error.status;
      throw error;
    }
    await onEvent(event);
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
      let boundary;
      while ((boundary = buffer.search(/\r?\n\r?\n/)) >= 0) {
        const block = buffer.slice(0, boundary);
        const separator = buffer.slice(boundary).match(/^\r?\n\r?\n/)[0];
        buffer = buffer.slice(boundary + separator.length);
        await dispatch(block);
      }
      if (done) break;
    }
    if (buffer.trim()) await dispatch(buffer);
  } finally {
    reader.releaseLock();
  }
}
