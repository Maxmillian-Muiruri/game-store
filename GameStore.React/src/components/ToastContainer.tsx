import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: number;
    type: ToastType;
    message: string;
}

interface ToastContextValue {
    showToast: (type: ToastType, message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
};

const toastStyles: Record<ToastType, { bg: string; border: string; icon: string }> = {
    success: {
        bg: 'linear-gradient(135deg, rgba(34,197,94,0.15), rgba(34,197,94,0.05))',
        border: 'rgba(34,197,94,0.3)',
        icon: 'bi-check-circle-fill',
    },
    error: {
        bg: 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.05))',
        border: 'rgba(239,68,68,0.3)',
        icon: 'bi-x-circle-fill',
    },
    info: {
        bg: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(0,212,255,0.05))',
        border: 'rgba(0,212,255,0.3)',
        icon: 'bi-info-circle-fill',
    },
};

const iconColors: Record<ToastType, string> = {
    success: '#22c55e',
    error: '#ef4444',
    info: '#00d4ff',
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const nextId = useRef(0);

    const showToast = useCallback((type: ToastType, message: string) => {
        const id = nextId.current++;
        setToasts((prev) => [...prev, { id, type, message }]);
    }, []);

    const removeToast = useCallback((id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div style={{
                position: 'fixed',
                top: '1rem',
                right: '1rem',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                pointerEvents: 'none',
            }}>
                {toasts.map((toast) => (
                    <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
                ))}
            </div>
        </ToastContext.Provider>
    );
};

const ToastItem: React.FC<{ toast: Toast; onRemove: (id: number) => void }> = ({ toast, onRemove }) => {
    const s = toastStyles[toast.type];

    useEffect(() => {
        const timer = setTimeout(() => onRemove(toast.id), 3500);
        return () => clearTimeout(timer);
    }, [toast.id, onRemove]);

    return (
        <div
            style={{
                background: s.bg,
                border: `1px solid ${s.border}`,
                borderRadius: '10px',
                padding: '0.75rem 1rem',
                color: '#e2e8f0',
                fontSize: '0.9rem',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                minWidth: '280px',
                maxWidth: '400px',
                boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
                pointerEvents: 'auto',
                backdropFilter: 'blur(12px)',
            }}>
            <i className={`bi ${s.icon}`} style={{ color: iconColors[toast.type], fontSize: '1.1rem' }}></i>
            <span style={{ flex: 1 }}>{toast.message}</span>
            <button
                onClick={() => onRemove(toast.id)}
                style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '0.25rem',
                    fontSize: '0.8rem',
                    lineHeight: 1,
                }}
                aria-label="Close">
                <i className="bi bi-x-lg"></i>
            </button>
        </div>
    );
};


