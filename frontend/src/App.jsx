import { useEffect, useState } from "react";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";

const API_BASE_URL = "http://localhost:8080";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isCheckingLogin, setIsCheckingLogin] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const checkLogin = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/me`, {
          credentials: "include",
        });

        if (!cancelled && response.ok) {
          const user = await response.json();
          setCurrentUser(user);
        }
      } catch {
        // Java側へ接続できない場合は、ログイン画面を表示する
      } finally {
        if (!cancelled) {
          setIsCheckingLogin(false);
        }
      }
    };

    checkLogin();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // 通信できなくても、画面上はログイン画面へ戻す
    } finally {
      setCurrentUser(null);
    }
  };

  if (isCheckingLogin) {
    return <p>ログイン状態を確認しています...</p>;
  }

  if (currentUser === null) {
    return <LoginPage onLogin={setCurrentUser} />;
  }

  return <HomePage user={currentUser} onLogout={handleLogout} />;
}

export default App;