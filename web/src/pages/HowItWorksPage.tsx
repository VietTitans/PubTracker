import { Link } from "react-router-dom";
import ExampleDigest from "./home/ExampleDigest";
import SupportedDatabases from "./home/SupportedDatabases";
import "./home/HomeHero.css";

const STEPS = [
  {
    title: "Paste a search link",
    body: "Run your search on a supported database as usual, then copy the address from your browser and paste it into PubTracker.",
    example: "https://pubmed.ncbi.nlm.nih.gov/?term=low+back+pain+exercise",
  },
  {
    title: "We check it on a schedule",
    body: "PubTracker re-runs your search about once a week and compares the results with what it has already seen.",
  },
  {
    title: "Only new papers get through",
    body: "Records you have already been sent are never repeated, even if a database re-orders its results.",
  },
  {
    title: "One digest lands in your inbox",
    body: "New papers are grouped by topic, usually with a short AI summary of what's new.",
  },
];

const QUESTIONS = [
  {
    question: "How often will I get email?",
    answer: "About once a week at most, with all your searches combined into one digest.",
  },
  {
    question: "What if nothing is new?",
    answer: "We don't email you. The next digest arrives when there is something new.",
  },
  {
    question: "How do I stop?",
    answer: "Every digest has links at the bottom to unsubscribe from one search or to stop all digests.",
  },
];

export default function HowItWorksPage() {
  return (
    <section className="card page-card hiw">
      <header className="hiw-intro">
        <h2>Stop re-running the same search every week.</h2>
        <p className="hiw-lead">
          Save a search from your database once. PubTracker watches it and emails you only what is new.
        </p>
      </header>

      <ol className="hiw-timeline">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <span className="hiw-dot" aria-hidden="true">
              {i + 1}
            </span>
            <div className="hiw-body">
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              {step.example && <code className="hiw-url">{step.example}</code>}
            </div>
          </li>
        ))}
      </ol>

      <div className="hiw-example">
        <ExampleDigest />
      </div>

      <SupportedDatabases />

      <div className="hiw-questions">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>

      <Link className="btn btn-primary hiw-cta" to="/">
        Start tracking
      </Link>
    </section>
  );
}
