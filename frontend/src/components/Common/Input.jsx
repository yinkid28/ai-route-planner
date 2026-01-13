// src/components/Common/Input.jsx
import React, { forwardRef } from 'react';

const Input = forwardRef(({ 
  label,
  error,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  disabled = false,
  className = '',
  placeholder,
  type = 'text',
  id,
  value,
  onChange,
  size = 'md',
  ...props 
}, ref) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  // Size classes
  const sizeClasses = {
    sm: 'h-9 px-4 text-sm',
    md: 'h-12 px-6 text-base',
    lg: 'h-14 px-8 text-lg'
  };

  // Icon padding adjustments
  const iconPaddingClasses = {
    left: 'pl-12',
    right: 'pr-12'
  };

  return (
    <div className={`flex flex-col gap-2 ${fullWidth ? 'w-full' : ''} ${className}`}>
      {/* Label */}
      {label && (
        <label 
          htmlFor={inputId} 
          className={`text-sm font-medium text-primary mb-1 ${disabled ? 'opacity-50' : ''}`}
        >
          {label}
        </label>
      )}
      
      {/* Input Wrapper */}
      <div className="relative flex items-center">
        {/* Left Icon */}
        {icon && iconPosition === 'left' && (
          <span className="absolute left-6 flex items-center justify-center text-text-secondary text-xl pointer-events-none transition-colors duration-base peer-focus:text-primary">
            {icon}
          </span>
        )}
        
        {/* Input Field */}
        <input
          ref={ref}
          id={inputId}
          type={type}
          className={`
            peer w-full ${sizeClasses[size]} 
            font-sans text-text-primary 
            bg-bg-primary border border-border rounded-lg 
            transition-all duration-base outline-none
            placeholder:text-text-tertiary
            hover:enabled:border-primary
            focus:border-primary focus:shadow-glow-sm
            disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-bg-tertiary
            ${icon && iconPosition === 'left' ? iconPaddingClasses.left : ''}
            ${icon && iconPosition === 'right' ? iconPaddingClasses.right : ''}
            ${error ? 'border-error focus:shadow-[0_0_0_3px_rgba(255,77,77,0.1)]' : ''}
          `}
          placeholder={placeholder}
          disabled={disabled}
          value={value}
          onChange={onChange}
          {...props}
        />
        
        {/* Right Icon */}
        {icon && iconPosition === 'right' && (
          <span className="absolute right-6 flex items-center justify-center text-text-secondary text-xl pointer-events-none transition-colors duration-base peer-focus:text-primary">
            {icon}
          </span>
        )}
      </div>
      
      {/* Error Message */}
      {error && (
        <span className="text-sm text-error flex items-center gap-2">
          <i className="fas fa-exclamation-triangle"></i>
          {error}
        </span>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;