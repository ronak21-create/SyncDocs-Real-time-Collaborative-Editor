import app from './app';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { initSocket } from './websocket/socket';

dotenv.config();

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

initSocket(httpServer);

httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
