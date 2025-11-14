
import React from 'react';
import { MapPin, PlusCircle, XCircle } from 'lucide-react';

interface RouteFormProps {
    stops: string[];
    onAddStop: () => void;
    onRemoveStop: (index: number) => void;
    onUpdateStop: (index: number, value: string) => void;
    autonomy: string;
    setAutonomy: (value: string) => void;
    capacity: string;
    setCapacity: (value: string) => void;
    onCalculate: () => void;
    isLoading: boolean;
}

const RouteForm: React.FC<RouteFormProps> = ({
    stops,
    onAddStop,
    onRemoveStop,
    onUpdateStop,
    autonomy,
    setAutonomy,
    capacity,
    setCapacity,
    onCalculate,
    isLoading
}) => {
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onCalculate();
    }

    return (
        <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <div className="space-y-4">
                     <h3 className="text-md font-semibold text-gray-800">1. Defina sua Rota</h3>
                    {stops.map((stop, index) => {
                        let label = `Parada ${index}`;
                        if (index === 0) {
                            label = "Origem";
                        } else if (index === stops.length - 1) {
                            label = "Destino";
                        }

                        return (
                             <div key={index}>
                                <label htmlFor={`stop-${index}`} className="block text-sm font-medium text-gray-700">{index + 1}. {label}</label>
                                <div className="mt-1 flex items-center space-x-2">
                                    <input
                                        type="text"
                                        id={`stop-${index}`}
                                        value={stop}
                                        onChange={(e) => onUpdateStop(index, e.target.value)}
                                        placeholder="Ex: Cidade, Estado"
                                        className="block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:ring-vermelho-vinho focus:border-vermelho-vinho"
                                    />
                                    {stops.length > 2 && index > 0 && index < stops.length - 1 && (
                                        <button
                                            type="button"
                                            onClick={() => onRemoveStop(index)}
                                            title="Remover parada"
                                            aria-label={`Remover parada ${index}`}
                                            className="p-1 text-gray-400 hover:text-red-600 transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"
                                        >
                                            <XCircle className="w-6 h-6" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                     <button
                        type="button"
                        onClick={onAddStop}
                        className="w-full py-2 px-4 rounded-lg text-azul-del-rey font-semibold transition duration-300 bg-gray-100 hover:bg-gray-200 border border-dashed border-gray-400 flex items-center justify-center text-sm"
                    >
                        <PlusCircle className="w-4 h-4 mr-2" />
                        Adicionar Parada
                    </button>
                </div>

                <div className="space-y-4">
                     <h3 className="text-md font-semibold text-gray-800">2. Detalhes da Moto</h3>
                    <div>
                        <label htmlFor="autonomia" className="block text-sm font-medium text-gray-700">Autonomia (Km/L)</label>
                        <input 
                            type="number" 
                            id="autonomia" 
                            value={autonomy}
                            onChange={(e) => setAutonomy(e.target.value)}
                            min="1" 
                            placeholder="Ex: 25"
                            className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:ring-vermelho-vinho focus:border-vermelho-vinho"
                        />
                    </div>
                    <div>
                        <label htmlFor="capacidade" className="block text-sm font-medium text-gray-700">Capacidade Tanque (Litros)</label>
                        <input 
                            type="number" 
                            id="capacidade" 
                            value={capacity}
                            onChange={(e) => setCapacity(e.target.value)}
                            min="1" 
                            placeholder="Ex: 15"
                            className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:ring-vermelho-vinho focus:border-vermelho-vinho"
                        />
                    </div>
                </div>
            </div>
            <div className="mt-8">
                <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-lg text-white font-semibold transition duration-300 bg-azul-del-rey hover:bg-azul-del-rey-dark shadow-lg shadow-blue-500/50 flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    <MapPin className="w-5 h-5 mr-2" />
                    {isLoading ? 'Calculando...' : 'Calcular Rota e Abastecimento'}
                </button>
            </div>
        </form>
    );
};

export default RouteForm;
