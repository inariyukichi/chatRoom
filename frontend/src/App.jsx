import { useState } from "react";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";

// ブラウザのlocalStorageに、ログインユーザーを保存するときの名前。
// パスワードは保存せず、ID・名前・メールアドレスだけを保存する。
const STORAGE_KEY = "campus-chat-current-user";

// ページを開いたときやリロードしたときに、
// 保存されているログインユーザーを読み込む。
function loadCurrentUser() {
  try {
    const savedUser = localStorage.getItem(STORAGE_KEY);

    // 保存データがなければ、ログインしていない状態として扱う。
    if (savedUser === null) {
      return null;
    }

    // localStorageには文字列で保存されているため、
    // JSON.parseでJavaScriptのオブジェクトに戻す。
    const user = JSON.parse(savedUser);

    // 必要な情報がそろっていないデータは使わず、削除する。
    if (
      user === null ||
      user.id === undefined ||
      typeof user.name !== "string" ||
      typeof user.email !== "string"
    ) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return user;
  } catch {
    // 保存データが壊れていて読み込めない場合も削除し、
    // ログイン画面から始められるようにする。
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

function App() {
  // 現在ログインしているユーザー。
  // 最初はlocalStorageに保存されたユーザーを読み込む。
  const [currentUser, setCurrentUser] = useState(loadCurrentUser);

  // ログイン成功時に呼ばれる。
  // ユーザーを保存してから、画面側の状態も更新する。
  const handleLogin = (user) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    setCurrentUser(user);
  };

  // ログアウト時に呼ばれる。
  // 保存データを消し、ログインしていない状態に戻す。
  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCurrentUser(null);
  };

  // ログインしていない場合は、ログイン画面を表示する。
  if (currentUser === null) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // ログインしている場合は、ルーム一覧画面を表示する。
  // ユーザー情報とログアウト処理をHomePageへ渡す。
  return <HomePage user={currentUser} onLogout={handleLogout} />;
}

export default App;