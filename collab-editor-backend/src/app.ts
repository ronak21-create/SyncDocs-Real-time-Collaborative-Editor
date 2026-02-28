import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes';
import documentRoutes from './modules/document/document.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/documents', documentRoutes);

app.get('/', (req, res) => {
    res.send('API is running...');
});

export default app;
