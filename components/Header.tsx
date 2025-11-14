import React from 'react';
import { Route } from 'lucide-react';

const Header: React.FC = () => {
    return (
        <header className="text-center mb-8">
            <h1 className="text-5xl text-gray-900 flex items-center justify-center font-title tracking-wider">
                <Route className="w-8 h-8 mr-3 text-vermelho-vinho" />
                Moto Rotas
            </h1>
            <p className="text-gray-700 mt-3 font-script text-3xl">
                A boa lembrança de amanha se faz hoje
                <span className="text-2xl ml-3 align-middle tracking-wider font-square-peg text-gray-600">(Deyves Joanella Dassi)</span>
            </p>
        </header>
    );
};

export default Header;