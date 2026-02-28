import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';

interface User {
    id: string;
    name: string;
}

const documentUsers: Record<string, User[]> = {};

export const initSocket = (server: HttpServer) => {
    const io = new Server(server, {
        cors: {
            origin: '*', // In production, replace with actual frontend URL
            methods: ['GET', 'POST'],
        },
    });

    io.on('connection', (socket: Socket) => {
        console.log('User connected:', socket.id);

        socket.on('join-document', ({ documentId, user }: { documentId: string; user: User }) => {
            socket.join(documentId);
            console.log(`User ${user.name} joined document ${documentId}`);

            if (!documentUsers[documentId]) {
                documentUsers[documentId] = [];
            }

            // Add user if not already in the list
            if (!documentUsers[documentId].find((u) => u.id === user.id)) {
                documentUsers[documentId].push(user);
            }

            io.to(documentId).emit('users-update', documentUsers[documentId]);
        });

        socket.on('send-edit', ({ documentId, content }: { documentId: string; content: string }) => {
            socket.to(documentId).emit('receive-edit', content);
        });

        socket.on('leave-document', ({ documentId, userId }: { documentId: string; userId: string }) => {
            socket.leave(documentId);
            if (documentUsers[documentId]) {
                documentUsers[documentId] = documentUsers[documentId].filter((u) => u.id !== userId);
                io.to(documentId).emit('users-update', documentUsers[documentId]);
            }
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
            // Note: In a full implementation, we'd need to map socket.id to userId 
            // to remove users from all rooms they were in on disconnect.
            // For MVP, 'leave-document' or manual cleanup is fine.
        });
    });

    return io;
};
