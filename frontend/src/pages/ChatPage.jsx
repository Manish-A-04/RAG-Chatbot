import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosInstance';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import ChatInput from '../components/ChatInput';
import FileUploadModal from '../components/FileUploadModal';
import ProfileModal from '../components/ProfileModal';

export default function ChatPage() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [activeConvoId, setActiveConvoId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [streamingContent, setStreamingContent] = useState('');
    const [webSearch, setWebSearch] = useState(false);
    const [showUpload, setShowUpload] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const fetchConversations = useCallback(async () => {
        try { const r = await api.get('/conversations'); setConversations(r.data); } catch (e) { console.error(e); }
    }, []);

    useEffect(() => { fetchConversations(); }, [fetchConversations]);

    useEffect(() => {
        if (!activeConvoId) { setMessages([]); return; }
        (async () => { try { const r = await api.get(`/conversations/${activeConvoId}`); setMessages(r.data.messages || []); } catch (e) { console.error(e); } })();
    }, [activeConvoId]);

    const createConvo = async () => {
        try { const r = await api.post('/conversations', { title: 'New Chat' }); setConversations(p => [r.data, ...p]); setActiveConvoId(r.data.id); setMessages([]); } catch (e) { console.error(e); }
    };
    const deleteConvo = async (id) => {
        try { await api.delete(`/conversations/${id}`); setConversations(p => p.filter(c => c.id !== id)); if (activeConvoId === id) { setActiveConvoId(null); setMessages([]); } } catch (e) { console.error(e); }
    };
    const deleteMessage = async (mid) => {
        if (!activeConvoId) return;
        try { await api.delete(`/conversations/${activeConvoId}/messages/${mid}`); setMessages(p => p.filter(m => m.id !== mid)); } catch (e) { console.error(e); }
    };

    const sendMessage = async (text) => {
        if (!text.trim() || isLoading) return;
        let cid = activeConvoId;
        if (!cid) {
            try { const r = await api.post('/conversations', { title: 'New Chat' }); cid = r.data.id; setConversations(p => [r.data, ...p]); setActiveConvoId(cid); } catch (e) { console.error(e); return; }
        }
        setIsLoading(true); setStreamingContent('');

        // Track IDs we've already added to prevent duplicates
        const addedIds = new Set(messages.map(m => m.id));

        try {
            const token = localStorage.getItem('token');
            const resp = await fetch(`/api/conversations/${cid}/chat`, {
                method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ message: text, web_search: webSearch, max_tokens: user?.max_tokens || null }),
            });
            const reader = resp.body.getReader(); const dec = new TextDecoder();
            let buf = '', full = '';
            let currentSources = [];
            while (true) {
                const { done, value } = await reader.read(); if (done) break;
                buf += dec.decode(value, { stream: true }); const lines = buf.split('\n'); buf = lines.pop() || '';
                for (const ln of lines) {
                    if (!ln.startsWith('data: ')) continue;
                    try {
                        const d = JSON.parse(ln.slice(6));
                        if (d.type === 'user_message') {
                            // Only add if not already in messages list (prevents duplicates)
                            if (!addedIds.has(d.message.id)) {
                                addedIds.add(d.message.id);
                                setMessages(p => [...p, d.message]);
                            }
                        }
                        else if (d.type === 'sources') { currentSources = d.sources; }
                        else if (d.type === 'token') { full += d.content; setStreamingContent(full); }
                        else if (d.type === 'done') {
                            // Attach sources to the assistant message
                            const msgWithSources = { ...d.message, sources: currentSources };
                            if (!addedIds.has(d.message.id)) {
                                addedIds.add(d.message.id);
                                setMessages(p => [...p, msgWithSources]);
                            }
                            setStreamingContent('');
                        }
                    } catch { }
                }
            }
        } catch (e) { console.error(e); }
        finally { setIsLoading(false); setStreamingContent(''); fetchConversations(); }
    };

    return (
        <div className="h-screen flex bg-gray-50 dark:bg-[#0a0a14] transition-colors overflow-hidden">

            {/* ── DESKTOP SIDEBAR ── */}
            <div className="hidden lg:flex shrink-0 h-full">
                <Sidebar conversations={conversations} activeId={activeConvoId}
                    onSelect={id => setActiveConvoId(id)} onCreate={createConvo} onDelete={deleteConvo}
                    onOpenProfile={() => setShowProfile(true)} onClose={() => { }} />
            </div>

            {/* ── MOBILE SIDEBAR ── */}
            {sidebarOpen && (
                <>
                    <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
                    <div className="fixed inset-y-0 left-0 z-50 lg:hidden animate-slide-left shadow-2xl">
                        <Sidebar conversations={conversations} activeId={activeConvoId}
                            onSelect={id => { setActiveConvoId(id); setSidebarOpen(false); }} onCreate={createConvo} onDelete={deleteConvo}
                            onOpenProfile={() => { setShowProfile(true); setSidebarOpen(false); }} onClose={() => setSidebarOpen(false)} />
                    </div>
                </>
            )}

            {/* ── MAIN ── */}
            <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">

                {/* Top bar */}
                <div className="flex items-center justify-between px-4 sm:px-6 h-14 border-b border-gray-200 dark:border-gray-800/60 bg-white dark:bg-[#0f0f1a] shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <button onClick={() => setSidebarOpen(true)}
                            className="p-2 -ml-1 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 transition-colors lg:hidden">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0">
                                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                            </div>
                            <h1 className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
                                {conversations.find(c => c.id === activeConvoId)?.title || 'RAG Chatbot'}
                            </h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <button onClick={() => setShowUpload(true)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 hover:text-violet-500 transition-colors" title="Upload">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                        </button>
                        <button onClick={() => setShowProfile(true)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 hover:text-violet-500 transition-colors" title="Settings">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        </button>
                    </div>
                </div>

                {/* Chat area — takes remaining space */}
                <ChatArea messages={messages} isLoading={isLoading} streamingContent={streamingContent} onSuggestionClick={sendMessage} onDeleteMessage={deleteMessage} />

                {/* Input — fixed at bottom */}
                <ChatInput onSend={sendMessage} onUploadClick={() => setShowUpload(true)} isLoading={isLoading} webSearch={webSearch} onToggleWebSearch={() => setWebSearch(p => !p)} />
            </div>

            {showUpload && <FileUploadModal onClose={() => setShowUpload(false)} onUploaded={doc => console.log('Uploaded:', doc)} />}
            {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
        </div>
    );
}
