import { Request, Response } from 'express';
import * as documentService from './document.service';
import * as authService from '../auth/auth.service';

export const createDocument = async (req: Request, res: Response) => {
    try {
        const { title, content } = req.body;
        const document = await documentService.createDocument(title, content, req.user!.id);
        res.status(201).json(document);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const getDocuments = async (req: Request, res: Response) => {
    try {
        const documents = await documentService.getDocuments(req.user!.id);
        res.json(documents);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const shareDocument = async (req: Request, res: Response) => {
    try {
        const { email, role } = req.body;
        const document = await documentService.getDocumentById(req.params.id as string);
        if (!document) return res.status(404).json({ message: 'Document not found' });
        if (document.owner_id !== req.user!.id) return res.status(403).json({ message: 'Only owners can share' });

        const userToShare = await authService.findUserByEmail(email);
        if (!userToShare) return res.status(404).json({ message: 'User not found' });

        const collaboration = await documentService.shareDocument(req.params.id as string, userToShare.id, role);
        res.status(201).json(collaboration);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const getDocumentById = async (req: Request, res: Response) => {
    try {
        const access = await documentService.checkAccess(req.params.id as string, req.user!.id);
        if (!access) return res.status(404).json({ message: 'Document not found or access denied' });

        const document = await documentService.getDocumentById(req.params.id as string);
        res.json(document);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const updateDocument = async (req: Request, res: Response) => {
    try {
        const { title, content } = req.body;
        const access = await documentService.checkAccess(req.params.id as string, req.user!.id);
        if (!access || (access !== 'owner' && access !== 'editor')) {
            return res.status(403).json({ message: 'Not authorized to update' });
        }

        const updatedDocument = await documentService.updateDocument(req.params.id as string, title, content);
        res.json(updatedDocument);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteDocument = async (req: Request, res: Response) => {
    try {
        const access = await documentService.checkAccess(req.params.id as string, req.user!.id);
        if (access !== 'owner') return res.status(403).json({ message: 'Only owners can delete' });

        await documentService.deleteDocument(req.params.id as string);
        res.json({ message: 'Document removed' });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
