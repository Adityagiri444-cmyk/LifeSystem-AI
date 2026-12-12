import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import StatusHeader from "../components/StatusHeader.jsx";
import DomainCards from "../components/DomainCards.jsx";
import DomainRadar from "../components/DomainRadar.jsx";
import StateMessage from "../components/StateMessage.jsx";

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [status, setStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState("");

  const [guidance, setGuidance] = useState(null);
  const [guidanceLoading, setGuidanceLoading] = useState(true);
  const [guidanceError, setGuidanceError] = useState("");

  useEffect(() => {
    api
      .status()
      .then(setStatus)
      .catch((e) => setStatusError(e.message))
      .finally(() => setStatusLoading(false));

    api
      .guidance()
      .then(setGuidance)
      .catch((e) => setGuidanceError(e.message))
      .finally(() => setGuidanceLoading(false));
  }, []);

  const noAssessment =
    status && Object.values(status.domain_scores ?? {}).every((v) => !v);

  return (
    <main className="card">
      <header className="row">
        <h1>Hi, {user.username}</h1>
        <button className="link" onClick={logout}>Log out</button>
      </header>

      {/* STATUS */}
      <h2>Your status</h2>
      {statusLoading && <StateMessage kind="loading">Loading your status…</StateMessage>}

      {statusError && (
        <StateMessage kind="error">
          Couldn't load your status: {statusError}{" "}
          <Link to="/onboarding">Finish onboarding</Link>
        </StateMessage>
      )}

      {status && (
        <>
          <StatusHeader status={status} />
          {noAssessment ? (
            <StateMessage kind="empty">
              No domain scores yet. <Link to="/onboarding">Take the assessment</Link>{" "}
              to see your domains and balance.
            </StateMessage>
          ) : (
            <>
              <DomainCards domainScores={status.domain_scores} />
              <DomainRadar domainScores={status.domain_scores} />
            </>
          )}
        </>
      )}

      {/* TODAY */}
      <h2>Today</h2>
      {guidanceLoading && <StateMessage kind="loading">Preparing today's guidance…</StateMessage>}

      {guidanceError && (
        <StateMessage kind="error">Couldn't load today's guidance: {guidanceError}</StateMessage>
      )}

      {guidance && (
        <section>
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