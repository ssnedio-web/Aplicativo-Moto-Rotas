
import React, { useEffect } from 'react';

interface ToastProps {
    message: string;
    show: boolean;
    onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, show, onClose }) => {
    useEffect(() => {
        if (show) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [show, onClose]);

    return (
        <div 
            className={`fixed bottom-5 right-5 p-4 rounded-lg bg-green-600 text-white shadow-xl transition-opacity duration-500 ${show ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            role="status"
            aria-live="polite"
        >
            {message}
        </div>
    );
};

export default Toast;
