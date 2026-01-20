import { Router, Response } from "express";
import jwt from "jsonwebtoken";
import { findUser, verifyPassword } from "../utils/loginUtils";
import { JWT_SECRET } from "../data/auth";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { clearCart } from "../data/carts";

const router = Router();

router.post("/login", async (req: any, res: Response) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
    }

    const user = findUser(username);
    if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
    }

    const isPasswordValid = await verifyPassword(password, user.password);
    if (!isPasswordValid) {
        return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
        { username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 3600000, // 1 hour
    });

    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
});

router.post("/logout", authenticateToken, (req: AuthRequest, res: Response) => {
    const username = req.user?.username;

    if (username) {
        clearCart(username);
        console.log(`User ${username} logged out, cart cleared.`);
    }

    res.clearCookie("token");
    res.json({ message: "Logged out successfully" });
});

export default router;
