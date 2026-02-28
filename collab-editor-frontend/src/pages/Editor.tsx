import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, Save, Share2, Users, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { socket, connectSocket, disconnectSocket, joinDocumentRoom, leaveDocumentRoom, emitEdit } from '../api/socket';

interface OnlineUser {
    id: string;
    name: string;
}

const Editor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [doc, setDoc] = useState<any>(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [showShare, setShowShare] = useState(false);
    const [shareEmail, setShareEmail] = useState('');
    const [shareRole, setShareRole] = useState('viewer');
    const [shareLoading, setShareLoading] = useState(false);
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);

    const saveTimeout = useRef<any>(null);

    useEffect(() => {
        if (id && user) {
            fetchDocument();
            connectSocket();
            joinDocumentRoom(id, { id: user.id, name: user.name });

            socket.on('receive-edit', (newContent: string) => {
                setContent(newContent);
            });

            socket.on('users-update', (users: OnlineUser[]) => {
                setOnlineUsers(users);
            });

            return () => {
                leaveDocumentRoom(id, user.id);
                socket.off('receive-edit');
                socket.off('users-update');
                disconnectSocket();
            };
        }
    }, [id, user]);

    const fetchDocument = async () => {
        try {
            const res = await api.get(`/documents/${id}`);
            setDoc(res.data);
            setTitle(res.data.title);
            setContent(res.data.content || '');
        } catch (err) {
            console.error(err);
            navigate('/');
        }
    };

    const handleSave = async (manual = false) => {
        if (!id) return;
        if (manual) setSaving(true);
        try {
            await api.put(`/documents/${id}`, { title, content });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (err) {
            console.error(err);
        } finally {
            if (manual) setSaving(false);
        }
    };

    const autoSave = () => {
        if (saveTimeout.current) clearTimeout(saveTimeout.current);
        saveTimeout.current = setTimeout(() => {
            handleSave();
        }, 5000); // 5 seconds as per requirement
    };

    const handleContentChange = (newContent: string) => {
        setContent(newContent);
        if (id) {
            emitEdit(id, newContent);
        }
        autoSave();
    };

    const handleShare = async (e: React.FormEvent) => {
        e.preventDefault();
        setShareLoading(true);
        try {
            await api.post(`/documents/${id}/share`, { email: shareEmail, role: shareRole });
            setShowShare(false);
            setShareEmail('');
            alert('Document shared successfully!');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to share');
        } finally {
            setShareLoading(false);
        }
    };

    if (!doc) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" size={40} /></div>;

    return (
        <div className="h-screen flex flex-col">
            <header className="glass m-4 px-6 py-3 flex justify-between items-center rounded-xl bg-white/[0.02]">
                <div className="flex items-center gap-4 flex-1">
                    <button onClick={() => navigate('/')} className="glass p-2 hover:bg-white/10">
                        <ChevronLeft size={20} />
                    </button>
                    <input
                        value={title}
                        onChange={(e) => { setTitle(e.target.value); autoSave(); }}
                        className="bg-transparent border-none text-white text-xl font-semibold outline-none w-full max-w-md"
                    />
                </div>

                <div className="flex items-center gap-6">
                    {/* Online Users Avatars */}
                    <div className="flex -space-x-2 overflow-hidden">
                        {onlineUsers.map((u) => (
                            <div
                                key={u.id}
                                className="flex h-8 w-8 rounded-full ring-2 ring-black bg-primary/20 items-center justify-center text-[10px] font-bold text-primary border border-primary/30"
                                title={u.name}
                            >
                                {u.name.charAt(0).toUpperCase()}
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 text-text-muted text-xs">
                        {saving ? <Loader2 size={16} className="animate-spin" /> : saved ? <CheckCircle2 size={16} className="text-success" /> : null}
                        <span>{saving ? 'Saving...' : saved ? 'Saved' : 'All changes saved'}</span>
                    </div>

                    <button onClick={() => setShowShare(true)} className="glass px-4 py-2 flex items-center gap-2 text-sm hover:bg-white/10">
                        <Share2 size={18} /> Share
                    </button>

                    <button onClick={() => handleSave(true)} className="btn-primary px-4 py-2">
                        <Save size={18} />
                    </button>
                </div>
            </header>

            <main className="flex-1 p-8 pt-0">
                <textarea
                    value={content}
                    onChange={(e) => handleContentChange(e.target.value)}
                    placeholder="Start writing..."
                    className="w-full h-full bg-white/2 border-none text-white text-lg leading-relaxed outline-none resize-none p-10 rounded-2xl placeholder:opacity-20"
                />
            </main>

            <AnimatePresence>
                {showShare && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-5">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="glass w-full max-w-md p-8"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <Users className="gradient-text" size={24} />
                                <h2 className="text-2xl font-bold">Share Document</h2>
                            </div>

                            <form onSubmit={handleShare} className="flex flex-col gap-4">
                                <div>
                                    <label className="text-sm text-text-muted block mb-2">Collaborator Email</label>
                                    <input
                                        type="email"
                                        className="input-field"
                                        placeholder="email@example.com"
                                        value={shareEmail}
                                        onChange={(e) => setShareEmail(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="text-sm text-text-muted block mb-2">Role</label>
                                    <select
                                        className="input-field appearance-none"
                                        value={shareRole}
                                        onChange={(e) => setShareRole(e.target.value)}
                                    >
                                        <option value="viewer">Viewer</option>
                                        <option value="editor">Editor</option>
                                    </select>
                                </div>

                                <div className="flex gap-3 mt-2">
                                    <button type="button" onClick={() => setShowShare(false)} className="glass flex-1 py-3 text-sm hover:bg-white/10">Cancel</button>
                                    <button type="submit" className="btn-primary flex-2" disabled={shareLoading}>
                                        {shareLoading ? 'Sharing...' : 'Invite'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Editor;
