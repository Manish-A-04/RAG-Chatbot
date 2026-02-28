import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

export default function MessageBubble({ message, onDelete }) {
    const [hover, setHover] = useState(false);
    const [copied, setCopied] = useState(null);
    const isUser = message.role === 'user';

    const copy = (text, id) => { navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(null), 2000); };

    const MdComps = {
        code({ node, inline, className, children, ...props }) {
            const lang = /language-(\w+)/.exec(className || '')?.[1];
            const code = String(children).replace(/\n$/, '');
            const cid = `c-${Math.random()}`;
            if (!inline && lang) {
                return (
                    <div className="relative my-3 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                            <span className="text-xs font-mono font-semibold text-violet-500">{lang}</span>
                            <button onClick={() => copy(code, cid)} className="text-xs flex items-center gap-1.5 px-2 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:text-violet-500 transition-colors">
                                {copied === cid ? <><svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>Copied</> : <><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>Copy</>}
                            </button>
                        </div>
                        <SyntaxHighlighter style={oneDark} language={lang} PreTag="div" customStyle={{ margin: 0, borderRadius: 0, fontSize: '0.82rem', padding: '1rem' }} {...props}>{code}</SyntaxHighlighter>
                    </div>
                );
            }
            return <code className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-fuchsia-600 dark:text-fuchsia-400 text-[0.85em] border border-gray-200 dark:border-gray-700" {...props}>{children}</code>;
        },
    };

    return (
        <div className={`group flex gap-3 sm:gap-4 px-4 sm:px-6 py-4 transition-colors ${isUser ? 'justify-end' : 'justify-start'}`}
            onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
            style={{ animation: `${isUser ? 'slide-right' : 'slide-left'} 0.35s ease-out both` }}>

            {/* Assistant avatar */}
            {!isUser && (
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0 mt-1 shadow-lg shadow-violet-500/20">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                </div>
            )}

            <div className={`relative max-w-[85%] sm:max-w-[75%] md:max-w-[70%]`}>
                <div className={`rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 ${isUser
                        ? 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white rounded-br-md shadow-lg shadow-violet-500/20'
                        : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-bl-md shadow-sm'
                    }`}>
                    {isUser ? (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    ) : (
                        <div className="msg-md text-sm text-gray-800 dark:text-gray-100"><ReactMarkdown remarkPlugins={[remarkGfm]} components={MdComps}>{message.content}</ReactMarkdown></div>
                    )}
                </div>

                {/* Sources */}
                {message.sources?.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {message.sources.map((s, i) => (
                            <a key={i} href={s.url || '#'} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 hover:border-violet-300 dark:hover:border-violet-500/30 transition-colors">
                                {s.type === 'web' ? <svg className="w-3 h-3 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg> : <svg className="w-3 h-3 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                                <span className="truncate max-w-[110px]">{s.title || `Source ${i + 1}`}</span>
                            </a>
                        ))}
                    </div>
                )}

                {/* Actions */}
                {hover && (
                    <div className="absolute -top-2.5 right-0 flex gap-1 animate-fade-in-up">
                        <button onClick={() => copy(message.content, message.id)} title="Copy"
                            className="p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:scale-110 transition-all">
                            {copied === message.id ? <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> : <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>}
                        </button>
                        {onDelete && (
                            <button onClick={() => onDelete(message.id)} title="Delete"
                                className="p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-red-200 dark:border-red-500/30 shadow-sm text-red-400 hover:text-red-500 hover:scale-110 transition-all">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* User avatar */}
            {isUser && (
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shrink-0 mt-1 shadow-lg shadow-emerald-500/20">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                </div>
            )}
        </div>
    );
}
