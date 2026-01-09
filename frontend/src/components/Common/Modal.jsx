// src/components/Common/Modal.jsx
import React, { useEffect } from 'react';
import './Modal.css';

const Modal = ({ children, onClose }) => {
  useEffect(() => {
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <>
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal-wrapper">
        <div className="modal-box">
          {children}
        </div>
      </div>
    </>
  );
};

export default Modal;