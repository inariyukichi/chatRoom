import { useState } from "react";
import { login } from "../api";
import "./LoginPage.css";

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      setError("");
      onLogin(user);
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-header">
          <h1 className="login-title">campus_chat</h1>
          <p className="login-description">学内コミュニケーションツール</p>
        </div>
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">メールアドレス</label>
            <input id="email" type="email" placeholder="example@school.ac.jp"
              value={email} onChange={(e) => setEmail(e.target.value)}
              autoComplete="username" required />
          </div>
          <div className="form-group">
            <label htmlFor="password">パスワード</label>
            <div className="password-wrapper">
              <input id="password" type={showPassword ? "text" : "password"}
                placeholder="パスワードを入力"
                value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password" required />
              <button type="button" className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? "隠す" : "表示"}
              </button>
            </div>
          </div>
          {error !== "" && <p className="login-error" role="alert">{error}</p>}
          <button type="submit" className="login-button" disabled={submitting}>
            {submitting ? "ログイン中…" : "ログイン"}
          </button>
        </form>
        <p className="login-note">学校アカウントでログインしてください。</p>
      </section>
    </main>
  );
}

export default LoginPage;