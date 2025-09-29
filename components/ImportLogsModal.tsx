
import React, { useState } from 'react';
import type { SecurityAlert } from '../types';
import { XMarkIcon, DocumentPlusIcon } from './icons';
import { parseLogsToAlerts } from '../services/geminiService';
import { LoadingSpinner } from './common/LoadingSpinner';

interface ImportLogsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (alerts: SecurityAlert[]) => void;
}

const ImportLogsModal: React.FC<ImportLogsModalProps> = ({ isOpen, onClose, onImport }) => {
    const [logInput, setLogInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleProcessLogs = async () => {
        if (!logInput.trim()) {
            setError('Log input cannot be empty.');
            return;
        }
        setError(null);
        setIsLoading(true);
        try {
            const alerts = await parseLogsToAlerts(logInput);
            if (alerts.length === 0) {
                setError('Could not parse any meaningful security alerts from the provided logs.');
            } else {
                onImport(alerts);
            }
        } catch (e) {
            console.error(e);
            setError('An unexpected error occurred while processing logs.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in" role="dialog" aria-modal="true">
            <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[80vh]">
                <header className="flex justify-between items-center p-4 border-b border-gray-700">
                    <div className="flex items-center space-x-3">
                        <DocumentPlusIcon className="h-6 w-6 text-indigo-400" />
                        <h2 className="text-xl font-bold text-white">Import and Parse Logs</h2>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors" aria-label="Close modal">
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </header>

                <div className="p-6 flex-grow overflow-y-auto">
                    <p className="text-gray-400 mb-4 text-sm">
                        Paste raw log data below. The AI will attempt to parse it into structured security alerts. Each line should represent a separate log entry.
                    </p>
                    <textarea
                        value={logInput}
                        onChange={(e) => setLogInput(e.target.value)}
                        placeholder={`Example:\n[2023-10-27 10:00:05] SSH - Successful login for user 'admin' from 103.14.22.18 on server-db-01.`}
                        className="w-full h-64 bg-gray-800 border border-gray-600 rounded-md p-3 text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition text-gray-200"
                        disabled={isLoading}
                    />
                    {error && (
                        <div className="mt-4 p-3 bg-red-900/50 border border-red-700/50 text-red-300 rounded-md text-sm">
                            {error}
                        </div>
                    )}
                </div>
                
                <footer className="p-4 border-t border-gray-700 flex justify-end gap-3">
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-white font-semibold transition-colors"
                        disabled={isLoading}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleProcessLogs}
                        className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center gap-2"
                        disabled={isLoading || !logInput.trim()}
                    >
                        {isLoading ? (
                            <>
                                <LoadingSpinner />
                                Processing...
                            </>
                        ) : (
                            'Process Logs'
                        )}
                    </button>
                </footer>
            </div>
        </div>
    );
};

export default ImportLogsModal;
