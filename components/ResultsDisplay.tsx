
import React from 'react';
import { CheckCircle, Fuel } from 'lucide-react';
import type { RoutePlan, Suggestion, LodgingOption } from '../types';
import MapDisplay from './MapDisplay';
import SuggestionsDisplay from './SuggestionsDisplay';
import LodgingDisplay from './LodgingDisplay';

interface ResultsDisplayProps {
    plan: RoutePlan;
    stops: string[];
    suggestions: Suggestion[] | null;
    isSuggestionsLoading: boolean;
    suggestionsError: string | null;
    onFetchSuggestions: () => void;
    lodgingOptions: LodgingOption[] | null;
    isLodgingLoading: boolean;
    lodgingError: string | null;
    onFetchLodging: () => void;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ 
    plan, 
    stops,
    suggestions,
    isSuggestionsLoading,
    suggestionsError,
    onFetchSuggestions,
    lodgingOptions,
    isLodgingLoading,
    lodgingError,
    onFetchLodging
}) => {
    
    const formatCurrency = (value: number | undefined | null) => {
        if (typeof value !== 'number' || isNaN(value)) {
            return 'Não estimado';
        }
        return `R$ ${value.toFixed(2).replace('.', ',')}`;
    };

    const totalRefuelCost = plan.refuelingStops.reduce(
        (acc, stop) => acc + (stop.estimated_cost_brl || 0),
        0
    );
    const totalTripCost = (plan.tollCost || 0) + totalRefuelCost;

    return (
        <div className="result-container mt-8 pt-8 border-t border-gray-200">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center">
                <CheckCircle className="w-6 h-6 mr-2 text-green-500" />
                Plano de Viagem Concluído
            </h2>
            
            <MapDisplay stops={stops} />
            
            <div className="bg-gray-50 p-5 rounded-lg mb-6 shadow-inner">
                <h3 className="text-lg font-semibold text-azul-del-rey mb-2">Resumo da Rota</h3>
                <p className="text-gray-700">{plan.routeSummary || 'Resumo não disponível.'}</p>
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200">
                    <p className="text-md font-medium text-gray-700">Custo Total de Pedágios:</p>
                    <p className="text-xl font-bold text-vermelho-vinho">{formatCurrency(plan.tollCost)}</p>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-azul-del-rey mb-4 flex items-center">
                    <Fuel className="w-5 h-5 mr-2 text-vermelho-vinho" />
                    Plano de Paradas e Abastecimento
                </h3>
                <div className="rounded-lg overflow-hidden shadow-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parada (Cidade)</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Km Rodados</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Litros Estimados</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Custo Estimado</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {plan.refuelingStops && plan.refuelingStops.length > 0 ? (
                                plan.refuelingStops.map((stop, index) => (
                                    <tr key={index} className={`hover:bg-gray-50 ${index === plan.refuelingStops.length - 1 ? 'border-b-2 border-vermelho-vinho' : ''}`}>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{stop.city || 'Desconhecida'}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{(stop.km_travelled || 0).toFixed(0)} km</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{(stop.liters_needed || 0).toFixed(1)} L</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-vermelho-vinho">
                                            {formatCurrency(stop.estimated_cost_brl)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-4 py-4 text-center text-sm text-gray-500">
                                        Nenhuma parada de reabastecimento necessária ou estimada.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <p className="text-sm text-gray-500 mt-2">* Custos baseados na estimativa do preço médio da gasolina (Pesquisa Google).</p>
            </div>

            <div className="mt-6 p-4 bg-azul-del-rey text-white rounded-lg shadow-xl text-center">
                <h3 className="text-lg font-semibold uppercase tracking-wider">Custo Total Estimado da Viagem</h3>
                <p className="text-4xl font-extrabold mt-2">{formatCurrency(totalTripCost)}</p>
                <p className="text-sm opacity-80 mt-1">(Pedágios + Combustível)</p>
            </div>

            <SuggestionsDisplay
                suggestions={suggestions}
                isLoading={isSuggestionsLoading}
                error={suggestionsError}
                onFetch={onFetchSuggestions}
            />

            <LodgingDisplay
                lodgingOptions={lodgingOptions}
                isLoading={isLodgingLoading}
                error={lodgingError}
                onFetch={onFetchLodging}
            />
        </div>
    );
};

export default ResultsDisplay;
