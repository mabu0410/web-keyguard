import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

const variantClassName: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  danger: "btn-danger"
};

export const Button = ({
  variant = "primary",
  fullWidth = false,
  className = "",
  children,
  ...rest
}: PropsWithChildren<ButtonProps>): JSX.Element => (
  <button
    className={`btn ${variantClassName[variant]} ${fullWidth ? "btn-full" : ""} ${className}`.trim()}
    {...rest}
  >
    {children}
  </button>
);

