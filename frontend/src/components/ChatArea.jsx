import { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';

const SUGGESTIONS = [
    { icon: '💡', text: 'Explain quantum computing simply' },
    { icon: '📝', text: 'Help me draft a professional email' },
    { icon: '🔍', text: 'Search for latest AI news' },
    { icon: '📄', text: 'Summarize an uploaded document' },
    { icon: '🧑‍💻', text: 'Write a Python sort function' },
    { icon: '🎨', text: 'Give me creative project ideas' },
];

export default function ChatArea({ messages, isLoading, streamingContent, onSuggestionClick, onDeleteMessage }) {
    const endRef = useRef(null);
    useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, streamingContent]);

    if (messages.length === 0 && !isLoading) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 overflow-y-auto">
                <div className="text-center w-full max-w-xl animate-fade-in-up">
                    {/* Logo */}
                    <div className="relative inline-flex items-center justify-center mb-8">
                        <div className="absolute w-28 h-28 rounded-3xl bg-violet-500/15 dark:bg-violet-500/10 blur-2xl animate-float" />
                        <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-xl shadow-violet-500/25 animate-glow-pulse">
                            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                        </div>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-violet-500 via-cyan-400 to-emerald-400 bg-clip-text text-transparent mb-2">
                        How can I help you today?
                    </h2>
                    <p className="text-gray-400 dark:text-gray-500 text-sm mb-10">
                        Ask anything, upload documents, or search the web
                    </p>

                    {/* Suggestion grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 max-w-lg mx-auto">
                        {SUGGESTIONS.map((s, i) => (
                            <button key={i} onClick={() => onSuggestionClick(s.text)}
                                className="flex items-start gap-3 p-4 rounded-xl text-left
                  bg-white dark:bg-white/[0.03]
                  border border-gray-200 dark:border-gray-800
                  hover:border-violet-300 dark:hover:border-violet-500/30
                  hover:shadow-lg hover:shadow-violet-500/5
                  hover:-translate-y-0.5 active:scale-[0.98]
                  transition-all duration-200"
                                style={{ animationDelay: `${i * 60}ms`, animation: `fade-in-up 0.4s ease-out ${i * 60}ms both` }}>
                                <span className="text-lg leading-none mt-0.5">{s.icon}</span>
                                <span className="text-[13px] leading-relaxed text-gray-600 dark:text-gray-400">{s.text}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto py-4 sm:py-6">
                {messages.map(msg => <MessageBubble key={msg.id} message={msg} onDelete={onDeleteMessage} />)}
                {isLoading && streamingContent && <MessageBubble message={{ id: 'stream', role: 'assistant', content: streamingContent }} onDelete={null} />}
                {isLoading && !streamingContent && (
                    <div className="flex gap-3 sm:gap-4 px-4 sm:px-6 py-4 animate-fade-in-up">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/20">
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        </div>
                        <div className="rounded-2xl rounded-bl-md px-5 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
                            <div className="flex items-center gap-1"><span className="typing-dot bg-violet-400" /><span className="typing-dot bg-violet-400" /><span className="typing-dot bg-violet-400" /></div>
                        </div>
                    </div>
                )}
                <div ref={endRef} />
            </div>
        </div>
    );
}
