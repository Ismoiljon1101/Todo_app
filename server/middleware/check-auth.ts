import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
    userData?: { userId: string; email: string };
}

const checkAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.method === 'OPTIONS') {
        return next();
    }
    try {
        const token = req.headers.authorization?.split(' ')[1]; // Authorization: 'Bearer TOKEN'
        if (!token) {
            throw new Error('Authentication failed!');
        }
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as { userId: string; email: string };
        req.userData = { userId: decodedToken.userId, email: decodedToken.email };
        next();
    } catch (err) {
        const error = new Error('Authentication failed!');
        return next(error);
    }
};

export default checkAuth;
