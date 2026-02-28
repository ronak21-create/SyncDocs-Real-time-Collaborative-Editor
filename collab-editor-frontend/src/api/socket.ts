import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const socket: Socket = io(SOCKET_URL, {
    autoConnect: false,
});

export const connectSocket = () => {
    if (!socket.connected) {
        socket.connect();
    }
};

export const disconnectSocket = () => {
    if (socket.connected) {
        socket.disconnect();
    }
};

export const joinDocumentRoom = (documentId: string, user: { id: string; name: string }) => {
    socket.emit('join-document', { documentId, user });
};

export const leaveDocumentRoom = (documentId: string, userId: string) => {
    socket.emit('leave-document', { documentId, userId });
};

export const emitEdit = (documentId: string, content: string) => {
    socket.emit('send-edit', { documentId, content });
};
