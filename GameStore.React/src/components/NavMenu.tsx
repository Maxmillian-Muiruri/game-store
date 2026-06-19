import React from 'react';
import { NavLink } from 'react-router-dom';

const NavMenu: React.FC = () => {
    return (
        <nav className="navbar navbar-expand-lg" style={{
            background: 'rgba(10, 10, 26, 0.85)',
            backdropFilter: 'blur(16px)',
            borderBottom: '1px solid rgba(42, 42, 80, 0.6)',
            boxShadow: '0 1px 0 rgba(0, 212, 255, 0.08), 0 4px 24px rgba(0, 0, 0, 0.3)',
            padding: '0.75rem 0',
        }}>
            <div className="container">
                <NavLink className="navbar-brand mb-0 h1" to="/"
                    style={{
                        background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontWeight: 800,
                        fontSize: '1.5rem',
                        letterSpacing: '-0.5px',
                    }}>
                    <i className="bi bi-controller me-2" style={{ WebkitTextFillColor: '#00d4ff' }}></i>
                    Game Store
                </NavLink>

                <button className="navbar-toggler" type="button" data-bs-toggle="collapse"
                    data-bs-target="#navbarSupportedContent"
                    aria-controls="navbarSupportedContent" aria-expanded="false"
                    aria-label="Toggle navigation"
                    style={{ borderColor: 'rgba(255,255,255,0.15)' }}>
                    <span className="navbar-toggler-icon"
                        style={{ filter: 'invert(1) brightness(0.8)' }}></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0"></ul>
                </div>
            </div>
        </nav>
    );
};

export default NavMenu;
