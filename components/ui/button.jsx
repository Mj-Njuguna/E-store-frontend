import { forwardRef } from "react";
import PropTypes from "prop-types";

import { cn } from "@/lib/utils";

const VARIANTS = {
  // Box orange with black text (white on orange fails contrast).
  primary: "bg-box text-on-box border-ink hover:bg-ink hover:text-paper",
  secondary: "bg-paper text-ink border-ink hover:bg-ink hover:text-paper",
  ink: "bg-ink text-paper border-ink hover:bg-box hover:text-on-box",
  // M-Pesa green is reserved for the payment action only.
  mpesa: "bg-mpesa text-paper border-mpesa hover:bg-ink hover:border-ink",
};

const Button = forwardRef(({
  className,
  children,
  disabled,
  variant = "primary",
  type = "button",
  ...props
}, ref) => {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 border px-6 py-3.5 text-[0.9375rem] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant],
        className
      )}
      disabled={disabled}
      ref={ref}
      {...props}
    >
      {children}
    </button>
  );
});

Button.displayName = "Button";

Button.propTypes = {
  className: PropTypes.string,
  children: PropTypes.node,
  disabled: PropTypes.bool,
  variant: PropTypes.oneOf(["primary", "secondary", "ink", "mpesa"]),
  type: PropTypes.string,
};

export default Button;
