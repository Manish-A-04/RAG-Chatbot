import { useState, useRef } from 'react';
import api from '../api/axiosInstance';

export default function FileUploadModal({ onClose, onUploaded }) {
    const [tab, setTab] = useState('file');
    const [file, setFile] = useState(null);
    const [url, setUrl] = useState('');
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [drag, setDrag] = useState(false);
    const fRef = useRef(null);

    const handleDrop = (e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); };
    const handleUpload = async () => {
        setError(''); setUploading(true);
        try {
            if (tab === 'file' && file) {
                const fd = new FormData(); fd.append('file', file);
                const r = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                onUploaded(r.data);
            } else if (tab === 'url' && url.trim()) {
                const r = await api.post('/crawl', { url: url.trim() }); onUploaded(r.data);
            }
            onClose();
        } catch (e) { setError(e.response?.data?.detail || 'Failed'); }
        finally { setUploading(false); }
    };

    const icon = (n) => { const e = n?.split('.').pop()?.toLowerCase(); return e === 'pdf' ? '📄' : ['doc', 'docx'].includes(e) ? '📝' : '🖼️'; };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in-up" onClick={onClose}>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl w-full max-w-md mx-5 p-6 sm:p-7 shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add Knowledge</h3>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="flex gap-2 mb-5">
                    {['file', 'url'].map(t => (
                        <button key={t} onClick={() => setTab(t)}
                            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${tab === t ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-500/25 shadow-sm shadow-violet-500/5' : 'text-gray-500 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                            {t === 'file' ? '📁 Upload File' : '🌐 Crawl URL'}
                        </button>
                    ))}
                </div>

                {error && <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-500 px-4 py-2.5 rounded-xl text-sm mb-4">{error}</div>}

                {tab === 'file' ? (
                    <div onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={handleDrop} onClick={() => fRef.current?.click()}
                        className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-all ${drag ? 'border-violet-400 bg-violet-50/50 dark:bg-violet-500/5' : 'border-gray-300 dark:border-gray-600 hover:border-violet-300 dark:hover:border-violet-500/40'}`}>
                        <input ref={fRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.bmp,.tiff,.webp" onChange={e => setFile(e.target.files[0])} />
                        {file ? (
                            <div className="flex items-center justify-center gap-4">
                                <span className="text-4xl">{icon(file.name)}</span>
                                <div className="text-left"><p className="text-sm font-semibold text-gray-800 dark:text-white">{file.name}</p><p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</p></div>
                            </div>
                        ) : (
                            <>
                                <svg className="w-10 h-10 mx-auto mb-3 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Drop file here or click to browse</p>
                                <p className="text-xs text-gray-400 mt-1">PDF, DOCX, PNG, JPG</p>
                            </>
                        )}
                    </div>
                ) : (
                    <div>
                        <input type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com/article"
                            className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all" />
                        <p className="text-xs text-gray-400 mt-2">Content will be indexed for RAG retrieval</p>
                    </div>
                )}

                <button onClick={handleUpload} disabled={uploading || (tab === 'file' ? !file : !url.trim())}
                    className="w-full mt-5 py-3.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-semibold shadow-lg shadow-violet-500/20 hover:shadow-violet-500/35 hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99] transition-all">
                    {uploading ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Processing...</span> : tab === 'file' ? 'Upload & Index' : 'Crawl & Index'}
                </button>
            </div>
        </div>
    );
}
