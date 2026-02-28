import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar({ conversations, activeId, onSelect, onCreate, onDelete, onOpenProfile, onClose }) {
    const { user } = useAuth();
    const { isDark, toggle } = useTheme();
    const [hoverId, setHoverId] = useState(null);

    const grouped = (() => {
        const now = new Date(), yd = new Date(now); yd.setDate(yd.getDate() - 1);
        const wk = new Date(now); wk.setDate(wk.getDate() - 7);
        const g = { Today: [], Yesterday: [], 'This Week': [], Earlier: [] };
        conversations.forEach(c => {
            const d = new Date(c.created_at);
            if (d.toDateString() === now.toDateString()) g.Today.push(c);
            else if (d.toDateString() === yd.toDateString()) g.Yesterday.push(c);
            else if (d > wk) g['This Week'].push(c);
            else g.Earlier.push(c);
        });
        return g;
    })();

    return (
        <div className="flex flex-col h-full w-72 bg-white dark:bg-[#0f0f1a] border-r border-gray-200 dark:border-gray-800/60 transition-colors">

            {/* ── HEADER ── */}
            <div className="px-5 pt-5 pb-3 space-y-4 shrink-0">
                <div className="flex items-center justify-between">
                    <h2 className="text-[11px] font-extrabold tracking-[0.2em] text-violet-500 uppercase">Chats</h2>
                    <div className="flex items-center gap-1">
                        <button onClick={toggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors" title="Toggle theme">
                            {isDark
                                ? <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                : <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>}
                        </button>
                        <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors lg:hidden">
                            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>

                <button onClick={onCreate}
                    className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold
            bg-gradient-to-r from-violet-500 to-indigo-600 text-white
            shadow-lg shadow-violet-500/20 hover:shadow-violet-500/35
            hover:scale-[1.02] active:scale-[0.98] transition-all duration-200">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                    New Chat
                </button>
            </div>

            {/* ── CONVERSATION LIST ── */}
            <div className="flex-1 overflow-y-auto px-3 py-2">
                {Object.entries(grouped).map(([label, items]) => items.length > 0 && (
                    <div key={label} className="mb-5">
                        <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-gray-400 dark:text-gray-500 px-3 mb-2">{label}</p>
                        <div className="space-y-1">
                            {items.map(c => (
                                <button key={c.id}
                                    onMouseEnter={() => setHoverId(c.id)} onMouseLeave={() => setHoverId(null)}
                                    onClick={() => onSelect(c.id)}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 group/item
                    ${activeId === c.id
                                            ? 'bg-violet-50 dark:bg-violet-500/10 border border-violet-200/80 dark:border-violet-500/20'
                                            : 'border border-transparent hover:bg-gray-50 dark:hover:bg-white/[0.03]'}`}>
                                    <svg className={`w-4 h-4 shrink-0 ${activeId === c.id ? 'text-violet-500' : 'text-gray-400 dark:text-gray-600'}`}
                                        fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    <span className={`flex-1 text-[13px] truncate ${activeId === c.id ? 'text-violet-700 dark:text-violet-300 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                                        {c.title}
                                    </span>
                                    {(hoverId === c.id || activeId === c.id) && (
                                        <button onClick={e => { e.stopPropagation(); onDelete(c.id); }}
                                            className="p-1 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors shrink-0">
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
                {conversations.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <svg className="w-10 h-10 text-gray-300 dark:text-gray-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                        <p className="text-xs text-gray-400 dark:text-gray-600">No chats yet</p>
                    </div>
                )}
            </div>

            {/* ── USER CARD ── */}
            <div className="px-4 py-4 border-t border-gray-200/80 dark:border-gray-800/60 shrink-0">
                <button onClick={onOpenProfile}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-all group">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow shadow-violet-500/20 shrink-0">
                        {user?.username?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate leading-tight">{user?.username || 'User'}</p>
                        <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate leading-tight mt-0.5">{user?.email}</p>
                    </div>
                    <svg className="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-gray-400 dark:group-hover:text-gray-400 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
            </div>
        </div>
    );
}
