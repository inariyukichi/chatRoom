import { useCallback, useEffect, useState } from "react";
import ChatPage from "./ChatPage";
import "./HomePage.css";

// Java側APIの場所。今は開発用にlocalhostへ固定している。
const API_BASE_URL = "http://localhost:8080";

function HomePage({ user, onLogout }) {
  // 自分が参加しているルームの一覧。
  const [rooms, setRooms] = useState([]);

  // ルーム作成フォームへ入力された名前。
  const [roomName, setRoomName] = useState("");

  // チャット画面を開いているルーム。nullならルーム一覧を表示する。
  const [selectedRoom, setSelectedRoom] = useState(null);

  // ルーム一覧を読み込んでいるかどうか。
  const [isLoading, setIsLoading] = useState(true);

  // 通信や操作に失敗したとき、画面へ表示する理由。
  const [errorMessage, setErrorMessage] = useState("");

  // ルーム作成中かどうか。二重に作成しないために使う。
  const [isCreating, setIsCreating] = useState(false);

  // 退会処理中のルームID。処理中はそのボタンを押せなくする。
  const [leavingRoomId, setLeavingRoomId] = useState(null);

  // Java側からルーム一覧を取得する。
  // ここでは画面の状態を変更せず、取得したデータだけを返す。
  const fetchRooms = useCallback(async () => {
    const response = await fetch(
      `${API_BASE_URL}/api/rooms?userId=${encodeURIComponent(user.id)}`
    );

    if (!response.ok) {
      throw new Error("ルーム一覧を取得できませんでした。");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("ルーム一覧の形式が正しくありません。");
    }

    return data;
  }, [user.id]);

  // ボタン操作などからルーム一覧を読み直し、画面へ反映する。
  const loadRooms = useCallback(async () => {
    setIsLoading(true);

    try {
      const data = await fetchRooms();
      setRooms(data);
      setErrorMessage("");
    } catch {
      setErrorMessage(
        "ルーム一覧を取得できませんでした。Java側が起動しているか確認してください。"
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchRooms]);

  // 画面を開いたときと、ログインユーザーが変わったときに一覧を取得する。
  useEffect(() => {
    let isCancelled = false;

    fetchRooms()
      .then((data) => {
        if (!isCancelled) {
          setRooms(data);
          setErrorMessage("");
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setErrorMessage(
            "ルーム一覧を取得できませんでした。Java側が起動しているか確認してください。"
          );
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    // 取得中に画面を離れた場合は、古い結果で画面を更新しない。
    return () => {
      isCancelled = true;
    };
  }, [fetchRooms]);

  // 入力された名前で新しいルームを作成する。
  const createRoom = async () => {
    const name = roomName.trim();

    // 空の名前や、作成中の二重送信は受け付けない。
    if (name === "" || isCreating) {
      return;
    }

    setIsCreating(true);
    setErrorMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomName: name,
          userId: String(user.id),
        }),
      });

      if (!response.ok) {
        throw new Error("ルームを作成できませんでした。");
      }

      setRoomName("");
      await loadRooms();
    } catch {
      setErrorMessage(
        "ルームを作成できませんでした。Java側が起動しているか確認してください。"
      );
    } finally {
      setIsCreating(false);
    }
  };

  // 退会ボタンが押されたとき、自分のメンバー記録だけを削除する。
  // 他のメンバーが残っていればルーム自体は残る。
  const leaveRoom = async (room) => {
    const roomDisplayName = room.roomName ?? room.name;

    if (!window.confirm(`「${roomDisplayName}」から退会しますか？`)) {
      return;
    }

    setLeavingRoomId(room.id);
    setErrorMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/rooms/${room.id}/members/${user.id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("ルームから退会できませんでした。");
      }

      await loadRooms();
    } catch {
      setErrorMessage(
        "ルームから退会できませんでした。Java側が起動しているか確認してください。"
      );
    } finally {
      setLeavingRoomId(null);
    }
  };

  // ルームが選ばれている間は、チャット画面を表示する。
  // 以前の仮ユーザーではなく、実際にログインしたユーザーを渡す。
  if (selectedRoom !== null) {
    return (
      <ChatPage
        user={user}
        room={selectedRoom}
        onBack={() => setSelectedRoom(null)}
      />
    );
  }

  return (
    <div className="home">
      <header className="home-header">
        <div>
          <h1>ルーム一覧</h1>
          <p className="current-user">
            {user.name}（{user.email}）としてログイン中
          </p>
        </div>

        <button type="button" onClick={onLogout}>
          ログアウト
        </button>
      </header>

      <div className="create-form">
        <input
          type="text"
          value={roomName}
          onChange={(event) => setRoomName(event.target.value)}
          placeholder="ルーム名"
          disabled={isCreating}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              createRoom();
            }
          }}
        />
        <button
          type="button"
          onClick={createRoom}
          disabled={roomName.trim() === "" || isCreating}
        >
          {isCreating ? "作成中..." : "作成"}
        </button>
      </div>

      {errorMessage !== "" && (
        <div className="error-message" role="alert">
          <p>{errorMessage}</p>
          <button type="button" onClick={loadRooms} disabled={isLoading}>
            もう一度読み込む
          </button>
        </div>
      )}

      {isLoading ? (
        <p>ルーム一覧を読み込んでいます...</p>
      ) : rooms.length === 0 ? (
        errorMessage === "" && <p>まだルームがありません</p>
      ) : (
        <ul className="room-list">
          {rooms.map((room) => (
            <li key={room.id}>
              <button
                type="button"
                className="room-entry"
                onClick={() => setSelectedRoom(room)}
              >
                {room.roomName ?? room.name}
              </button>

              <button
                type="button"
                onClick={() => leaveRoom(room)}
                disabled={leavingRoomId === room.id}
              >
                {leavingRoomId === room.id ? "退会中..." : "退会"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default HomePage;