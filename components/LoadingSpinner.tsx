
import React from 'react';

const LoadingSpinner: React.FC = () => {
    return (
        <div className="mt-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-t-4 border-t-vermelho-vinho border-gray-200"></div>
            <p className="text-gray-500 mt-2">Aguarde, calculando rota, pedágios e plano de abastecimento...</p>
        </div>
    );
};

export default LoadingSpinner;
