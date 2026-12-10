import { useEffect, useState } from "react";
import { getRooms } from "../api";
import "./RoomListPage.css";

function RoomListPage({ user, onSelectRoom, onLogout }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 画面が表示されたとき、自分が参加しているルームを取りに行く
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await getRooms(user.id);
        if (!cancelled) setRooms(data);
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
  }, [user.id]);

  return (
    <main className="room-list-page">
      <header className="room-list-header">
        <div>
          <h1 className="room-list-title">ルーム一覧</h1>
          <p className="room-list-user">{user.name}さん</p>
        </div>
        <button type="button" className="room-list-logout" onClick={onLogout}>
          ログアウト
        </button>
      </header>

      {error !== "" && (
        <p className="room-list-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="room-list-empty">読み込み中です…</p>
      ) : rooms.length === 0 ? (
        <p className="room-list-empty">参加しているルームがありません。</p>
      ) : (
        <ul className="room-list-items">
          {rooms.map((room) => (
            <li key={room.id}>
              <button
                type="button"
                className="room-list-item"
                onClick={() => onSelectRoom(room)}
              >
                {room.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default RoomListPage;
