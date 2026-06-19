import React from 'react';
import { GameSummary } from '../models/GameSummary';

interface DeleteGameModalProps {
    game: GameSummary;
    onDelete: (gameId: string) => void;
}

const DeleteGameModal: React.FC<DeleteGameModalProps> = ({ game, onDelete }) => {
    const modalId = `deleteModal-${game.id}`;
    const title = `Delete ${game.name}?`;

    const handleDelete = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onDelete(game.id);
    };

    return (
        <div className="modal fade" id={modalId} tabIndex={-1} aria-labelledby="deleteModalLabel" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered modal-sm">
                <div className="modal-content" style={{
                    background: 'linear-gradient(145deg, #1a1a35, #1e1e3a)',
                    border: '1px solid rgba(239,68,68,0.3)',
                    borderRadius: '16px',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.5), 0 0 30px rgba(239,68,68,0.08)',
                    overflow: 'hidden',
                }}>
                    <div className="text-center pt-4">
                        <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
                            style={{
                                width: '56px',
                                height: '56px',
                                background: 'rgba(239,68,68,0.15)',
                            }}>
                            <i className="bi bi-exclamation-triangle-fill" style={{ color: '#ef4444', fontSize: '1.5rem' }}></i>
                        </div>
                    </div>

                    <div className="modal-body text-center pt-2 pb-1">
                        <h5 className="modal-title fs-6" id="deleteModalLabel"
                            style={{ color: '#e2e8f0', fontWeight: 700, marginBottom: '0.5rem' }}>
                            {title}
                        </h5>
                        <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0 }}>
                            This action cannot be undone.
                        </p>
                    </div>

                    <div className="modal-footer justify-content-center gap-2 pt-2 pb-4"
                        style={{ borderTop: 'none' }}>
                        <button type="button" className="btn" data-bs-dismiss="modal"
                            style={{
                                background: 'transparent',
                                border: '1px solid rgba(42,42,80,0.8)',
                                borderRadius: '10px',
                                padding: '0.55rem 1.5rem',
                                fontWeight: 500,
                                color: '#94a3b8',
                                fontSize: '0.875rem',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                minWidth: '100px',
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(42,42,80,0.3)'; e.currentTarget.style.color = '#e2e8f0' }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' }}>
                            Cancel
                        </button>
                        <form onSubmit={handleDelete} style={{ margin: 0 }}>
                            <button type="submit" className="btn" data-bs-dismiss="modal"
                                style={{
                                    background: 'linear-gradient(135deg, #ef4444, #ec4899)',
                                    border: 'none',
                                    borderRadius: '10px',
                                    padding: '0.55rem 1.5rem',
                                    fontWeight: 600,
                                    color: '#fff',
                                    fontSize: '0.875rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    minWidth: '100px',
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 4px 20px rgba(239,68,68,0.3)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                                onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none' }}>
                                <i className="bi bi-trash3 me-1"></i> Delete
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeleteGameModal;
