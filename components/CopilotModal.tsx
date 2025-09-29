
import React, { useState, useEffect, useRef } from 'react';
import { askCopilot } from '../services/geminiService';
import type { CorrelatedIncident } from '../types';
import { XMarkIcon, ShieldCheckIcon } from './icons';
import { LoadingSpinner } from './common/LoadingSpinner';

interface CopilotModalProps {
    isOpen: boolean;
    onClose: () => void;
    incidents: CorrelatedIncident[];
}

interface Message {
    role: 'user' | 'model';
    text: string;
}

const CopilotModal: React.FC<CopilotModalProps> = ({ isOpen, onClose, incidents }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;
        
        const userMessage: Message = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const responseText = await askCopilot(input, incidents);
            const modelMessage: Message = { role: 'model', text: responseText };
            setMessages(prev => [...prev, modelMessage]);
        } catch (error) {
            const errorMessage: Message = { role: 'model', text: 'Sorry, I encountered an error. Please try again.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in" role="dialog" aria-modal="true">
            <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-2xl h-[70vh] flex flex-col">
                <header className="flex justify-between items-center p-4 border-b border-gray-700">
                    <div className="flex items-center space-x-3">
                        <ShieldCheckIcon className="h-6 w-6 text-cyan-400" />
                        <h2 className="text-xl font-bold text-white">AI Security Copilot</h2>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors" aria-label="Close copilot">
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </header>

                <div className="flex-grow p-4 overflow-y-auto space-y-4">
                    {messages.length === 0 && (
                        <div className="text-center text-gray-400 h-full flex flex-col justify-center items-center">
                            <p className="text-lg">Welcome to the AI Copilot.</p>
                            <p className="text-sm">Ask me about the current incidents.</p>
                            <p className="text-sm mt-4 p-2 bg-gray-800 rounded-md">e.g., "Which assets are involved in critical incidents?"</p>
                        </div>
                    )}
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                            {msg.role === 'model' && <div className="flex-shrink-0 h-8 w-8 rounded-full bg-cyan-500/50 flex items-center justify-center"><ShieldCheckIcon className="h-5 w-5 text-cyan-300"/></div>}
                            <div className={`max-w-md p-3 rounded-lg ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-200'}`}>
                                <p className="text-sm">{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                         <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-cyan-500/50 flex items-center justify-center"><ShieldCheckIcon className="h-5 w-5 text-cyan-300"/></div>
                            <div className="max-w-md p-3 rounded-lg bg-gray-800 text-gray-200 flex items-center justify-center">
                                <div className="animate-pulse flex space-x-1">
                                    <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                                    <div className="w-2 h-2 bg-cyan-400 rounded-full animation-delay-200"></div>
                                    <div className="w-2 h-2 bg-cyan-400 rounded-full animation-delay-400"></div>
                                </div>
                            </div>
                        </div>
                    )}
                     <div ref={messagesEndRef} />
                </div>
                
                <div className="p-4 border-t border-gray-700">
                    <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask a question..."
                            className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-4 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition text-white"
                            disabled={isLoading}
                        />
                        <button type="submit" className="bg-cyan-600 text-white px-4 py-2 rounded-md hover:bg-cyan-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors" disabled={isLoading || !input.trim()}>
                            Send
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CopilotModal;
