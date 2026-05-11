interface LoadingStateProps {
  title?: string;
}

export const LoadingState = ({ title = "Đang tải dữ liệu..." }: LoadingStateProps): JSX.Element => (
  <div className="state-wrap">
    <div className="spinner" />
    <p>{title}</p>
  </div>
);

