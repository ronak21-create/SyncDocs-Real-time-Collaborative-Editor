import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../../lib/knex';

export const register = async (name: string, email: string, password: string) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [user] = await db('users').insert({
        name,
        email,
        password: hashedPassword
    }).returning(['id', 'name', 'email']);
    return user;
};

export const login = async (email: string, password: string) => {
    const user = await db('users').where({ email }).first();

    if (user && (await bcrypt.compare(password, user.password))) {
        const { password: _, ...userWithoutPassword } = user;
        const token = generateToken(user.id);
        return { user: userWithoutPassword, token };
    }
    throw new Error('Invalid credentials');
};

export const generateToken = (id: string) => {
    return jwt.sign({ id }, process.env.JWT_SECRET as string, {
        expiresIn: '30d',
    });
};

export const findUserById = async (id: string) => {
    return db('users').where({ id }).select('id', 'name', 'email').first();
};

export const findUserByEmail = async (email: string) => {
    return db('users').where({ email }).select('id', 'name', 'email').first();
};
