import { useState, useEffect } from 'react';

const STORAGE_KEY_ENTRIES = 'aura_diary_entries';
const STORAGE_KEY_CHAT = 'aura_chat_history';

export function useDiaryData() {
    const [entries, setEntries] = useState(() => {
        const saved = localStorage.getItem(STORAGE_KEY_ENTRIES);
        return saved ? JSON.parse(saved) : [];
    });

    const [chatHistory, setChatHistory] = useState(() => {
        const saved = localStorage.getItem(STORAGE_KEY_CHAT);
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(entries));
    }, [entries]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_CHAT, JSON.stringify(chatHistory));
    }, [chatHistory]);

    const addEntry = (title, text, customDate, customTime) => {
        let entryDate = new Date();
        if (customDate) {
            const timeStr = customTime || '12:00';
            entryDate = new Date(`${customDate}T${timeStr}`);
        }

        const newEntry = {
            id: Date.now().toString(),
            date: entryDate.toISOString(),
            title: title || 'Untitled Entry',
            text
            // Removed emotion field as requested
        };
        setEntries(prev => [newEntry, ...prev]);
        return newEntry;
    };

    const updateEntry = (id, title, text, customDate, customTime) => {
        let entryDateStr = null;
        if (customDate) {
            const timeStr = customTime || '12:00';
            entryDateStr = new Date(`${customDate}T${timeStr}`).toISOString();
        }

        setEntries(prev => prev.map(entry => {
            if (entry.id === id) {
                return {
                    ...entry,
                    title: title || 'Untitled Entry',
                    text,
                    date: entryDateStr || entry.date,
                    lastEdited: new Date().toISOString()
                };
            }
            return entry;
        }));
    };

    const deleteEntry = (id) => {
        setEntries(prev => prev.filter(entry => entry.id !== id));
    };

    const addChatMessage = (role, text) => {
        const newMessage = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            role, // 'user' | 'assistant'
            text
        };
        setChatHistory(prev => [...prev, newMessage]);
        return newMessage;
    };

    const clearChat = () => {
        setChatHistory([]);
    };

    return {
        entries,
        addEntry,
        updateEntry,
        deleteEntry,
        chatHistory,
        addChatMessage,
        clearChat
    };
}
