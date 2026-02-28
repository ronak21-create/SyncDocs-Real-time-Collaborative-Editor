import db from '../../lib/knex';

export const createDocument = async (title: string, content: string, ownerId: string) => {
    const [document] = await db('documents').insert({
        title,
        content,
        owner_id: ownerId
    }).returning('*');
    return document;
};

export const getDocuments = async (userId: string) => {
    return db('documents')
        .leftJoin('document_collaborators', 'documents.id', 'document_collaborators.document_id')
        .where('documents.owner_id', userId)
        .orWhere('document_collaborators.user_id', userId)
        .select('documents.*')
        .distinct()
        .orderBy('documents.updated_at', 'desc');
};

export const getDocumentById = async (id: string) => {
    return db('documents').where({ id }).first();
};

export const shareDocument = async (documentId: string, userId: string, role: string) => {
    const [collaboration] = await db('document_collaborators')
        .insert({
            document_id: documentId,
            user_id: userId,
            role
        })
        .onConflict(['document_id', 'user_id'])
        .merge()
        .returning('*');
    return collaboration;
};

export const checkAccess = async (documentId: string, userId: string) => {
    const document = await db('documents').where({ id: documentId }).first();
    if (!document) return null;
    if (document.owner_id === userId) return 'owner';

    const collaborator = await db('document_collaborators')
        .where({ document_id: documentId, user_id: userId })
        .first();

    return collaborator ? collaborator.role : null;
};

export const updateDocument = async (id: string, title: string, content: string) => {
    const [document] = await db('documents')
        .where({ id })
        .update({
            title,
            content,
            updated_at: db.fn.now()
        })
        .returning('*');
    return document;
};

export const deleteDocument = async (id: string) => {
    return db('documents').where({ id }).del();
};
