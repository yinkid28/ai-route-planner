// src/components/Common/Button.jsx
import React from 'react';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  onClick,
  type = 'button',
  className = '',
  ...props
}) => {
  // Base button classes
  const baseClasses = "inline-flex items-center justify-center gap-2 font-semibold border-none rounded-2xl cursor-pointer transition-all duration-base whitespace-nowrap select-none relative overflow-hidden";

  // Variant classes
  const variantClasses = {
    primary: "bg-gradient-to-br from-primary to-primary-dark text-text-on-primary shadow-button hover:from-primary-light hover:to-primary hover:shadow-button-hover hover:-translate-y-0.5",
    secondary: "bg-surface text-text-primary border border-border hover:bg-surface-hover hover:border-primary",
    outline: "bg-transparent text-primary border-2 border-primary hover:bg-primary hover:bg-opacity-10",
    ghost: "bg-transparent text-text-primary hover:bg-surface",
    danger: "bg-error text-white hover:bg-[#ff3333]"
  };

  // Size classes
  const sizeClasses = {
    sm: "px-4 py-2 text-sm h-9",
    md: "px-8 py-4 text-base h-12",
    lg: "px-12 py-6 text-lg h-14"
  };

  // Combine all classes
  const buttonClasses = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
    (disabled || loading) && "opacity-50 cursor-not-allowed pointer-events-none",
    !disabled && !loading && "active:translate-y-px",
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {/* Ripple effect overlay */}
      <span className="absolute top-1/2 left-1/2 w-0 h-0 rounded-full bg-white bg-opacity-30 -translate-x-1/2 -translate-y-1/2 transition-all duration-[0.6s] active:w-[300px] active:h-[300px] active:duration-0 pointer-events-none"></span>

      {loading ? (
        <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <span className="inline-flex items-center text-[1.25em]">{icon}</span>
          )}
          <span className="inline-flex items-center relative z-10">{children}</span>
          {icon && iconPosition === 'right' && (
            <span className="inline-flex items-center text-[1.25em]">{icon}</span>
          )}
        </>
      )}
    </button>
  );
};

export default Button;