
import React, { useState, useCallback } from 'react';
import { LogOut, Phone } from 'lucide-react';
import type { RoutePlan, Suggestion, LodgingOption } from './types';
import { calculateRoutePlan, fetchInterestPoints, fetchLodgingOptions } from './services/geminiService';
import Header from './components/Header';
import RouteForm from './components/RouteForm';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import ResultsDisplay from './components/ResultsDisplay';
import Toast from './components/Toast';
import Login from './components/Login';

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

    const [stops, setStops] = useState<string[]>(['São Paulo, SP', 'Curitiba, PR']);
    const [autonomy, setAutonomy] = useState<string>('25');
    const [capacity, setCapacity] = useState<string>('15');

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [routePlan, setRoutePlan] = useState<RoutePlan | null>(null);
    const [showToast, setShowToast] = useState<boolean>(false);

    const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
    const [isSuggestionsLoading, setIsSuggestionsLoading] = useState<boolean>(false);
    const [suggestionsError, setSuggestionsError] = useState<string | null>(null);

    const [lodgingOptions, setLodgingOptions] = useState<LodgingOption[] | null>(null);
    const [isLodgingLoading, setIsLodgingLoading] = useState<boolean>(false);
    const [lodgingError, setLodgingError] = useState<string | null>(null);

    const handleAddStop = () => {
        const newStops = [...stops];
        // Insert a new empty stop before the final destination
        newStops.splice(stops.length - 1, 0, '');
        setStops(newStops);
    };

    const handleRemoveStop = (index: number) => {
        // Prevent removing origin or destination if only two stops are left
        if (stops.length <= 2) return;
        setStops(stops.filter((_, i) => i !== index));
    };

    const handleUpdateStop = (index: number, value: string) => {
        const newStops = [...stops];
        newStops[index] = value;
        setStops(newStops);
    };

    const handleLogout = () => {
        setIsLoggedIn(false);
        // Reset state to provide a clean slate for the next login
        setRoutePlan(null);
        setError(null);
        setSuggestions(null);
        setSuggestionsError(null);
        setLodgingOptions(null);
        setLodgingError(null);
        setStops(['São Paulo, SP', 'Curitiba, PR']);
        setAutonomy('25');
        setCapacity('15');
    };

    const handleCalculateRoute = useCallback(async () => {
        const autonomyNum = parseFloat(autonomy);
        const capacityNum = parseFloat(capacity);

        if (stops.some(stop => stop.trim() === '') || isNaN(autonomyNum) || isNaN(capacityNum) || autonomyNum <= 0 || capacityNum <= 0) {
            setError("Por favor, preencha todos os campos com valores válidos, incluindo todas as paradas.");
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setRoutePlan(null);
        setSuggestions(null); // Reset suggestions on new calculation
        setSuggestionsError(null);
        setLodgingOptions(null);
        setLodgingError(null);
        setShowToast(true);

        try {
            const plan = await calculateRoutePlan(stops, autonomyNum, capacityNum);
            setRoutePlan(plan);
        } catch (err: unknown) {
            console.error("Erro ao processar o cálculo da rota:", err);
            const message = err instanceof Error ? err.message : "Um erro desconhecido ocorreu.";
            setError("Não foi possível gerar o plano de rota. Verifique os dados ou tente um trajeto mais simples. Detalhe: " + message);
        } finally {
            setIsLoading(false);
        }
    }, [stops, autonomy, capacity]);

    const handleFetchSuggestions = useCallback(async () => {
        if (!routePlan) return;

        setIsSuggestionsLoading(true);
        setSuggestionsError(null);
        setSuggestions(null);

        try {
            const cityStops = routePlan.refuelingStops.map(stop => stop.city);
            const routeCities = [...new Set([...stops, ...cityStops])];
            
            const result = await fetchInterestPoints(routeCities);
            setSuggestions(result.suggestions);

        } catch (err: unknown) {
             console.error("Erro ao buscar sugestões:", err);
            const message = err instanceof Error ? err.message : "Um erro desconhecido ocorreu.";
            setSuggestionsError("Não foi possível buscar as sugestões de paradas. Tente novamente. Detalhe: " + message);
        } finally {
            setIsSuggestionsLoading(false);
        }

    }, [routePlan, stops]);

    const handleFetchLodging = useCallback(async () => {
        if (!routePlan) return;

        setIsLodgingLoading(true);
        setLodgingError(null);
        setLodgingOptions(null);

        try {
            const cityStops = routePlan.refuelingStops.map(stop => stop.city);
            const routeCities = [...new Set([...stops, ...cityStops])];
            
            const result = await fetchLodgingOptions(routeCities);
            setLodgingOptions(result.opcoes_descanso);

        } catch (err: unknown) {
             console.error("Erro ao buscar opções de descanso:", err);
            const message = err instanceof Error ? err.message : "Um erro desconhecido ocorreu.";
            setLodgingError("Não foi possível buscar as opções de descanso. Tente novamente. Detalhe: " + message);
        } finally {
            setIsLodgingLoading(false);
        }
    }, [routePlan, stops]);


    if (!isLoggedIn) {
        return <Login onLoginSuccess={() => setIsLoggedIn(true)} />;
    }

    return (
        <div className="min-h-screen bg-gray-50 font-sans p-4 sm:p-8 flex items-center justify-center">
            <div className="relative w-full max-w-4xl mx-auto bg-white shadow-xl rounded-xl p-6 sm:p-10">
                <button
                    onClick={handleLogout}
                    title="Sair da conta"
                    aria-label="Sair da conta e voltar para a tela de login"
                    className="absolute top-6 left-6 flex items-center text-sm font-semibold text-gray-600 hover:text-vermelho-vinho transition-colors duration-200 z-10 p-2 rounded-md hover:bg-gray-100"
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair
                </button>
                
                <Header />
                
                <RouteForm 
                    stops={stops}
                    onAddStop={handleAddStop}
                    onRemoveStop={handleRemoveStop}
                    onUpdateStop={handleUpdateStop}
                    autonomy={autonomy}
                    setAutonomy={setAutonomy}
                    capacity={capacity}
                    setCapacity={setCapacity}
                    onCalculate={handleCalculateRoute}
                    isLoading={isLoading}
                />
                
                <div className="mt-8">
                    {isLoading && <LoadingSpinner />}
                    {error && <ErrorMessage message={error} />}
                    {routePlan && (
                        <ResultsDisplay 
                            plan={routePlan} 
                            stops={stops}
                            suggestions={suggestions}
                            isSuggestionsLoading={isSuggestionsLoading}
                            suggestionsError={suggestionsError}
                            onFetchSuggestions={handleFetchSuggestions}
                            lodgingOptions={lodgingOptions}
                            isLodgingLoading={isLodgingLoading}
                            lodgingError={lodgingError}
                            onFetchLodging={handleFetchLodging}
                        />
                    )}
                </div>
            </div>
            <Toast 
                message="Cálculo iniciado com sucesso!" 
                show={showToast} 
                onClose={() => setShowToast(false)} 
            />
            <div className="fixed bottom-4 left-4 flex items-center text-gray-600 text-sm">
                <Phone className="w-4 h-4 mr-2" />
                <span>(+55 66 9 9664-1393)</span>
                <span className="ml-2 font-semibold">SAC</span>
            </div>
        </div>
    );
}

export default App;
