import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import Icon from "../components/Icon";
import { useTheme } from "../theme/ThemeContext";
import symbol from "../assets/pubtracker-symbol.svg";
import symbolDark from "../assets/pubtracker-symbol-dark.svg";

export default function AppShell({
  controls,
  error,
  children,
}: {
  controls: ReactNode;
  error: string | null;
  children: ReactNode;
}) {
  const { theme, toggleTheme } = useTheme();
  const themeLabel = theme === "dark" ? "Switch to day mode" : "Switch to night mode";

  return (
    <main className="app">
      <header className="header-row">
        <Link to="/" className="header-logo" tabIndex={-1} aria-hidden="true">
          <img src={theme === "dark" ? symbolDark : symbol} alt="" width={60} height={60} />
        </Link>
        <div className="header-title">
          <h1>
            <Link to="/">
              Pub<span className="brand-accent">Tracker</span>
            </Link>
          </h1>
          <nav className="nav-links">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/how-it-works">How it works</NavLink>
            <NavLink to="/feedback">Feedback</NavLink>
            {/* <NavLink to="/suggest">Suggest a database</NavLink> */}
          </nav>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-icon"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
          {controls}
        </div>
      </header>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      {children}

      <footer className="app-footer">
        <Link to="/privacy">Privacy policy</Link>
        <Link to="/terms">Terms</Link>
      </footer>
    </main>
  );
}
