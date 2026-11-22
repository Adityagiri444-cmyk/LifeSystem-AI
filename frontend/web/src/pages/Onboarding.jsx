import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

const AGE_RANGES = ["13-17", "18-24", "25-34", "35-44", "45+"];
const AVAILABILITY = ["15 minutes/day", "30 minutes/day", "1 hour/day", "2+ hours/day"];

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0 = about you, 1 = questions
  const [ageRange, setAgeRange] = useState("");
  const [availability, setAvailability] = useState("");
  const [bank, setBank] = useState(null);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.questions().then(setBank).catch((e) => setError(e.message));
  }, []);

  async function saveAbout(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.saveProfile({ age_range: ageRange, availability });
      setStep(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitAssessment(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.submitAssessment(answers);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const setAnswer = (id, value) => setAnswers((a) => ({ ...a, [id]: value }));

  if (step === 0) {
    return (
      <main className="card narrow">
        <h1>About you</h1>
        <p className="muted">Step 1 of 2. This only shapes how much we suggest each day.</p>
        <form onSubmit={saveAbout}>
          <label>Age range
            <select value={ageRange} onChange={(e) => setAgeRange(e.target.value)} required>
              <option value="">Choose...</option>
              {AGE_RANGES.map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
          <label>Time you can give each day
            <select value={availability} onChange={(e) => setAvailability(e.target.value)} required>
              <option value="">Choose...</option>
              {AVAILABILITY.map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button disabled={busy}>{busy ? "Saving..." : "Next"}</button>
        </form>
      </main>
    );
  }

  return (
    <main className="card">
      <h1>Quick assessment</h1>
      <p className="muted">Step 2 of 2. Answer what you can; skipped questions are fine.</p>
      {!bank && !error && <p className="muted">Loading questions...</p>}
      {bank && (
        <form onSubmit={submitAssessment}>
          {Object.entries(bank).map(([domain, questions]) => (
            <fieldset key={domain}>
              <legend>{domain}</legend>
              {questions.map((q) => (
                <div className="question" key={q.id}>
                  <p>{q.text}</p>
                  {q.type === "scale" && (
                    <div className="scale">
                      {Array.from({ length: q.max - q.min + 1 }, (_, i) => q.min + i).map((n) => (
                        <label key={n} className="pill">
                          <input type="radio" name={q.id} checked={answers[q.id] === n}
                                 onChange={() => setAnswer(q.id, n)} />
                          {n}
                        </label>
                      ))}
                    </div>
                  )}
                  {q.type === "multiple_choice" && (
                    <div className="options">
                      {q.options.map((o) => (
                        <label key={o.label} className="pill">
                          <input type="radio" name={q.id} checked={answers[q.id] === o.label}
                                 onChange={() => setAnswer(q.id, o.label)} />
                          {o.label}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </fieldset>
          ))}
          {error && <p className="error" role="alert">{error}</p>}
          <button disabled={busy}>{busy ? "Submitting..." : "Finish"}</button>
        </form>
      )}
      {error && !bank && <p className="error" role="alert">{error}</p>}
    </main>
  );
}
