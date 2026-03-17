import { useState, useRef, useEffect } from "react";

const CHAT_ENDPOINT = "/api/chat";

export default function SaiaChat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm Saia. Share a word, phrase, or situation and I'll help reframe it with kindness.",
    },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || streaming) return;

    const userMessage = { role: "user", content: text };
    const history = [...messages, userMessage];
    setMessages(history);
    setInput("");
    setStreaming(true);

    // Add empty assistant message to stream into
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    const apiMessages = history
      .filter((m) => m.role !== "assistant" || messages.indexOf(m) > 0)
      .map(({ role, content }) => ({ role, content }));

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop(); // keep incomplete line

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6);
          if (payload === "[DONE]") break;

          const { text, error } = JSON.parse(payload);
          if (error) throw new Error(error);

          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            updated[updated.length - 1] = {
              ...last,
              content: last.content + text,
            };
            return updated;
          });
        }
      }
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: "Something went wrong. Please try again.",
        };
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>✨ Saia</div>

      <div style={styles.messages}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              ...styles.bubble,
              ...(msg.role === "user" ? styles.userBubble : styles.assistantBubble),
            }}
          >
            {msg.content}
            {streaming && i === messages.length - 1 && msg.role === "assistant" && (
              <span style={styles.cursor}>▋</span>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} style={styles.form}>
        <input
          style={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a word or phrase..."
          disabled={streaming}
        />
        <button style={styles.button} type="submit" disabled={streaming || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    maxWidth: 480,
    height: 560,
    border: "1px solid #e0e0e0",
    borderRadius: 16,
    overflow: "hidden",
    fontFamily: "sans-serif",
    background: "#fff",
  },
  header: {
    background: "#468f94",
    color: "#fff",
    padding: "12px 16px",
    fontWeight: 600,
    fontSize: 16,
    fontFamily: "Figtree, system-ui, sans-serif",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  bubble: {
    maxWidth: "80%",
    padding: "10px 14px",
    borderRadius: 14,
    lineHeight: 1.5,
    fontSize: 14,
    whiteSpace: "pre-wrap",
  },
  userBubble: {
    alignSelf: "flex-end",
    background: "#468f94",
    color: "#fff",
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    alignSelf: "flex-start",
    background: "#f2f3fb",
    color: "#222",
    borderBottomLeftRadius: 4,
  },
  cursor: {
    display: "inline-block",
    animation: "blink 1s step-end infinite",
    marginLeft: 2,
  },
  form: {
    display: "flex",
    borderTop: "1px solid #e0e0e0",
    padding: 10,
    gap: 8,
  },
  input: {
    flex: 1,
    border: "1px solid #ddd",
    borderRadius: 8,
    padding: "8px 12px",
    fontSize: 14,
    outline: "none",
  },
  button: {
    background: "#468f94",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "8px 16px",
    fontSize: 14,
    cursor: "pointer",
  },
};
