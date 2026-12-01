import "./ThemeToggle.css";

function ThemeToggle({ isDark, onToggle }) {
  return (
    <div className="theme-toggle-container">
      <button
        className={`theme-switch ${isDark ? "night" : "day"}`}
        onClick={onToggle}
        aria-label="Toggle theme"
        aria-pressed={isDark}
        type="button"
      >
        <span className="theme-sky">
          <span className="theme-stars">
            ✦　·　✧　.　✦
          </span>
          <span className="theme-cloud cloud-one"></span>
          <span className="theme-cloud cloud-two"></span>
        </span>

        <span className="theme-orb">
          <span className="theme-crater crater-one"></span>
          <span className="theme-crater crater-two"></span>
          <span className="theme-crater crater-three"></span>
        </span>

        <span className="theme-label">
          {isDark ? "NIGHT" : "DAY"}
        </span>
      </button>
    </div>
  );
}

export default ThemeToggle;