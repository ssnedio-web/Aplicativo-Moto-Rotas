
import React, { useState } from 'react';
import { LogIn, User, Lock, Phone } from 'lucide-react';
import Header from './Header';

interface LoginProps {
    onLoginSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [error, setError] = useState<string>('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Mock login logic: any non-empty email/password will work
        if (email.trim() === '' || password.trim() === '') {
            setError('Por favor, preencha o e-mail e a senha.');
            return;
        }

        // Simulate a successful login
        onLoginSuccess();
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans p-4 sm:p-8 flex items-center justify-center">
            <div className="w-full max-w-md mx-auto bg-white shadow-xl rounded-xl p-6 sm:p-10">
                <Header />
                <form onSubmit={handleLogin} className="mt-8 space-y-6">
                    <div className="relative">
                         <User className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="E-mail"
                            aria-label="E-mail"
                            required
                            className="pl-10 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:ring-vermelho-vinho focus:border-vermelho-vinho"
                        />
                    </div>
                    <div className="relative">
                        <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Senha"
                            aria-label="Senha"
                            required
                            className="pl-10 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:ring-vermelho-vinho focus:border-vermelho-vinho"
                        />
                    </div>
                    
                    {error && (
                        <p className="text-sm text-red-600 text-center">{error}</p>
                    )}

                    <div>
                        <button
                            type="submit"
                            className="w-full py-3 px-4 rounded-lg text-white font-semibold transition duration-300 bg-azul-del-rey hover:bg-azul-del-rey-dark shadow-lg shadow-blue-500/50 flex items-center justify-center"
                        >
                            <LogIn className="w-5 h-5 mr-2" />
                            Entrar
                        </button>
                    </div>
                    <p className="text-center text-xs text-gray-500">
                        Este é um login de demonstração. Qualquer e-mail/senha será aceito.
                    </p>
                </form>
            </div>
            <div className="fixed bottom-4 left-4 flex items-center text-gray-600 text-sm">
                <Phone className="w-4 h-4 mr-2" />
                <span>(+55 66 9 9664-1393)</span>
                <span className="ml-2 font-semibold">SAC</span>
            </div>
        </div>
    );
};

export default Login;
