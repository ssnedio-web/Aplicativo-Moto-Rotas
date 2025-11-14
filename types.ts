
export interface RefuelingStop {
    city: string;
    km_travelled: number;
    liters_needed: number;
    estimated_cost_brl: number;
}

export interface RoutePlan {
    routeSummary: string;
    tollCost: number;
    refuelingStops: RefuelingStop[];
}

export interface Suggestion {
    name: string;
    type: string;
    location_hint: string;
    description_short: string;
}

export interface SuggestionsResponse {
    suggestions: Suggestion[];
}

export interface LodgingOption {
    id_acomodacao: string;
    nome: string;
    categoria: string;
    fonte: string;
    descricao_curta: string;
    preco_estimado: number;
    url_de_redirecionamento: string;
}

export interface LodgingResponse {
    opcoes_descanso: LodgingOption[];
}
