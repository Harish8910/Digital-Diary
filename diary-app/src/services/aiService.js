import { GoogleGenAI } from '@google/genai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export async function askMockAI(userMessage, contextEntries = []) {
    if (!API_KEY || API_KEY === 'your_google_api_key_here') {
        return "Error: Please add your API key to the .env.local file in the root directory.";
    }

    // Build the context from recent entries (up to 10 entries)
    const recentEntries = contextEntries.slice(0, 10);
    let contextText = recentEntries.map(e => `[${new Date(e.date).toLocaleDateString()}]\nEntry: ${e.text}`).join('\n\n');

    const systemPrompt = `You are Aura, an empathetic and insightful AI companion for a personal diary app. 
You have access to the user's recent diary entries to provide personalized and meaningful conversation.
Here is the user's recent diary history:\n${contextText}\n\n
Respond naturally and supportively. Don't mention that you are an AI or reading their entries explicitly unless asked.`;

    try {
        if (API_KEY.startsWith('sk-or-')) {
            const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "google/gemini-2.5-flash",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userMessage }
                    ]
                })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error?.message || "OpenRouter Error");
            return data.choices[0].message.content;
        } else {
            const ai = new GoogleGenAI({ apiKey: API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: userMessage,
                config: {
                    systemInstruction: systemPrompt
                }
            });

            return response.text;
        }
    } catch (error) {
        console.error("AI Error:", error);
        return "I'm having trouble connecting right now. Please check your API key and connection.";
    }
}

export async function generateWeeklyWrapMock(entries) {
    if (!API_KEY || API_KEY === 'your_google_api_key_here') {
        return {
            summary: "Please add your API key to see your weekly wrap.",
            dominantEmotion: 'neutral',
            highlights: []
        };
    }

    // Filter entries from the last 7 days
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const weekEntries = entries.filter(e => new Date(e.date) >= weekAgo);

    if (weekEntries.length === 0) {
        return {
            summary: "You haven't written anything this week. Let's start capturing your thoughts!",
            dominantEmotion: 'neutral',
            highlights: []
        };
    }

    const contextText = weekEntries.map(e => `[${new Date(e.date).toLocaleDateString()}]\nEntry: ${e.text}`).join('\n\n');

    const systemPrompt = `You are Aura, an empathetic AI that summarizes the user's weekly diary entries into a beautiful "Weekly Wrap".
Analyze the provided entries from the past 7 days and generate a JSON response strictly adhering to the following structure:
{
  "summary": "A 2-3 sentence empathetic reflection on their week's thoughts and emotions.",
  "dominantEmotion": "A single word capturing the primary mood of the week (e.g., reflective, joyful, stressed, mixed).",
  "highlights": [
    "A one-sentence highlight or key theme from the week.",
    "Another brief highlight."
  ]
}

Here are the user's entries for the week:\n${contextText}`;

    try {
        if (API_KEY.startsWith('sk-or-')) {
            const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "google/gemini-2.5-flash",
                    messages: [
                        { role: "user", content: systemPrompt }
                    ],
                    response_format: { type: "json_object" }
                })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error?.message || "OpenRouter Error");

            let content = data.choices[0].message.content;
            content = content.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(content);
        } else {
            const ai = new GoogleGenAI({ apiKey: API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: systemPrompt,
                config: {
                    responseMimeType: 'application/json'
                }
            });

            return JSON.parse(response.text);
        }
    } catch (error) {
        console.error("AI Error generating wrap:", error);
        return {
            summary: "There was an error generating your weekly wrap from the API.",
            dominantEmotion: 'error',
            highlights: ["Please check your API key and connection."]
        };
    }
}
