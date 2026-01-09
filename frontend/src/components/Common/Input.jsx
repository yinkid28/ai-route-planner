// src/components/Common/Input.jsx
import React, { forwardRef } from 'react';
import './Input.css';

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
  ...props 
}, ref) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  const containerClasses = [
    'input-container',
    fullWidth && 'input-full',
    error && 'input-error',
    disabled && 'input-disabled',
    className
  ].filter(Boolean).join(' ');

  const inputClasses = [
    'input-field',
    icon && iconPosition === 'left' && 'input-with-icon-left',
    icon && iconPosition === 'right' && 'input-with-icon-right'
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses}>
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
        </label>
      )}
      
      <div className="input-wrapper">
        {icon && iconPosition === 'left' && (
          <span className="input-icon input-icon-left">{icon}</span>
        )}
        
        <input
          ref={ref}
          id={inputId}
          type={type}
          className={inputClasses}
          placeholder={placeholder}
          disabled={disabled}
          value={value}
          onChange={onChange}
          {...props}
        />
        
        {icon && iconPosition === 'right' && (
          <span className="input-icon input-icon-right">{icon}</span>
        )}
      </div>
      
      {error && (
        <span className="input-error-message">{error}</span>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;