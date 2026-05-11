interface ErrorStateProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState = ({ title, message, onRetry }: ErrorStateProps): JSX.Element => (
  <div className="state-wrap state-error">
    <h2>{title}</h2>
    <p>{message}</p>
    {onRetry && (
      <button className="btn btn-secondary" type="button" onClick={onRetry}>
        Thử lại
      </button>
    )}
  </div>
);

