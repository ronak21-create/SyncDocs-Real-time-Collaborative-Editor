import { Request, Response } from 'express';
import * as authService from './auth.service';

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;
        const user = await authService.register(name, email, password);
        const token = authService.generateToken(user.id);
        res.status(201).json({ user, token });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const { user, token } = await authService.login(email, password);
        res.json({ user, token });
    } catch (error: any) {
        res.status(401).json({ message: error.message });
    }
};

export const getMe = async (req: Request, res: Response) => {
    res.json(req.user);
};
