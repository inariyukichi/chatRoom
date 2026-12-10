import { useState } from "react";
import LoginPage from "./pages/LoginPage";
import RoomListPage from "./pages/RoomListPage";
import ChatPage from "./pages/ChatPage";

function App() {
  // 今ログインしている人を入れる箱(null ならログインしていない)
  const [currentUser, setCurrentUser] = useState(null);
  // 今開いているルームを入れる箱(null ならルーム一覧を表示)
  const [currentRoom, setCurrentRoom] = useState(null);

  const handleLogout = () => {
    setCurrentRoom(null);
    setCurrentUser(null);
  };

  // 未ログイン → ログイン画面
  if (currentUser === null) {
    return <LoginPage onLogin={setCurrentUser} />;
  }

  // ルームを選んでいない → ルーム一覧
  if (currentRoom === null) {
    return (
      <RoomListPage
        user={currentUser}
        onSelectRoom={setCurrentRoom}
        onLogout={handleLogout}
      />
    );
  }

  // ルームを選んだ → チャット画面
  return (
    <ChatPage
      user={currentUser}
      room={currentRoom}
      onBack={() => setCurrentRoom(null)}
    />
  );
}

export default App;
