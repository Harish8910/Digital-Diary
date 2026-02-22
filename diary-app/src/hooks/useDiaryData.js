import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

export function useDiaryData() {
    const { user } = useAuth();
    const [entries, setEntries] = useState([]);
    const [chatHistory, setChatHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        if (!user) {
            setTimeout(() => {
                if (isMounted) {
                    setEntries([]);
                    setChatHistory([]);
                    setLoading(false);
                }
            }, 0);
            return;
        }

        const fetchData = async () => {
            setLoading(true);

            // Fetch Entries
            const { data: entriesData, error: entriesError } = await supabase
                .from('entries')
                .select('*')
                .eq('user_id', user.id)
                .order('date', { ascending: false });

            if (!entriesError && entriesData) {
                setEntries(entriesData);
            }

            // Fetch Chat History
            const { data: chatData, error: chatError } = await supabase
                .from('chat_history')
                .select('*')
                .eq('user_id', user.id)
                .order('timestamp', { ascending: true });

            if (!chatError && chatData) {
                setChatHistory(chatData);
            }

            if (isMounted) {
                setLoading(false);
            }
        };

        fetchData();

        return () => {
            isMounted = false;
        };
    }, [user]);

    const addEntry = async (title, text, customDate, customTime) => {
        if (!user) return null;

        let entryDate = new Date();
        if (customDate) {
            const timeStr = customTime || '12:00';
            entryDate = new Date(`${customDate}T${timeStr}`);
        }

        const newEntry = {
            user_id: user.id,
            date: entryDate.toISOString(),
            title: title || 'Untitled Entry',
            text
        };

        const { data, error } = await supabase
            .from('entries')
            .insert([newEntry])
            .select()
            .single();

        if (error) {
            console.error("Error adding entry:", error);
            return null;
        }

        setEntries(prev => [data, ...prev].sort((a, b) => new Date(b.date) - new Date(a.date)));
        return data;
    };

    const updateEntry = async (id, title, text, customDate, customTime) => {
        if (!user) return;

        let entryDateStr = null;
        if (customDate) {
            const timeStr = customTime || '12:00';
            entryDateStr = new Date(`${customDate}T${timeStr}`).toISOString();
        }

        const existingEntry = entries.find(e => e.id === id);
        if (!existingEntry) return;

        const updates = {
            title: title || 'Untitled Entry',
            text,
            date: entryDateStr || existingEntry.date,
            lastEdited: new Date().toISOString()
        };

        const { error } = await supabase
            .from('entries')
            .update(updates)
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) {
            console.error("Error updating entry:", error);
            return;
        }

        setEntries(prev => prev.map(entry => {
            if (entry.id === id) {
                return { ...entry, ...updates };
            }
            return entry;
        }).sort((a, b) => new Date(b.date) - new Date(a.date)));
    };

    const deleteEntry = async (id) => {
        if (!user) return;

        const { error } = await supabase
            .from('entries')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) {
            console.error("Error deleting entry:", error);
            return;
        }

        setEntries(prev => prev.filter(entry => entry.id !== id));
    };

    const addChatMessage = async (role, text) => {
        if (!user) return null;

        const newMessage = {
            user_id: user.id,
            timestamp: new Date().toISOString(),
            role, // 'user' | 'assistant'
            text
        };

        // Optimistic UI update
        setChatHistory(prev => [...prev, newMessage]);

        const { error } = await supabase
            .from('chat_history')
            .insert([newMessage]);

        if (error) {
            console.error("Error saving chat message:", error);
        }

        return newMessage;
    };

    const clearChat = async () => {
        if (!user) return;

        const { error } = await supabase
            .from('chat_history')
            .delete()
            .eq('user_id', user.id);

        if (error) {
            console.error("Error clearing chat:", error);
            return;
        }

        setChatHistory([]);
    };

    return {
        entries,
        addEntry,
        updateEntry,
        deleteEntry,
        chatHistory,
        addChatMessage,
        clearChat,
        loading
    };
}
