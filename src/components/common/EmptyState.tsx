interface EmptyStateProps {
  title: string;
  description: string;
}

export const EmptyState = ({ title, description }: EmptyStateProps): JSX.Element => (
  <div className="state-wrap state-empty">
    <h2>{title}</h2>
    <p>{description}</p>
  </div>
);

