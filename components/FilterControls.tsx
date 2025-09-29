import React, { useState } from 'react';
// FIX: Changed from a type-only import to a value import to allow runtime access to the Severity enum.
import { Severity } from '../types';
import { MagnifyingGlassIcon } from './icons';

interface FilterControlsProps {
  onSearchChange: (term: string) => void;
  onRegexToggle: (useRegex: boolean) => void;
  onSeverityChange: (severities: Set<Severity>) => void;
}

// FIX: Replaced string literals with Severity enum members to ensure type safety and fix assignment errors. Also updated object keys to be valid.
const severityLevels: Severity[] = [Severity.Low, Severity.Medium, Severity.High, Severity.Critical];
const severityColors: Record<Severity, string> = {
    [Severity.Low]: 'border-sky-500 text-sky-300 hover:bg-sky-500/20',
    [Severity.Medium]: 'border-yellow-500 text-yellow-300 hover:bg-yellow-500/20',
    [Severity.High]: 'border-amber-500 text-amber-300 hover:bg-amber-500/20',
    [Severity.Critical]: 'border-red-500 text-red-300 hover:bg-red-500/20',
};
const severityColorsActive: Record<Severity, string> = {
    [Severity.Low]: 'bg-sky-500/20',
    [Severity.Medium]: 'bg-yellow-500/20',
    [Severity.High]: 'bg-amber-500/20',
    [Severity.Critical]: 'bg-red-500/20',
};

const FilterControls: React.FC<FilterControlsProps> = ({ onSearchChange, onRegexToggle, onSeverityChange }) => {
    const [activeSeverities, setActiveSeverities] = useState<Set<Severity>>(new Set());

    const handleSeverityClick = (severity: Severity) => {
        const newSet = new Set(activeSeverities);
        if (newSet.has(severity)) {
            newSet.delete(severity);
        } else {
            newSet.add(severity);
        }
        setActiveSeverities(newSet);
        onSeverityChange(newSet);
    };

    return (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4 flex flex-col sm:flex-row gap-4 items-center">
            <div className="relative w-full sm:w-auto sm:flex-grow">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute top-1/2 left-3 -translate-y-1/2" />
                <input
                    type="text"
                    placeholder="Search incidents..."
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full bg-gray-700/50 border border-gray-600 rounded-md pl-10 pr-4 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition"
                />
            </div>
             <div className="flex items-center space-x-2">
                <input id="regex-toggle" type="checkbox" onChange={(e) => onRegexToggle(e.target.checked)} className="h-4 w-4 rounded border-gray-500 bg-gray-600 text-cyan-500 focus:ring-cyan-600" />
                <label htmlFor="regex-toggle" className="text-sm text-gray-300">Regex</label>
            </div>
            <div className="h-6 w-px bg-gray-700 hidden sm:block"></div>
            <div className="flex gap-2 flex-wrap justify-center">
                {severityLevels.map(level => (
                    <button
                        key={level}
                        onClick={() => handleSeverityClick(level)}
                        className={`px-3 py-1 text-sm font-medium rounded-md border transition-colors ${severityColors[level]} ${activeSeverities.has(level) ? severityColorsActive[level] : ''}`}
                    >
                        {level}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default FilterControls;