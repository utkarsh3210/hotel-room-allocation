import React from 'react';
import styles from './Modal.module.css';

interface ModalProps {
    isOpen: boolean;
    title?: string;
    message: string;
    onClose: () => void;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, title = "Notice", message, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <h3 className={styles.title}>{title}</h3>
                <p className={styles.message}>{message}</p>
                <div className={styles.footer}>
                    <button className={styles.button} onClick={onClose}>Okay</button>
                </div>
            </div>
        </div>
    );
};
