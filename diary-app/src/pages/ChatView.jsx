import { useState, useRef, useEffect } from 'react';
import { useDiaryData } from '../hooks/useDiaryData';
import { askMockAI } from '../services/aiService';
import { Send, Sparkles, User, RefreshCw, Loader2 } from 'lucide-react';
import './ChatView.css';

const Spinner = ({ text }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
        <Loader2 size={32} className="animate-spin" />
        <p>{text}</p>
    </div>
);

export default function ChatView() {
    const { chatHistory, addChatMessage, entries, clearChat, loading } = useDiaryData();
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatHistory, isTyping]);

    if (loading) {
        return (
            <div className="chat-container flex-center">
                <Spinner text="Loading your companion..." />
            </div>
        );
    }

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isTyping) return;

        const userMsg = input.trim();
        setInput('');
        addChatMessage('user', userMsg);

        setIsTyping(true);

        // Simulate AI response based on context (the diary entries)
        const reply = await askMockAI(userMsg, entries);

        setIsTyping(false);
        addChatMessage('assistant', reply);
    };

    return (
        <div className="chat-container animate-fade-in">
            <div className="chat-main glass-panel">

                <div className="chat-header">
                    <div className="flex-center gap-2">
                        <Sparkles size={24} />
                        <h2>Chat with Aura</h2>
                    </div>
                    <button className="btn-icon" onClick={clearChat} title="Clear Chat">
                        <RefreshCw size={18} />
                    </button>
                </div>

                <div className="chat-messages">
                    {chatHistory.length === 0 ? (
                        <div className="chat-empty">
                            <Sparkles size={48} className="text-secondary opacity-50 mb-4" />
                            <h3>Hello, I'm Aura</h3>
                            <p>I know about your recent diary entries, and I'm here to talk.</p>
                            <p className="hint">Try asking: "What did I write about recently?"</p>
                        </div>
                    ) : (
                        chatHistory.map(msg => (
                            <div key={msg.id} className={`message-wrapper ${msg.role}`}>
                                <div className="message-avatar">
                                    {msg.role === 'assistant' ? <Sparkles size={16} /> : <User size={16} />}
                                </div>
                                <div className="message-bubble">
                                    {msg.text}
                                </div>
                            </div>
                        ))
                    )}

                    {isTyping && (
                        <div className="message-wrapper assistant">
                            <div className="message-avatar">
                                <Sparkles size={16} />
                            </div>
                            <div className="message-bubble typing-indicator">
                                <span></span><span></span><span></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form className="chat-input-area" onSubmit={handleSend}>
                    <input
                        type="text"
                        className="chat-input"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type your message..."
                        disabled={isTyping}
                    />
                    <button
                        type="submit"
                        className="btn-send"
                        disabled={!input.trim() || isTyping}
                    >
                        <Send size={20} />
                    </button>
                </form>

            </div>
        </div>
    );
}
