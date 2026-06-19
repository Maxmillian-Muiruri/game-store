import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import GamesClient from '../clients/GamesClient';
import { GameSummary } from '../models/GameSummary';
import DeleteGameModal from '../components/DeleteGameModal';
import { useToast } from '../components/ToastContainer';

declare global {
    interface Window {
        bootstrap: any;
    }
}

const cardBase: React.CSSProperties = {
    background: 'linear-gradient(145deg, #1a1a35, #1e1e3a)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: 'rgba(42,42,80,0.6)',
    borderRadius: '12px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
    transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
    overflow: 'hidden',
};

type SortKey = 'name' | 'price' | 'releaseDate';

const Home: React.FC = () => {
    const [games, setGames] = useState<GameSummary[]>([]);
    const [loadingErrorList, setLoadingErrorList] = useState<string[]>([]);
    const [errorList, setErrorList] = useState<string[]>([]);
    const [gameToDelete, setGameToDelete] = useState<GameSummary | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [search, setSearch] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('name');
    const [hoveredCard, setHoveredCard] = useState<string | null>(null);
    const client = new GamesClient();
    const { showToast } = useToast();

    const fetchGames = async () => {
        try {
            setIsLoading(true);
            const response = await client.getGamesAsync();
            setGames(response);
            setLoadingErrorList([]);
        } catch (error: unknown) {
            if (error instanceof Error) {
                setLoadingErrorList([error.message]);
            } else {
                setLoadingErrorList(['An unknown error occurred']);
            }
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        document.title = 'Game Store';
        fetchGames();
    }, []);

    useEffect(() => {
        if (gameToDelete) {
            const modalElement = document.getElementById(`deleteModal-${gameToDelete.id}`)!;
            const modal = new window.bootstrap.Modal(modalElement);

            const handleModalHide = () => setGameToDelete(null);

            modalElement.addEventListener('hidden.bs.modal', handleModalHide);
            modal.show();

            return () => {
                modalElement.removeEventListener('hidden.bs.modal', handleModalHide);
            };
        }
    }, [gameToDelete]);

    const handleDelete = async (gameId: string) => {
        setErrorList([]);
        try {
            const result = await client.deleteGameAsync(gameId);

            if (result.succeeded) {
                setGameToDelete(null);
                showToast('success', 'Game deleted successfully');
                fetchGames();
            } else {
                setErrorList(result.errors);
                showToast('error', 'Failed to delete game');
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                setErrorList([error.message]);
                showToast('error', error.message);
            } else {
                setErrorList(['An unknown error occurred']);
                showToast('error', 'An unknown error occurred');
            }
        }
    };

    const filteredAndSorted = useMemo(() => {
        const q = search.toLowerCase().trim();
        let filtered = q ? games.filter((g) => g.name.toLowerCase().includes(q)) : [...games];

        filtered.sort((a, b) => {
            switch (sortKey) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'price':
                    return a.price - b.price;
                case 'releaseDate':
                    return new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime();
                default:
                    return 0;
            }
        });

        return filtered;
    }, [games, search, sortKey]);

    if (isLoading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
                <div className="text-center">
                    <div className="spinner-border" style={{ color: '#00d4ff', width: '3rem', height: '3rem' }} role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3" style={{ color: '#94a3b8' }}><em>Loading games...</em></p>
                </div>
            </div>
        );
    }

    if (loadingErrorList.length > 0) {
        return (
            <div>
                <div className="d-flex justify-content-between align-items-center mt-3 mb-4">
                    <div>
                        <h3 style={{ color: '#e2e8f0', fontWeight: 700, margin: 0 }}>
                            <i className="bi bi-joystick me-2" style={{ color: '#00d4ff' }}></i>
                            Game Library
                        </h3>
                    </div>
                    <Link className="btn" to="/editgame"
                        style={{
                            background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '0.5rem 1.25rem',
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            color: '#fff',
                            textDecoration: 'none',
                            transition: 'all 0.3s ease',
                        }}>
                        <i className="bi bi-plus-lg me-1"></i> New Game
                    </Link>
                </div>
                {loadingErrorList.map((error, index) => (
                    <div key={index} className="p-4 rounded-3" style={{
                        background: 'rgba(239,68,68,0.1)',
                        border: '1px solid rgba(239,68,68,0.3)',
                        color: '#fca5a5',
                    }}>
                        <i className="bi bi-exclamation-triangle me-2"></i>
                        <em>Error loading games: {error}</em>
                    </div>
                ))}
            </div>
        );
    }

    const sortOptions: { key: SortKey; label: string }[] = [
        { key: 'name', label: 'Name' },
        { key: 'price', label: 'Price' },
        { key: 'releaseDate', label: 'Release Date' },
    ];

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <div>
                    <h3 style={{ color: '#e2e8f0', fontWeight: 700, margin: 0 }}>
                        <i className="bi bi-joystick me-2" style={{ color: '#00d4ff' }}></i>
                        Game Library
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '0.875rem', margin: '4px 0 0 0' }}>
                        {filteredAndSorted.length} of {games.length} game{games.length !== 1 ? 's' : ''}
                    </p>
                </div>
                <Link className="btn" to="/editgame"
                    style={{
                        background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.5rem 1.25rem',
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        color: '#fff',
                        textDecoration: 'none',
                        transition: 'all 0.3s ease',
                    }}>
                    <i className="bi bi-plus-lg me-1"></i> New Game
                </Link>
            </div>

            <div className="d-flex flex-wrap gap-2 mb-3">
                <div style={{ flex: '1 1 200px', position: 'relative' }}>
                    <i className="bi bi-search" style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#64748b',
                        fontSize: '0.9rem',
                    }}></i>
                    <input
                        type="text"
                        placeholder="Search games..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{
                            background: '#151530',
                            border: '1px solid #2a2a50',
                            borderRadius: '8px',
                            color: '#e2e8f0',
                            padding: '0.55rem 0.75rem 0.55rem 2.2rem',
                            fontSize: '0.875rem',
                            width: '100%',
                            outline: 'none',
                            transition: 'border-color 0.3s ease',
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#00d4ff'}
                        onBlur={(e) => e.currentTarget.style.borderColor = '#2a2a50'}
                    />
                </div>
                <div style={{ position: 'relative' }}>
                    <select
                        value={sortKey}
                        onChange={(e) => setSortKey(e.target.value as SortKey)}
                        style={{
                            background: '#151530',
                            border: '1px solid #2a2a50',
                            borderRadius: '8px',
                            color: '#e2e8f0',
                            padding: '0.55rem 2rem 0.55rem 0.75rem',
                            fontSize: '0.875rem',
                            outline: 'none',
                            cursor: 'pointer',
                            appearance: 'none',
                            transition: 'border-color 0.3s ease',
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#00d4ff'}
                        onBlur={(e) => e.currentTarget.style.borderColor = '#2a2a50'}>
                        {sortOptions.map((opt) => (
                            <option key={opt.key} value={opt.key} style={{ background: '#151530', color: '#e2e8f0' }}>
                                Sort by: {opt.label}
                            </option>
                        ))}
                    </select>
                    <i className="bi bi-chevron-down" style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#64748b',
                        fontSize: '0.75rem',
                        pointerEvents: 'none',
                    }}></i>
                </div>
            </div>

            {errorList.length > 0 && (
                <div className="mb-3">
                    {errorList.map((error, index) => (
                        <div key={index} className="p-3 rounded-3 mb-2" style={{
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            color: '#fca5a5',
                            fontSize: '0.9rem',
                        }}>
                            <i className="bi bi-x-circle me-2"></i>
                            {error}
                        </div>
                    ))}
                </div>
            )}

            {filteredAndSorted.length === 0 ? (
                <div className="text-center p-5 rounded-3" style={{
                    background: 'rgba(26,26,53,0.5)',
                    border: '1px dashed rgba(42,42,80,0.6)',
                }}>
                    <i className="bi bi-controller" style={{ fontSize: '3rem', color: '#64748b' }}></i>
                    <p className="mt-3" style={{ color: '#94a3b8' }}>
                        {search ? (
                            <em>No games match "<strong style={{ color: '#e2e8f0' }}>{search}</strong>"</em>
                        ) : (
                            <em>No games found. Click "New Game" to add your first game!</em>
                        )}
                    </p>
                </div>
            ) : (
                <div className="row g-3">
                    {filteredAndSorted.map((game) => (
                        <div key={game.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
                            <div
                                className="h-100"
                                style={{
                                    ...cardBase,
                                    ...(hoveredCard === game.id
                                        ? {
                                            transform: 'translateY(-4px)',
                                            boxShadow: '0 8px 40px rgba(0,0,0,0.4), 0 0 20px rgba(0,212,255,0.1)',
                                            borderColor: 'rgba(0,212,255,0.3)',
                                        }
                                        : {}),
                                }}
                                onMouseEnter={() => setHoveredCard(game.id)}
                                onMouseLeave={() => setHoveredCard(null)}>
                                <div className="px-3 py-2 d-flex justify-content-between align-items-center"
                                    style={{
                                        background: 'linear-gradient(135deg, rgba(0,212,255,0.1), rgba(124,58,237,0.1))',
                                        borderBottom: '1px solid rgba(0,212,255,0.15)',
                                    }}>
                                    <span style={{
                                        color: '#94a3b8',
                                        fontSize: '0.75rem',
                                        fontWeight: 500,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px',
                                    }}>
                                        <i className="bi bi-tag-fill me-1" style={{ color: '#7c3aed', fontSize: '0.65rem' }}></i>
                                        {game.genre}
                                    </span>
                                    <span style={{ color: '#00d4ff', fontWeight: 700, fontSize: '1.1rem' }}>
                                        ${game.price}
                                    </span>
                                </div>

                                <div className="p-3">
                                    <div className="d-flex align-items-center gap-3 mb-2">
                                        <div className="d-flex align-items-center justify-content-center rounded-2"
                                            style={{
                                                width: '44px',
                                                height: '44px',
                                                background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(124,58,237,0.15))',
                                                border: '1px solid rgba(0,212,255,0.2)',
                                                fontSize: '1.25rem',
                                                fontWeight: 700,
                                                color: '#00d4ff',
                                                flexShrink: 0,
                                            }}>
                                            {game.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div style={{ minWidth: 0 }}>
                                            <h6 style={{
                                                color: '#e2e8f0',
                                                fontWeight: 600,
                                                margin: 0,
                                                fontSize: '1rem',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                            }}>
                                                {game.name}
                                            </h6>
                                        </div>
                                    </div>

                                    <div className="d-flex align-items-center gap-1 mt-2" style={{ color: '#64748b', fontSize: '0.8rem' }}>
                                        <i className="bi bi-calendar3"></i>
                                        <span>{game.releaseDate}</span>
                                    </div>
                                </div>

                                <div className="px-3 py-2 d-flex justify-content-end gap-2"
                                    style={{ borderTop: '1px solid rgba(42,42,80,0.4)' }}>
                                    <Link to={`/editgame/${game.id}`}
                                        style={{
                                            background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                                            border: 'none',
                                            borderRadius: '8px',
                                            width: '36px',
                                            height: '36px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#fff',
                                            fontSize: '1rem',
                                            textDecoration: 'none',
                                            transition: 'all 0.3s ease',
                                        }}
                                        title="Edit game">
                                        <i className="bi bi-pencil"></i>
                                    </Link>
                                    <button
                                        onClick={() => setGameToDelete(game)}
                                        style={{
                                            background: 'linear-gradient(135deg, #ef4444, #ec4899)',
                                            border: 'none',
                                            borderRadius: '8px',
                                            width: '36px',
                                            height: '36px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#fff',
                                            fontSize: '0.875rem',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                        }}
                                        title="Delete game">
                                        <i className="bi bi-trash3"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {gameToDelete && (
                <DeleteGameModal game={gameToDelete} onDelete={handleDelete} />
            )}
        </div>
    );
};

export default Home;
