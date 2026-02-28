import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import { FileText, Plus, LogOut, ChevronRight, User } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const [documents, setDocuments] = useState<any[]>([]);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const res = await api.get('/documents');
            setDocuments(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreate = async () => {
        try {
            const res = await api.post('/documents', { title: 'Untitled Document', content: '' });
            navigate(`/editor/${res.data.id}`);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen py-10 px-5 max-w-6xl mx-auto">
            <header className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-4xl font-bold">My <span className="gradient-text">Workspace</span></h1>
                    <div className="flex items-center gap-2 text-text-muted mt-2">
                        <User size={16} />
                        <span>{user?.name}</span>
                    </div>
                </div>
                <div className="flex gap-4">
                    <button onClick={handleCreate} className="btn-primary flex items-center gap-2">
                        <Plus size={20} /> New Document
                    </button>
                    <button onClick={logout} className="glass p-3 flex items-center text-error hover:bg-error/10">
                        <LogOut size={20} />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {documents.map((doc, index) => (
                    <motion.div
                        key={doc.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass p-6 cursor-pointer relative overflow-hidden group border-white/5 hover:border-primary/50 transition-colors"
                        onClick={() => navigate(`/editor/${doc.id}`)}
                        whileHover={{ y: -5 }}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                                <FileText size={24} />
                            </div>
                            <ChevronRight size={18} className="text-text-muted group-hover:text-white transition-colors" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">{doc.title}</h3>
                        <p className="text-text-muted text-sm">
                            Modified {new Date(doc.updated_at).toLocaleDateString()}
                        </p>
                        {doc.owner_id !== user?.id && (
                            <span className="absolute top-3 right-3 text-[10px] px-2 py-1 bg-white/10 rounded font-medium text-primary">Shared</span>
                        )}
                    </motion.div>
                ))}
                {documents.length === 0 && (
                    <div className="col-span-full text-center py-24 text-text-muted">
                        <FileText size={48} className="mx-auto mb-4 opacity-30" />
                        <p>No documents found. Create your first one!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
