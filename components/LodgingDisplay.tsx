
import React from 'react';
import type { LodgingOption } from '../types';
import { Bed, Hotel, Tent, Building, ExternalLink } from 'lucide-react';
import ErrorMessage from './ErrorMessage';

interface LodgingDisplayProps {
    lodgingOptions: LodgingOption[] | null;
    isLoading: boolean;
    error: string | null;
    onFetch: () => void;
}

const LodgingIcon: React.FC<{ category: string }> = ({ category }) => {
    const lowerCategory = category.toLowerCase();
    switch (lowerCategory) {
        case 'hoteis':
            return <Hotel className="w-6 h-6 text-indigo-600" />;
        case 'pousadas':
            return <Bed className="w-6 h-6 text-teal-600" />;
        case 'campings':
            return <Tent className="w-6 h-6 text-green-700" />;
        case 'hosteis':
            return <Building className="w-6 h-6 text-orange-500" />;
        default:
            return <Hotel className="w-6 h-6 text-gray-500" />;
    }
};

const formatCurrency = (value: number | undefined | null) => {
    if (typeof value !== 'number' || isNaN(value)) {
        return 'N/A';
    }
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
};

const LodgingDisplay: React.FC<LodgingDisplayProps> = ({ lodgingOptions, isLoading, error, onFetch }) => {
    return (
        <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-azul-del-rey mb-4 flex items-center">
                <Bed className="w-5 h-5 mr-2 text-teal-500" />
                Opções de Descanso e Hospedagem
            </h3>
            
            {!lodgingOptions && !isLoading && !error && (
                 <div className="text-center p-4 border-2 border-dashed rounded-lg">
                    <p className="text-gray-600 mb-4">Cansado da estrada? Encontre o lugar perfeito para recarregar as energias e continuar sua aventura.</p>
                    <button 
                        onClick={onFetch}
                        className="py-2 px-4 rounded-lg text-white font-semibold transition duration-300 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/50 flex items-center justify-center mx-auto"
                    >
                        Buscar Hospedagens
                    </button>
                </div>
            )}

            {isLoading && (
                 <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-t-4 border-t-indigo-500 border-gray-200"></div>
                    <p className="text-gray-500 mt-2">Procurando os melhores locais para seu descanso...</p>
                </div>
            )}
            
            {error && <ErrorMessage message={error} />}

            {lodgingOptions && lodgingOptions.length > 0 && (
                <div className="space-y-4">
                    {lodgingOptions.map((option) => (
                        <div key={option.id_acomodacao} className="bg-white p-4 rounded-lg shadow border border-gray-100 flex flex-col sm:flex-row items-start sm:space-x-4">
                            <div className="flex-shrink-0 mb-3 sm:mb-0">
                                <LodgingIcon category={option.categoria} />
                            </div>
                            <div className="flex-grow">
                                <p className="font-bold text-gray-800">{option.nome}</p>
                                <p className="text-sm font-medium text-vermelho-vinho">{option.categoria} - <span className="text-gray-600 font-normal">via {option.fonte}</span></p>
                                <p className="text-sm text-gray-700 mt-1">{option.descricao_curta}</p>
                            </div>
                             <div className="w-full sm:w-auto mt-3 sm:mt-0 sm:text-right flex-shrink-0">
                                <p className="font-semibold text-lg text-gray-800">{formatCurrency(option.preco_estimado)}<span className="text-sm font-normal text-gray-500">/noite</span></p>
                                <a
                                    href={option.url_de_redirecionamento}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-1 inline-flex items-center justify-center text-sm font-medium text-azul-del-rey hover:underline"
                                >
                                    Ver Oferta
                                    <ExternalLink className="w-3 h-3 ml-1" />
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {lodgingOptions && lodgingOptions.length === 0 && (
                 <div className="text-center p-4 border border-gray-200 bg-gray-50 rounded-lg">
                    <p className="text-gray-600">Nenhuma opção de hospedagem foi encontrada para esta rota.</p>
                </div>
            )}
        </div>
    );
};

export default LodgingDisplay;
