import { useEffect, useRef, useState } from "react";
import { getMessages, postMessage } from "../api";
import "./ChatPage.css";

// 「12/10 09:05」の形にそろえる
function formatTime(iso) {
  return new Date(iso).toLocaleString("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ChatPage({ user, room, onBack }) {
  // 履歴を入れる箱(古い順)
  const [messages, setMessages] = useState([]);
  // 入力欄の文字を入れる箱
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  // 履歴の一番下の目印(新しい投稿が来たらここまでスクロールする)
  const bottomRef = useRef(null);

  // ルームを開いたとき、履歴を取りに行く
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await getMessages(room.id, user.id);
        if (!cancelled) setMessages(data);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [room.id, user.id]);

  // メッセージが増えたら、一番下までスクロールする
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (text.trim() === "" || sending) return;
    setSending(true);
    try {
      const created = await postMessage(room.id, user.id, text);
      // 履歴の最後に足すと、画面が自動で書き直される
      setMessages((prev) => [...prev, created]);
      setText("");
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="chat-page">
      <header className="chat-header">
        <button type="button" className="chat-back" onClick={onBack}>
          ルーム一覧へ戻る
        </button>
        <h1 className="chat-title">{room.name}</h1>
      </header>

      <section className="chat-log" aria-label="メッセージの履歴">
        {loading ? (
          <p className="chat-empty">読み込み中です…</p>
        ) : messages.length === 0 && error === "" ? (
          <p className="chat-empty">まだメッセージがありません。最初の投稿をしてみましょう。</p>
        ) : (
          <ul className="chat-messages">
            {messages.map((message) => {
              const mine = message.userId === user.id;
              return (
                <li
                  key={message.id}
                  className={mine ? "chat-message chat-message-mine" : "chat-message"}
                >
                  <p className="chat-meta">
                    <span className="chat-author">{message.userName}</span>
                    <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
                  </p>
                  <p className="chat-body">{message.content}</p>
                </li>
              );
            })}
          </ul>
        )}
        <div ref={bottomRef} />
      </section>

      {error !== "" && (
        <p className="chat-error" role="alert">
          {error}
        </p>
      )}

      <form className="chat-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="chat-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="メッセージを入力"
          aria-label="メッセージ"
          disabled={loading || sending}
        />
        <button
          type="submit"
          className="chat-send"
          disabled={loading || sending || text.trim() === ""}
        >
          送信
        </button>
      </form>
    </main>
  );
}

export default ChatPage;
