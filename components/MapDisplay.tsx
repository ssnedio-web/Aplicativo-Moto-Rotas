
import React from 'react';

interface MapDisplayProps {
    stops: string[];
}

const MapDisplay: React.FC<MapDisplayProps> = ({ stops }) => {
    if (stops.length < 2) {
        return (
            <div className="my-6 text-center text-gray-500">
                Por favor, forneça pelo menos uma origem e um destino para exibir o mapa.
            </div>
        );
    }

    const origin = stops[0];
    const destinationAndWaypoints = stops.slice(1)
        .map(stop => encodeURIComponent(stop))
        .join('+to:');

    const mapSrc = `https://maps.google.com/maps?saddr=${encodeURIComponent(origin)}&daddr=${destinationAndWaypoints}&output=embed&t=m&z=7`;

    return (
        <div className="my-6">
            <h3 className="text-lg font-semibold text-azul-del-rey mb-4">Visualização da Rota</h3>
            <div className="rounded-lg overflow-hidden shadow-lg border border-gray-200">
                <iframe
                    title="Mapa da Rota Planejada"
                    width="100%"
                    height="450"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                    src={mapSrc}>
                </iframe>
            </div>
        </div>
    );
};

export default MapDisplay;
