
import React from 'react';
import type { SoarAction } from '../types';
import { SoarActionType, SoarActionStatus } from '../types';
import {
    BoltIcon,
    DevicePhoneMobileIcon,
    NoSymbolIcon,
    UserMinusIcon,
    CheckCircleIcon,
    XCircleIcon,
    ArrowPathIcon,
} from './icons';

interface SoarActionsProps {
    actions: SoarAction[];
    onActionStatusChange: (actionId: string, newStatus: SoarActionStatus) => void;
    isReadOnly: boolean;
}

const actionIcons: Record<SoarActionType, React.ReactNode> = {
    [SoarActionType.IsolateDevice]: <DevicePhoneMobileIcon className="h-5 w-5" />,
    [SoarActionType.BlockIp]: <NoSymbolIcon className="h-5 w-5" />,
    [SoarActionType.SuspendUser]: <UserMinusIcon className="h-5 w-5" />,
};

const statusDisplay: Record<SoarActionStatus, { text: string; bg: string; border: string }> = {
    [SoarActionStatus.Ready]: { text: 'text-gray-300', bg: 'bg-gray-800/50', border: 'border-gray-700' },
    [SoarActionStatus.Pending]: { text: 'text-yellow-300', bg: 'bg-yellow-800/30', border: 'border-yellow-700/50' },
    [SoarActionStatus.Success]: { text: 'text-green-300', bg: 'bg-green-800/30', border: 'border-green-700/50' },
    [SoarActionStatus.Failed]: { text: 'text-red-300', bg: 'bg-red-800/30', border: 'border-red-700/50' },
};


const SoarActionItem: React.FC<{ action: SoarAction, onActionStatusChange: SoarActionsProps['onActionStatusChange'], isReadOnly: boolean }> = ({ action, onActionStatusChange, isReadOnly }) => {
    
    const handleExecute = () => {
        if (isReadOnly || (action.status !== SoarActionStatus.Ready && action.status !== SoarActionStatus.Failed)) return;

        onActionStatusChange(action.id, SoarActionStatus.Pending);

        // Simulate async operation
        setTimeout(() => {
            const success = Math.random() > 0.2; // 80% success rate
            onActionStatusChange(action.id, success ? SoarActionStatus.Success : SoarActionStatus.Failed);
        }, 1500 + Math.random() * 1000);
    };
    
    const SmallSpinner: React.FC = () => (
        <svg className="animate-spin h-4 w-4 text-yellow-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    );

    const display = statusDisplay[action.status];

    return (
        <div className={`flex items-center justify-between p-3 rounded-md border ${display.bg} ${display.border}`}>
            <div className="flex items-center gap-3">
                <div className="text-gray-400">{actionIcons[action.type]}</div>
                <div>
                    <p className="font-semibold text-gray-200">{action.type}</p>
                    <p className="text-sm text-gray-400 font-mono">{action.target}</p>
                </div>
            </div>
            <div className="flex items-center gap-3 w-28 justify-end">
                {action.status === SoarActionStatus.Pending ? (
                    <div className="flex items-center justify-center text-sm text-yellow-300 gap-2">
                        <SmallSpinner />
                        Pending
                    </div>
                ) : action.status === SoarActionStatus.Success ? (
                    <div className="flex items-center gap-2 text-sm text-green-300 font-semibold">
                        <CheckCircleIcon className="h-5 w-5 text-green-400" />
                        Success
                    </div>
                ) : action.status === SoarActionStatus.Failed ? (
                    <button onClick={handleExecute} disabled={isReadOnly} className="flex items-center gap-1.5 text-sm text-amber-300 hover:text-amber-200 bg-amber-600/20 hover:bg-amber-600/40 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed" aria-label={`Retry action ${action.type}`}>
                        <ArrowPathIcon className="h-4 w-4" />
                        Retry
                    </button>
                ) : ( // Ready
                     <button onClick={handleExecute} disabled={isReadOnly} className="flex items-center gap-1.5 text-sm text-cyan-300 hover:text-cyan-200 bg-cyan-600/20 hover:bg-cyan-600/40 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed" aria-label={`Execute action ${action.type}`}>
                        <BoltIcon className="h-4 w-4" />
                        Run
                    </button>
                )}
            </div>
        </div>
    );
};


const SoarActions: React.FC<SoarActionsProps> = ({ actions, onActionStatusChange, isReadOnly }) => {
    if (!actions || actions.length === 0) {
        return null; // Don't render the section if there are no actions
    }

    return (
        <div className="mt-6 bg-gray-800/50 p-4 rounded-lg border border-gray-700">
            <h4 className="font-semibold text-gray-200 mb-3 flex items-center space-x-2">
                <BoltIcon className="h-5 w-5 text-gray-400" />
                <span>Automated Response (SOAR)</span>
            </h4>
            <div className="space-y-2">
                {actions.map(action => (
                    <SoarActionItem key={action.id} action={action} onActionStatusChange={onActionStatusChange} isReadOnly={isReadOnly} />
                ))}
            </div>
        </div>
    );
};

export default SoarActions;
