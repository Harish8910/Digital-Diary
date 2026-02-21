import { useState, useEffect } from 'react';
import { useDiaryData } from '../hooks/useDiaryData';
import { generateWeeklyWrapMock } from '../services/aiService';
import { Sparkles, Activity, CalendarDays, Heart } from 'lucide-react';
import './WrapView.css';

export default function WrapView() {
    const { entries } = useDiaryData();
    const [wrapData, setWrapData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchWrap = async () => {
            setIsLoading(true);
            const data = await generateWeeklyWrapMock(entries);
            if (isMounted) {
                setWrapData(data);
                setIsLoading(false);
            }
        };
        fetchWrap();
        return () => { isMounted = false; };
    }, [entries]);

    if (isLoading) {
        return (
            <div className="wrap-loading">
                <Sparkles size={48} className="text-accent animate-pulse" />
                <h2 className="mt-4">Analyzing your week...</h2>
                <p className="text-secondary">Aura is reading your recent entries</p>
            </div>
        );
    }

    return (
        <div className="wrap-container animate-fade-in">
            <div className="wrap-header glass-panel">
                <div className="flex-center gap-2 mb-2">
                    <CalendarDays size={24} className="text-accent" />
                    <h1>Your Weekly Wrap</h1>
                </div>
                <p className="text-secondary">A reflection on your journey over the past 7 days.</p>
            </div>

            <div className="wrap-grid">
                {/* Main Summary Card */}
                <div className="wrap-card span-2 glass-panel animate-slide-up" style={{ animationDelay: '0.1s' }}>
                    <div className="card-header">
                        <Sparkles size={20} className="text-accent" />
                        <h3>Aura's Summary</h3>
                    </div>
                    <p className="summary-text">{wrapData?.summary}</p>
                </div>

                {/* Emotion Stats Card */}
                <div className="wrap-card glass-panel flex-center flex-col animate-slide-up" style={{ animationDelay: '0.2s' }}>
                    <div className="metric-icon">
                        <Heart size={32} />
                    </div>
                    <h4 className="mt-4 text-secondary text-sm uppercase tracking-wider">Dominant Vibe</h4>
                    <h2 className="capitalize text-gradient">{wrapData?.dominantEmotion || 'Neutral'}</h2>
                </div>

                {/* Highlights List */}
                <div className="wrap-card span-3 glass-panel flex-center flex-col animate-slide-up" style={{ animationDelay: '0.3s' }}>
                    <div className="card-header">
                        <Activity size={20} className="text-success" />
                        <h3>Key Moments</h3>
                    </div>
                    <ul className="highlights-list">
                        {wrapData?.highlights?.map((highlight, idx) => (
                            <li key={idx}>
                                <div className="bullet"></div>
                                <span>{highlight}</span>
                            </li>
                        ))}
                        {(!wrapData?.highlights || wrapData.highlights.length === 0) && (
                            <li className="text-secondary italic">Keep writing to see your highlights here!</li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
}
