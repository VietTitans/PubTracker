import { useState } from "react";
import { submitFeedback } from "../api/client";
import { errorMessage } from "../lib/errorMessage";

const TYPES = [
  { value: "idea", label: "Idea", hint: "Something to add", placeholder: "What would you like PubTracker to do?" },
  { value: "praise", label: "Praise", hint: "Something you like", placeholder: "What works well for you?" },
  { value: "bug", label: "Bug", hint: "Something broke", placeholder: "What did you do, and what happened?" },
];

export default function FeedbackPage({ isAuthenticated, onLogin }: { isAuthenticated: boolean; onLogin: () => void }) {
  const [type, setType] = useState("idea");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSending(true);
    setError(null);
    try {
      await submitFeedback({ type, message });
      setMessage("");
      setIsSent(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setIsSending(false);
    }
  }

  const typePicker = (
    <fieldset className="feedback-types">
      <legend className="field-label">Type</legend>
      {TYPES.map((t) => (
        <label key={t.value} className="feedback-type">
          <input
            type="radio"
            name="feedback-type"
            value={t.value}
            checked={type === t.value}
            onChange={() => setType(t.value)}
          />
          <strong>{t.label}</strong>
          <span>{t.hint}</span>
        </label>
      ))}
    </fieldset>
  );

  function renderBody() {
    if (!isAuthenticated) {
      return (
        <>
          {typePicker}
          <div className="card feedback-signin">
            <p>Sign in to send feedback.</p>
            <button type="button" className="btn btn-primary" onClick={onLogin}>
              Sign in
            </button>
          </div>
        </>
      );
    }

    if (isSent) {
      return (
        <div className="card feedback-thanks" role="status">
          <h3>Thanks, your feedback was sent.</h3>
          <button type="button" className="btn btn-ghost" onClick={() => setIsSent(false)}>
            Send another
          </button>
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit}>
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        {typePicker}

        <div className="form-field">
          <label className="field-label" htmlFor="feedback-message">
            Message
          </label>
          <textarea
            id="feedback-message"
            className="text-input"
            rows={6}
            maxLength={2000}
            placeholder={TYPES.find((t) => t.value === type)?.placeholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={isSending || !message.trim()}>
          Send
        </button>
      </form>
    );
  }

  return (
    <section className="feedback-page">
      <h2>Tell us what you think</h2>
      <p className="feedback-intro">Found a bug or missing something? Let us know.</p>
      {renderBody()}
    </section>
  );
}
