import { useState, useEffect } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { BookA, MessageSquare, Sparkles, Sun, Moon } from 'lucide-react';
import './RootLayout.css';

export default function RootLayout() {
    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem('aura_theme');
        return saved ? saved === 'dark' : false; // Default to light iOS theme 
    });

    useEffect(() => {
        if (isDark) {
            document.body.classList.remove('light-theme');
            document.body.classList.add('dark-theme');
            localStorage.setItem('aura_theme', 'dark');
        } else {
            document.body.classList.add('light-theme');
            document.body.classList.remove('dark-theme');
            localStorage.setItem('aura_theme', 'light');
        }
    }, [isDark]);

    return (
        <div className="layout-container">
            <nav className="glass-panel sidebar">
                <div className="sidebar-header" style={{ justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Sparkles className="logo-icon" size={28} />
                        <h2>Aura</h2>
                    </div>
                    <button
                        className="btn-icon"
                        onClick={() => setIsDark(!isDark)}
                        title="Toggle Theme"
                    >
                        {isDark ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>

                <div className="nav-links">
                    <NavLink to="/diary" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
                        <BookA size={20} />
                        <span>Journal</span>
                    </NavLink>
                    <NavLink to="/chat" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
                        <MessageSquare size={20} />
                        <span>AI Companion</span>
                    </NavLink>
                    <NavLink to="/wrap" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
                        <Sparkles size={20} />
                        <span>Weekly Wrap</span>
                    </NavLink>
                </div>
            </nav>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}
