
import { CheckCircle, Clock, TrendingUp } from "lucide-react";

function ProgressBar({
  progress = 0,
  title = "Course Progress",
  showLabel = true,
  showIcon = true,
  color = "blue",
}) {
  // Keep progress between 0 and 100
  const percentage = Math.min(
    100,
    Math.max(0, Number(progress) || 0)
  );

  const isCompleted = percentage === 100;

  return (
    <div className="edu-progress-container">

      {/* Header */}

      <div className="progress-header">

        <div className="progress-heading">
          {showIcon && (
            <div className="progress-icon">
              {isCompleted ? (
                <CheckCircle size={18} />
              ) : (
                <TrendingUp size={18} />
              )}
            </div>
          )}

          <div>
            <h4>{title}</h4>
            <p>
              {isCompleted
                ? "Congratulations! Course completed."
                : "Keep learning and achieve your goal."}
            </p>
          </div>
        </div>

        {showLabel && (
          <span className="progress-percentage">
            {percentage}%
          </span>
        )}

      </div>

      {/* Progress Track */}

      <div
        className="edu-progress-track"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={title}
      >
        <div
          className={`edu-progress-fill ${color} ${
            isCompleted ? "completed" : ""
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Footer */}

      <div className="progress-footer">

        <span>
          <Clock size={13} />
          {isCompleted ? "Completed" : "In Progress"}
        </span>

        <span>
          {percentage}% of 100% completed
        </span>

      </div>

    </div>
  );
}

export default ProgressBar;
