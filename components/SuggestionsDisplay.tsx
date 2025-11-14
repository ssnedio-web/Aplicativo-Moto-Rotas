
import React from 'react';
import type { Suggestion } from '../types';
import { Lightbulb, Utensils, Mountain, Map, Coffee, Hotel } from 'lucide-react';
import ErrorMessage from './ErrorMessage';

interface SuggestionsDisplayProps {
    suggestions: Suggestion[] | null;
    isLoading: boolean;
    error: string | null;
    onFetch: () => void;
}

const SuggestionIcon: React.FC<{ type: string }> = ({ type }) => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('turístico') || lowerType.includes('natural')) {
        return <Mountain className="w-6 h-6 text-green-600" />;
    }
    if (lowerType.includes('restaurante')) {
        return <Utensils className="w-6 h-6 text-orange-600" />;
    }
    if (lowerType.includes('café')) {
        return <Coffee className="w-6 h-6 text-yellow-800" />;
    }
     if (lowerType.includes('hotel') || lowerType.includes('pousada')) {
        return <Hotel className="w-6 h-6 text-blue-600" />;
    }
    return <Map className="w-6 h-6 text-gray-500" />;
};

const SuggestionsDisplay: React.FC<SuggestionsDisplayProps> = ({ suggestions, isLoading, error, onFetch }) => {
    return (
        <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-azul-del-rey mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
                Sugestões de Paradas na Rota
            </h3>
            
            {!suggestions && !isLoading && !error && (
                 <div className="text-center p-4 border-2 border-dashed rounded-lg">
                    <p className="text-gray-600 mb-4">Inspire sua viagem! Busque por pontos de interesse, restaurantes e paisagens ao longo do seu caminho.</p>
                    <button 
                        onClick={onFetch}
                        className="py-2 px-4 rounded-lg text-white font-semibold transition duration-300 bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/50 flex items-center justify-center mx-auto"
                    >
                        Buscar Pontos de Interesse
                    </button>
                </div>
            )}

            {isLoading && (
                 <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-t-4 border-t-green-500 border-gray-200"></div>
                    <p className="text-gray-500 mt-2">Buscando as melhores paradas para sua aventura...</p>
                </div>
            )}
            
            {error && <ErrorMessage message={error} />}

            {suggestions && suggestions.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {suggestions.map((suggestion, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg shadow border border-gray-100 flex items-start space-x-4">
                            <div className="flex-shrink-0">
                                <SuggestionIcon type={suggestion.type} />
                            </div>
                            <div>
                                <p className="font-bold text-gray-800">{suggestion.name}</p>
                                <p className="text-sm font-medium text-vermelho-vinho">{suggestion.type} - <span className="text-gray-600 font-normal">{suggestion.location_hint}</span></p>
                                <p className="text-sm text-gray-700 mt-1">{suggestion.description_short}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {suggestions && suggestions.length === 0 && (
                 <div className="text-center p-4 border border-gray-200 bg-gray-50 rounded-lg">
                    <p className="text-gray-600">Nenhuma sugestão de parada foi encontrada para esta rota.</p>
                </div>
            )}
        </div>
    );
};

export default SuggestionsDisplay;
