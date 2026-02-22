import { useState, useEffect } from 'react';
import { useDiaryData } from '../hooks/useDiaryData';
import { Save, Plus, Clock, CalendarDays, Loader2 } from 'lucide-react';
import './DiaryView.css';

const Spinner = ({ text }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
        <Loader2 size={32} className="animate-spin" />
        <p>{text}</p>
    </div>
);

export default function DiaryView() {
    const { entries, addEntry, updateEntry, loading } = useDiaryData();
    const [activeEntry, setActiveEntry] = useState(null);

    // Local state for the editor
    const [title, setTitle] = useState('');
    const [text, setText] = useState('');
    const [customDate, setCustomDate] = useState('');
    const [customTime, setCustomTime] = useState('');

    const handleNew = () => {
        setActiveEntry(null);
        setTitle('');
        setText('');

        // Default to today/now for new entries
        const now = new Date();
        setCustomDate(now.toISOString().split('T')[0]);
        setCustomTime(now.toTimeString().substring(0, 5));
    };

    const handleSelect = (entry) => {
        setActiveEntry(entry.id);
        setTitle(entry.title || '');
        setText(entry.text);

        const entryDate = new Date(entry.date);
        setCustomDate(entryDate.toISOString().split('T')[0]);
        setCustomTime(entryDate.toTimeString().substring(0, 5));
    };

    const handleSave = () => {
        if (!text.trim() && !title.trim()) return;

        if (activeEntry) {
            updateEntry(activeEntry, title, text, customDate, customTime);
        } else {
            const newEntry = addEntry(title, text, customDate, customTime);
            setActiveEntry(newEntry.id);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="diary-container flex-center">
                <Spinner text="Loading your journal..." />
            </div>
        );
    }

    return (
        <div className="diary-container animate-fade-in">
            {/* Sidebar for Entries List */}
            <div className="diary-list glass-panel">
                <div className="list-header">
                    <h3>Your Entries</h3>
                    <button className="btn-icon" onClick={handleNew} title="New Entry">
                        <Plus size={20} />
                    </button>
                </div>

                <div className="entries-scroll">
                    {entries.length === 0 ? (
                        <div className="empty-state">No entries yet. Start writing!</div>
                    ) : (
                        entries.map(entry => (
                            <div
                                key={entry.id}
                                className={`entry-card ${activeEntry === entry.id ? 'active' : ''}`}
                                onClick={() => handleSelect(entry)}
                            >
                                <div className="entry-card-header">
                                    <span className="entry-title-preview">{entry.title || 'Untitled Entry'}</span>
                                    <span className="entry-date">{formatDate(entry.date)}</span>
                                </div>
                                <p className="entry-preview">
                                    {entry.text.length > 60 ? entry.text.substring(0, 60) + '...' : entry.text}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Main Editor Area */}
            <div className="diary-editor glass-panel">
                <div className="editor-toolbar">
                    {activeEntry ? (
                        <div className="datetime-selector">
                            <div className="input-group" title="Date is set automatically">
                                <CalendarDays size={16} className="text-secondary" />
                                <input
                                    type="date"
                                    className="datetime-input"
                                    value={customDate}
                                    disabled
                                />
                            </div>
                            <div className="input-group" title="Time is set automatically">
                                <Clock size={16} className="text-secondary" />
                                <input
                                    type="time"
                                    className="datetime-input"
                                    value={customTime}
                                    disabled
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="datetime-placeholder"></div>
                    )}
                    <button className="btn-primary flex-center gap-2" onClick={handleSave}>
                        <Save size={18} />
                        <span>Save Entry</span>
                    </button>
                </div>

                <input
                    type="text"
                    className="editor-title"
                    placeholder="Entry Title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <textarea
                    className="editor-textarea"
                    placeholder="Dear Diary, I..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />

                <div className="editor-footer">
                    <Clock size={14} />
                    {activeEntry ? 'Editing previous entry' : 'Creating new entry'}
                </div>
            </div>
        </div>
    );
}
