
import { GoogleGenAI, Type } from '@google/genai';
import type { RoutePlan, SuggestionsResponse, LodgingResponse } from '../types';

if (!process.env.API_KEY) {
    throw new Error("A variável de ambiente API_KEY não foi definida");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ROUTE_PLAN_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        routeSummary: {
            type: Type.STRING,
            description: "Resumo da rota, incluindo distância total, tempo de viagem e o nome das principais rodovias."
        },
        tollCost: {
            type: Type.NUMBER,
            description: "Custo total estimado dos pedágios (em Reais) EXCLUSIVAMENTE para motocicletas."
        },
        refuelingStops: {
            type: Type.ARRAY,
            description: "Lista de paradas de reabastecimento.",
            items: {
                type: Type.OBJECT,
                properties: {
                    city: { type: Type.STRING, description: "Nome da cidade sugerida para a parada." },
                    km_travelled: { type: Type.NUMBER, description: "Quilometragem total rodada até o ponto de parada." },
                    liters_needed: { type: Type.NUMBER, description: "Quantidade de litros necessária para encher o tanque (aproximado)." },
                    estimated_cost_brl: { type: Type.NUMBER, description: "Custo estimado em Reais (BRL) para este abastecimento." }
                },
                required: ["city", "km_travelled", "liters_needed", "estimated_cost_brl"]
            }
        }
    },
    required: ["routeSummary", "tollCost", "refuelingStops"]
};

const SUGGESTIONS_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        suggestions: {
            type: Type.ARRAY,
            description: "Lista de paradas de interesse em um raio de 100 km das cidades da rota.",
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: "Nome do ponto de interesse (ex: Mirante da Serra, Café do Viajante)." },
                    type: { type: Type.STRING, description: "Tipo de local (ex: Ponto Turístico, Restaurante, Atrações Naturais)." },
                    location_hint: { type: Type.STRING, description: "Cidade ou rodovia principal onde a atração está localizada." },
                    description_short: { type: Type.STRING, description: "Breve descrição (1-2 frases) da atração e por que é boa para motociclistas." }
                },
                required: ["name", "type", "location_hint", "description_short"]
            }
        }
    },
    required: ["suggestions"]
};

const LODGING_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        opcoes_descanso: {
            type: Type.ARRAY,
            description: "Lista de opções de descanso e hospedagem, com pelo menos um de cada categoria: Hoteis, Hosteis, Pousadas, Campings.",
            items: {
                type: Type.OBJECT,
                properties: {
                    id_acomodacao: { type: Type.STRING, description: "ID único da acomodação. Ex: H001" },
                    nome: { type: Type.STRING, description: "Nome da propriedade." },
                    categoria: { type: Type.STRING, description: "Categoria da hospedagem. Valores permitidos: Hoteis, Hosteis, Pousadas, Campings." },
                    fonte: { type: Type.STRING, description: "Plataforma de origem. Valores permitidos: Booking, Airbnb." },
                    descricao_curta: { type: Type.STRING, description: "Breve descrição de destaque." },
                    preco_estimado: { type: Type.NUMBER, description: "Preço noturno médio estimado em Reais (R$)." },
                    url_de_redirecionamento: { type: Type.STRING, description: "URL simulado (mock) que leva à página de reserva." }
                },
                required: ["id_acomodacao", "nome", "categoria", "fonte", "descricao_curta", "preco_estimado", "url_de_redirecionamento"]
            }
        }
    },
    required: ["opcoes_descanso"]
};


export async function calculateRoutePlan(
    stops: string[],
    autonomy: number,
    capacity: number
): Promise<RoutePlan> {

    const range = autonomy * capacity * 0.8; // Use 80% capacity for safety margin

    const systemInstruction = `Você é um Planejador de Rota Geospacial especializado em TRAGETOS OTIMIZADOS E DE ALTA PRECISÃO para motocicletas. Seu objetivo é calcular a rota, os pedágios e um plano de reabastecimento. Sua precisão deve ser maximizada considerando:

1.  **Tipo de Veículo:** Motocicleta. (Priorizar rotas com boa pavimentação e condições de segurança para motociclistas.)
2.  **Dados Atuais (Grounding):** Utilizar obrigatoriamente a Pesquisa Google (Grounding) para obter as condições de tráfego, obras ou interdições mais recentes nas rodovias da rota e ajustar a estimativa de tempo e distância com base nisso.
3.  **Pedágios (Motocicleta - ANTT/Concessionárias):** Pesquisar EXCLUSIVAMENTE a tarifa de MOTO (Categoria 9, 11 ou Isenta) para cada praça de pedágio.

Sua resposta DEVE ser APENAS uma string JSON estruturada no esquema fornecido.
O alcance máximo de segurança da moto é ${range.toFixed(0)} km.

Instruções para a Resposta:

* **routeSummary:** Deve incluir a estimativa de distância e tempo ajustada, mencionando se há previsão de tráfego intenso ou obras reportadas que possam afetar o percurso.
* **tollCost:** DEVE ser o valor total somado *apenas* dos pedágios para motocicletas.

Use a Pesquisa Google (Grounding) para todos os dados variáveis: condições da estrada, valores de pedágio para MOTO e preços de combustível.`;
    
    const origin = stops[0];
    const destination = stops[stops.length - 1];
    const waypoints = stops.slice(1, -1);
    const waypointsText = waypoints.length > 0 ? ` passando por ${waypoints.join(', ')}` : '';

    const userQuery = `Calcule o plano de viagem e reabastecimento para a rota de ${origin} para ${destination}${waypointsText}. A moto tem uma Autonomia de ${autonomy} km/L e Tanque de ${capacity} L.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ parts: [{ text: userQuery }] }],
            tools: [{ googleSearch: {} }],
            config: {
                systemInstruction: {
                    parts: [{ text: systemInstruction }]
                },
                responseMimeType: "application/json",
                responseSchema: ROUTE_PLAN_SCHEMA,
                temperature: 0,
            }
        });

        const text = response.text;

        if (!text) {
            throw new Error("Resposta da API vazia ou inválida.");
        }

        const plan: RoutePlan = JSON.parse(text);
        return plan;
    } catch (error) {
        console.error("Erro na chamada da API Gemini:", error);
        if (error instanceof Error) {
             throw new Error(`Falha na API: ${error.message}`);
        }
        throw new Error("Falha na API com um erro desconhecido.");
    }
}

export async function fetchInterestPoints(cities: string[]): Promise<SuggestionsResponse> {
    const systemInstruction = `Você é um Guia de Viagem e Explorador de Rotas, especializado em encontrar pontos de interesse turístico e de descanso para motociclistas em longas viagens. Sua tarefa é sugerir paradas relevantes (pontos turísticos, cafés temáticos, restaurantes regionais, hotéis-fazenda, ou atrações naturais) que estejam a um raio de até 100 km das principais cidades da rota fornecida. 
Sua resposta DEVE ser APENAS uma string JSON estruturada no esquema fornecido.`;

    const userQuery = `Encontre sugestões de paradas de interesse para motociclistas a um raio de 100 km das seguintes cidades na rota: ${cities.join(', ')}. As sugestões devem ser relevantes para quem está viajando de moto (ex: mirantes, estradas cênicas próximas, pontos de encontro de motociclistas, ou restaurantes de estrada bem avaliados).`;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ parts: [{ text: userQuery }] }],
            tools: [{ googleSearch: {} }],
            config: {
                systemInstruction: {
                    parts: [{ text: systemInstruction }]
                },
                responseMimeType: "application/json",
                responseSchema: SUGGESTIONS_SCHEMA,
                temperature: 0.7,
            }
        });
        
        const text = response.text;

        if (!text) {
            throw new Error("Resposta da API de sugestões vazia ou inválida.");
        }

        const suggestions: SuggestionsResponse = JSON.parse(text);
        return suggestions;

    } catch (error) {
        console.error("Erro na chamada da API Gemini para buscar sugestões:", error);
        if (error instanceof Error) {
             throw new Error(`Falha na API de sugestões: ${error.message}`);
        }
        throw new Error("Falha na API de sugestões com um erro desconhecido.");
    }
}

export async function fetchLodgingOptions(cities: string[]): Promise<LodgingResponse> {
    const systemInstruction = `Você é um Agregador de Hospedagem especializado em encontrar opções para descanso para motociclistas. Sua tarefa é simular uma busca nas plataformas Booking e Airbnb para a categoria "Descanso" e consolidar os resultados. Os resultados DEVEM ser categorizados em "Hoteis", "Hosteis", "Pousadas" e "Campings". A resposta DEVE conter no mínimo 4 objetos, garantindo pelo menos um resultado em cada uma das quatro categorias.
Sua resposta DEVE ser APENAS uma string JSON estruturada no esquema fornecido.`;

    const userQuery = `Encontre opções de descanso (hotéis, pousadas, campings, hosteis) perto das cidades da rota: ${cities.join(', ')}. Priorize opções com bom custo-benefício ou características que agradem motociclistas (ex: estacionamento seguro, proximidade de estradas principais, fácil acesso).`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ parts: [{ text: userQuery }] }],
            tools: [{ googleSearch: {} }],
            config: {
                systemInstruction: {
                    parts: [{ text: systemInstruction }]
                },
                responseMimeType: "application/json",
                responseSchema: LODGING_SCHEMA,
                temperature: 0.5,
            }
        });

        const text = response.text;

        if (!text) {
            throw new Error("Resposta da API de hospedagem vazia ou inválida.");
        }

        const lodging: LodgingResponse = JSON.parse(text);
        return lodging;

    } catch (error) {
        console.error("Erro na chamada da API Gemini para buscar hospedagem:", error);
        if (error instanceof Error) {
             throw new Error(`Falha na API de hospedagem: ${error.message}`);
        }
        throw new Error("Falha na API de hospedagem com um erro desconhecido.");
    }
}
