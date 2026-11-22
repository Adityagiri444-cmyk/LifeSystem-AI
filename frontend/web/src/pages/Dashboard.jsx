import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [status, setStatus] = useState(null);
  const [guidance, setGuidance] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.status().then(setStatus).catch((e) => setError(e.message));
    api.guidance().then(setGuidance).catch((e) => setError(e.message));
  }, []);

  return (
    <main className="card">
      <header className="row">
        <h1>Hi, {user.username}</h1>
        <button className="link" onClick={logout}>Log out</button>
      </header>

      {error && (
        <p className="error" role="alert">
          {error} <Link to="/onboarding">Finish onboarding</Link>
        </p>
      )}

      {status && (
        <section>
          <h2>Your status</h2>
          <p>Level {status.level} · {status.rank} · {status.xp} XP</p>
          {status.domain_scores && (
            <ul>
              {Object.entries(status.domain_scores).map(([d, s]) => (
                <li key={d}>{d}: {s}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      {guidance && (
        <section>
          <h2>Today</h2>
          <p>{guidance.message}</p>
          {guidance.quest && <p><strong>Quest:</strong> {guidance.quest.title}</p>}
          {guidance.content && <p><strong>Try:</strong> {guidance.content.title}</p>}
          {guidance.support_prompt && <p className="notice">{guidance.support_prompt}</p>}
          <p className="muted small">{guidance.safety_note}</p>
        </section>
      )}
    </main>
  );
}
