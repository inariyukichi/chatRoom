import { useEffect, useState } from "react";
import ChatPage from "./ChatPage";
import "./HomePage.css";

function HomePage({user}) {
  const [rooms, setRooms] = useState([]);
  const [roomName, setRoomName] = useState("");
  const [selectedRoom, setSelectedRoom] = useState(null);
  

  const loadRooms = async () => {
    const response = await fetch(`http://localhost:8080/api/rooms?userId=${user.id}`);
    const data = await response.json();
    setRooms(data);
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const createRoom = async () => {
    const name = roomName.trim();
    if (name === "") return;

    await fetch("http://localhost:8080/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomName: name , userId: String(user.id)}),
    });
    setRoomName("");
    loadRooms();
  };

  //leaveRoom　退会ボタンが押された時の関数
  const leaveRoom = async (id) => {
    //自分のメンバー記録だけ消す（ルーム自体は残る）
    await fetch(`http://localhost:8080/api/rooms/${id}/members/${user.id}`, {
      method: "DELETE",
    });
    loadRooms();
  };

  if (selectedRoom !== null) {
    return (
      <ChatPage
        user={{ id: "current-user", name: "あなた" }}
        room={selectedRoom}
        onBack={() => setSelectedRoom(null)}
      />
    );
  }

  return (
    <div className="home">
      <h1>ルーム一覧</h1>

      <div className="create-form">
        <input
          type="text"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          placeholder="ルーム名"
          onKeyDown={(e) => {
            if (e.key === "Enter") createRoom();
          }}
        />
        <button type="button" onClick={createRoom} disabled={roomName.trim() === ""}>作成</button>
      </div>

      {rooms.length === 0 ? (
        <p>まだルームがありません</p>
      ) : (
        <ul className="room-list">
          {rooms.map((room) => (
            <li key={room.id}>
              <button type="button" className="room-entry" onClick={() => setSelectedRoom(room)}>
                {room.roomName ?? room.name}
              </button>
              <button type="button" onClick={() => leaveRoom(room.id)}>退会</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default HomePage;