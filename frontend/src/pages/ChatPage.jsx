import { useEffect, useRef, useState } from "react";
import "./ChatPage.css";

// 投稿日時を「12/16 10:30」のような表示にする
function formatTime(iso) {
  return new Date(iso).toLocaleString("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ChatPage({ user, room, onBack }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef(null);
  const nextMessageId = useRef(0);
  const roomName = room.roomName ?? room.name;
  const storageKey = `chat-room:${room.id ?? roomName}`;

  useEffect(() => {
    const savedMessages = localStorage.getItem(storageKey);
    if (savedMessages === null) {
      setMessages([]);
      return;
    }

    try {
      const parsedMessages = JSON.parse(savedMessages);
      setMessages(parsedMessages);
      const highestId = parsedMessages.reduce(
        (highest, message) => Math.max(highest, Number(message.id) || 0),
        -1,
      );
      nextMessageId.current = highestId + 1;
    } catch {
      setMessages([]);
    }
  }, [storageKey]);

  // 投稿が増えたら、履歴の一番下が見える位置に移動する
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const content = text.trim();
    if (content === "") return;

    setMessages((previousMessages) => {
      const nextMessages = [...previousMessages, {
        id: nextMessageId.current++,
        userId: user.id,
        userName: user.name,
        content,
        createdAt: new Date().toISOString(),
      }];
      localStorage.setItem(storageKey, JSON.stringify(nextMessages));
      return nextMessages;
    });
    setText("");
  };

  return (
    <main className="chat-page">
      <header className="chat-header">
        <button type="button" className="chat-back" onClick={onBack}>
          ルーム一覧へ戻る
        </button>
        <h1 className="chat-title">{roomName}</h1>
      </header>

      <p className="chat-notice" role="status">
        このブラウザーにメッセージが保存されます。
      </p>

      <section className="chat-log" aria-label="メッセージの履歴">
        {messages.length === 0 ? (
          <p className="chat-empty">まだメッセージがありません。最初の投稿をしてみましょう。</p>
        ) : (
          <ul className="chat-messages">
            {messages.map((message) => {
              const isMine = message.userId === user.id;
              return (
                <li
                  key={message.id}
                  className={isMine ? "chat-message chat-message-mine" : "chat-message"}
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

      <form className="chat-form" onSubmit={handleSubmit}>
        <label className="chat-sr-only" htmlFor="chat-message-input">
          メッセージ
        </label>
        <input
          id="chat-message-input"
          type="text"
          className="chat-input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="メッセージを入力"
        />
        <button type="submit" className="chat-send" disabled={text.trim() === ""}>
          送信
        </button>
      </form>
    </main>
  );
}

export default ChatPage;