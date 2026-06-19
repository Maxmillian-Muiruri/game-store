import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import GamesClient from '../clients/GamesClient';
import GenresClient from '../clients/GenresClient';
import { GameDetails } from '../models/GameDetails';
import { Genre } from '../models/Genre';
import { useToast } from '../components/ToastContainer';

const EditGame: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [game, setGame] = useState<GameDetails | null>(null);
    const [genres, setGenres] = useState<Genre[] | null>(null);
    const [title, setTitle] = useState<string>('');
    const [loadingErrorList, setLoadingErrorList] = useState<string[]>([]);
    const [errorList, setErrorList] = useState<string[]>([]);
    const genresClient = new GenresClient();
    const defaultImageUri = 'https://placehold.co/100';
    const { showToast } = useToast();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const gamesClient = new GamesClient();

                if (id) {
                    const gameData = await gamesClient.getGameAsync(id);
                    setGame(gameData);
                    setTitle(`Edit ${gameData.name}`);
                } else {
                    setGame({
                        id: '',
                        name: '',
                        genreId: null,
                        price: 0,
                        releaseDate: new Date().toISOString().split('T')[0],
                        description: '',
                        imageUri: defaultImageUri,
                    });
                    setTitle('New Game');
                }

                const genresData = await genresClient.getGenresAsync();
                setGenres(genresData);
            } catch (error: unknown) {
                if (error instanceof Error) {
                    setLoadingErrorList([error.message]);
                } else {
                    setLoadingErrorList(['An unknown error occurred']);
                }
            }
        };
        fetchData();
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!game) return;

        setErrorList([]);

        const gamesClient = new GamesClient();

        let result;
        if (!id) {
            result = await gamesClient.addGameAsync(game);
        } else {
            game.id = id;
            result = await gamesClient.updateGameAsync(game);
        }

        if (result.succeeded) {
            showToast('success', id ? 'Game updated successfully' : 'Game created successfully');
            navigate('/');
        } else {
            setErrorList(result.errors);
            showToast('error', 'Failed to save game');
        }
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = event.target;
        setGame((prevGame) => ({
            ...prevGame!,
            [name]: name === 'price' ? parseFloat(value) : value,
        }));
    };

    const inputStyle: React.CSSProperties = {
        background: '#151530',
        borderStyle: 'solid',
        borderWidth: '1px',
        borderColor: '#2a2a50',
        borderRadius: '8px',
        color: '#e2e8f0',
        padding: '0.65rem 0.85rem',
        fontSize: '0.9rem',
        width: '100%',
        outline: 'none',
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
    };

    if (loadingErrorList.length > 0) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
                <div>
                    {loadingErrorList.map((error, index) => (
                        <div key={index} className="p-4 rounded-3" style={{
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            color: '#fca5a5',
                        }}>
                            <i className="bi bi-exclamation-triangle me-2"></i>
                            <em>{error}</em>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (!genres || !game) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
                <div className="spinner-border" style={{ color: '#00d4ff', width: '3rem', height: '3rem' }} role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-lg-8 col-xl-7">
                <div className="p-4 p-md-5" style={{
                    background: 'linear-gradient(145deg, #1a1a35, #1e1e3a)',
                    border: '1px solid rgba(42,42,80,0.6)',
                    borderRadius: '16px',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                }}>
                    <div className="d-flex align-items-center gap-3 mb-4 pb-3"
                        style={{ borderBottom: '1px solid rgba(42,42,80,0.6)' }}>
                        <div className="d-flex align-items-center justify-content-center rounded-2"
                            style={{
                                width: '48px',
                                height: '48px',
                                background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(124,58,237,0.15))',
                                border: '1px solid rgba(0,212,255,0.2)',
                            }}>
                            <i className="bi bi-joystick" style={{ color: '#00d4ff', fontSize: '1.4rem' }}></i>
                        </div>
                        <div>
                            <h4 style={{ color: '#e2e8f0', fontWeight: 700, margin: 0 }}>{title}</h4>
                            <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '2px 0 0 0' }}>
                                {id ? 'Update the game details below' : 'Fill in the details for your new game'}
                            </p>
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

                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-12">
                                <label htmlFor="name" style={{
                                    color: '#94a3b8',
                                    fontWeight: 500,
                                    fontSize: '0.85rem',
                                    marginBottom: '0.35rem',
                                    display: 'block',
                                }}>Game Name</label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={game.name}
                                    onChange={handleInputChange}
                                    style={inputStyle}
                                    placeholder="Enter game name"
                                    onFocus={(e) => { e.currentTarget.style.borderColor = '#00d4ff'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.15)' }}
                                    onBlur={(e) => { e.currentTarget.style.borderColor = '#2a2a50'; e.currentTarget.style.boxShadow = 'none' }}
                                    required
                                />
                            </div>

                            <div className="col-12 col-md-6">
                                <label htmlFor="genre" style={{
                                    color: '#94a3b8',
                                    fontWeight: 500,
                                    fontSize: '0.85rem',
                                    marginBottom: '0.35rem',
                                    display: 'block',
                                }}>Genre</label>
                                <select
                                    id="genre"
                                    name="genreId"
                                    value={game.genreId || ''}
                                    onChange={handleInputChange}
                                    style={{
                                        ...inputStyle,
                                        cursor: 'pointer',
                                        appearance: 'none',
                                        backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 fill=%27%2364748b%27 viewBox=%270 0 16 16%27%3E%3Cpath d=%27M8 11L3 6h10z%27/%3E%3C/svg%3E")',
                                        backgroundRepeat: 'no-repeat',
                                        backgroundPosition: 'right 0.75rem center',
                                        paddingRight: '2.2rem',
                                    }}
                                    onFocus={(e) => { e.currentTarget.style.borderColor = '#00d4ff'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.15)' }}
                                    onBlur={(e) => { e.currentTarget.style.borderColor = '#2a2a50'; e.currentTarget.style.boxShadow = 'none' }}
                                    required>
                                    <option value="" style={{ background: '#151530', color: '#94a3b8' }}>Select genre</option>
                                    {genres.map((genre) => (
                                        <option key={genre.id} value={genre.id} style={{ background: '#151530', color: '#e2e8f0' }}>
                                            {genre.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-12 col-md-3">
                                <label htmlFor="price" style={{
                                    color: '#94a3b8',
                                    fontWeight: 500,
                                    fontSize: '0.85rem',
                                    marginBottom: '0.35rem',
                                    display: 'block',
                                }}>Price ($)</label>
                                <input
                                    id="price"
                                    name="price"
                                    type="number"
                                    value={game.price}
                                    onChange={handleInputChange}
                                    style={inputStyle}
                                    placeholder="0.00"
                                    onFocus={(e) => { e.currentTarget.style.borderColor = '#00d4ff'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.15)' }}
                                    onBlur={(e) => { e.currentTarget.style.borderColor = '#2a2a50'; e.currentTarget.style.boxShadow = 'none' }}
                                    required
                                    min="1"
                                    max="100"
                                    step="0.01"
                                />
                            </div>

                            <div className="col-12 col-md-3">
                                <label htmlFor="releaseDate" style={{
                                    color: '#94a3b8',
                                    fontWeight: 500,
                                    fontSize: '0.85rem',
                                    marginBottom: '0.35rem',
                                    display: 'block',
                                }}>Release Date</label>
                                <input
                                    id="releaseDate"
                                    name="releaseDate"
                                    type="date"
                                    value={game.releaseDate}
                                    onChange={handleInputChange}
                                    style={{
                                        ...inputStyle,
                                        colorScheme: 'dark',
                                    }}
                                    onFocus={(e) => { e.currentTarget.style.borderColor = '#00d4ff'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.15)' }}
                                    onBlur={(e) => { e.currentTarget.style.borderColor = '#2a2a50'; e.currentTarget.style.boxShadow = 'none' }}
                                    required
                                />
                            </div>
                        </div>

                        <div className="d-flex gap-2 mt-4 pt-3"
                            style={{ borderTop: '1px solid rgba(42,42,80,0.6)' }}>
                            <button type="submit"
                                style={{
                                    background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                                    border: 'none',
                                    borderRadius: '10px',
                                    padding: '0.65rem 2rem',
                                    fontWeight: 600,
                                    color: '#fff',
                                    fontSize: '0.9rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,212,255,0.3)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                                onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none' }}>
                                <i className="bi bi-check-lg me-1"></i> Save Game
                            </button>
                            <button type="button"
                                onClick={() => navigate('/')}
                                style={{
                                    background: 'transparent',
                                    border: '1px solid rgba(42,42,80,0.8)',
                                    borderRadius: '10px',
                                    padding: '0.65rem 2rem',
                                    fontWeight: 500,
                                    color: '#94a3b8',
                                    fontSize: '0.9rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(42,42,80,0.3)'; e.currentTarget.style.color = '#e2e8f0' }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' }}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditGame;
