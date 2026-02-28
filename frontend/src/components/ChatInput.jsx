import { useState, useRef, useEffect } from 'react';

export default function ChatInput({ onSend, onUploadClick, isLoading, webSearch, onToggleWebSearch }) {
    const [input, setInput] = useState('');
    const ref = useRef(null);

    useEffect(() => {
        if (ref.current) { ref.current.style.height = 'auto'; ref.current.style.height = Math.min(ref.current.scrollHeight, 160) + 'px'; }
    }, [input]);

    const submit = (e) => { e?.preventDefault(); if (!input.trim() || isLoading) return; onSend(input.trim()); setInput(''); };
    const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } };

    return (
        <div className="shrink-0 border-t border-gray-200 dark:border-gray-800/60 bg-white dark:bg-[#0f0f1a] px-4 sm:px-6 py-3 sm:py-4 transition-colors">
            <div className="max-w-3xl mx-auto">
                <form onSubmit={submit}>
                    <div className="flex items-end gap-1.5 sm:gap-2 p-2 rounded-2xl
            bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-gray-700/50
            focus-within:border-violet-400 dark:focus-within:border-violet-500/50
            focus-within:ring-4 focus-within:ring-violet-500/10
            transition-all duration-200">

                        {/* Upload */}
                        <button type="button" onClick={onUploadClick} title="Attach file"
                            className="p-2.5 rounded-xl text-gray-400 hover:text-violet-500 hover:bg-gray-100 dark:hover:bg-white/[0.05] transition-colors shrink-0">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                        </button>

                        {/* Web search toggle */}
                        <button type="button" onClick={onToggleWebSearch} title={webSearch ? 'Web search ON' : 'Web search OFF'}
                            className={`p-2.5 rounded-xl transition-all duration-200 shrink-0 ${webSearch
                                    ? 'text-cyan-500 bg-cyan-50 dark:bg-cyan-500/10 ring-1 ring-cyan-200 dark:ring-cyan-500/30 shadow-sm shadow-cyan-500/10'
                                    : 'text-gray-400 hover:text-cyan-500 hover:bg-gray-100 dark:hover:bg-white/[0.05]'}`}>
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                        </button>

                        {/* Input */}
                        <textarea ref={ref} value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKey}
                            placeholder="Ask anything..." rows={1} disabled={isLoading}
                            className="flex-1 bg-transparent text-sm resize-none py-2.5 px-2 max-h-40
                text-gray-800 dark:text-gray-100
                placeholder-gray-400 dark:placeholder-gray-500
                focus:outline-none" />

                        {/* Send */}
                        <button type="submit" disabled={!input.trim() || isLoading}
                            className={`p-2.5 rounded-xl shrink-0 transition-all duration-200 ${input.trim() && !isLoading
                                    ? 'bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-105 active:scale-95'
                                    : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'}`}>
                            {isLoading
                                ? <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                                : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>}
                        </button>
                    </div>
                </form>

                {/* Status bar */}
                <div className="flex items-center justify-center gap-3 mt-2 flex-wrap">
                    {webSearch && (
                        <span className="text-[11px] flex items-center gap-1.5 px-2.5 py-1 rounded-full text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-500/10 ring-1 ring-cyan-200/80 dark:ring-cyan-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" /> Web Search
                        </span>
                    )}
                    <span className="text-[11px] text-gray-400 dark:text-gray-600">Shift+Enter for new line</span>
                </div>
            </div>
        </div>
    );
}
