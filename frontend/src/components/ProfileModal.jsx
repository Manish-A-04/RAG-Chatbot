import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosInstance';

export default function ProfileModal({ onClose }) {
    const { user, updateUser, logout } = useAuth();
    const [username, setUsername] = useState(user?.username || '');
    const [maxTokens, setMaxTokens] = useState(user?.max_tokens || 2048);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleSave = async () => {
        setSaving(true); setSaved(false);
        try {
            const r = await api.put('/user/profile', { username, max_tokens: maxTokens });
            updateUser(r.data); setSaved(true); setTimeout(() => setSaved(false), 2000);
        } catch (e) { console.error(e); }
        finally { setSaving(false); }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in-up" onClick={onClose}>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl w-full max-w-md mx-5 p-6 sm:p-7 shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Settings</h3>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Avatar */}
                <div className="flex justify-center mb-7">
                    <div className="relative">
                        <div className="absolute inset-0 rounded-2xl bg-violet-500/20 blur-lg" />
                        <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-violet-500/25 animate-glow-pulse">
                            {user?.username?.[0]?.toUpperCase() || 'U'}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Email</label>
                        <input type="email" value={user?.email || ''} disabled
                            className="w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-sm cursor-not-allowed" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Username</label>
                        <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all" />
                    </div>
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Max Tokens</label>
                            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400">{maxTokens}</span>
                        </div>
                        <input type="range" min="100" max="8192" step="100" value={maxTokens} onChange={e => setMaxTokens(Number(e.target.value))}
                            className="w-full h-2 rounded-lg appearance-none bg-gray-200 dark:bg-gray-700 accent-violet-500 cursor-pointer" />
                        <div className="flex justify-between text-xs text-gray-400 mt-1"><span>100</span><span>8192</span></div>
                    </div>
                </div>

                <div className="flex gap-3 mt-7">
                    <button onClick={handleSave} disabled={saving}
                        className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-semibold shadow-lg shadow-violet-500/20 hover:shadow-violet-500/35 disabled:opacity-50 active:scale-[0.98] transition-all text-sm">
                        {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Changes'}
                    </button>
                    <button onClick={() => { logout(); onClose(); }}
                        className="py-3 px-5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 text-red-500 font-semibold hover:bg-red-100 dark:hover:bg-red-500/20 active:scale-[0.98] transition-all text-sm">
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );
}
