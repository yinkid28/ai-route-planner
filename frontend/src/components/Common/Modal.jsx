// src/components/Common/Modal.jsx
import React, { useEffect } from 'react';

const Modal = ({ children, onClose, maxWidth = 'max-w-md' }) => {
  useEffect(() => {
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm z-modal-backdrop animate-fadeIn"
        onClick={onClose} 
      />
      
      {/* Modal Wrapper */}
      <div className="fixed inset-0 flex items-center justify-center z-modal p-6 pointer-events-none">
        {/* Modal Box */}
        <div 
          className={`
            ${maxWidth} w-full max-h-[90vh] overflow-y-auto
            bg-surface rounded-3xl border border-border shadow-xl
            pointer-events-auto animate-slideInUp
          `}
        >
          {children}
        </div>
      </div>
    </>
  );
};

// Modal Content Component (optional helper)
export const ModalContent = ({ children, className = '' }) => (
  <div className={`p-12 ${className}`}>
    {children}
  </div>
);

// Modal Header Component (optional helper)
export const ModalHeader = ({ children, className = '' }) => (
  <h2 className={`text-primary mb-8 text-2xl font-bold ${className}`}>
    {children}
  </h2>
);

// Modal Form Component (optional helper)
export const ModalForm = ({ children, className = '' }) => (
  <div className={`flex flex-col gap-6 mb-8 ${className}`}>
    {children}
  </div>
);

// Modal Actions Component (optional helper)
export const ModalActions = ({ children, className = '' }) => (
  <div className={`flex gap-4 justify-end ${className}`}>
    {children}
  </div>
);

export default Modal;