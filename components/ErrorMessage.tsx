
import React from 'react';

interface ErrorMessageProps {
    message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
    return (
        <div className="mt-8 p-4 text-sm rounded-lg bg-red-100 text-red-700 border border-red-300" role="alert">
            <p className="font-bold">Erro de Cálculo:</p>
            <p>{message}</p>
        </div>
    );
};

export default ErrorMessage;
