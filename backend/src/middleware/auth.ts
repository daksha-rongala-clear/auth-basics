import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../data/auth";
import { Role } from "../types/roles";

export interface AuthRequest extends Request {
    user?: {
        username: string;
        role: Role;
    };
}

export const authenticateToken = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ error: "Access denied. No token provided." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as {
            username: string;
            role: Role;
        };
        req.user = decoded;
        next();
    } catch (err) {
        res.clearCookie("token");
        res.status(401).json({ error: "Invalid or expired token." });
    }
};
