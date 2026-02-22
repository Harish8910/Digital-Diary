import { useState, useEffect } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { BookA, MessageSquare, Sparkles, Sun, Moon, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import './RootLayout.css';

export default function RootLayout() {
    const { signOut } = useAuth();

    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem('aura_theme');
        if (saved) return saved === 'dark';
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    // Listen for system theme changes
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = (e) => {
            // Only auto-switch if the user hasn't manually set a preference
            if (!localStorage.getItem('aura_theme')) {
                setIsDark(e.matches);
            }
        };

        // Use modern addEventListener if available, fallback for older browsers
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', handleChange);
            return () => mediaQuery.removeEventListener('change', handleChange);
        } else if (mediaQuery.addListener) {
            mediaQuery.addListener(handleChange);
            return () => mediaQuery.removeListener(handleChange);
        }
    }, []);

    // Apply the theme classes to the body
    useEffect(() => {
        if (isDark) {
            document.body.classList.remove('light-theme');
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.add('light-theme');
            document.body.classList.remove('dark-theme');
        }
    }, [isDark]);

    const toggleTheme = () => {
        const newIsDark = !isDark;
        setIsDark(newIsDark);
        localStorage.setItem('aura_theme', newIsDark ? 'dark' : 'light');
    };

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
                        onClick={toggleTheme}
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

                <div style={{ marginTop: 'auto', padding: '1rem' }}>
                    <button className="nav-item" onClick={signOut} style={{ width: '100%', color: 'var(--text-secondary)' }}>
                        <LogOut size={20} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </nav>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}
