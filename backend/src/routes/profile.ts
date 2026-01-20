import { Router, Response } from "express";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { users } from "../data/users";

const router = Router();

router.get("/profile", authenticateToken, (req: AuthRequest, res: Response) => {
    const username = req.user?.username;
    const role = req.user?.role;

    if (!username) {
        return res.status(401).json({ error: "User not authenticated" });
    }

    // For admin users, return all users
    // For regular users, return only their own information
    if (role === "admin") {
        const allUsers = users.map(({ password, ...user }) => user);
        res.json({ users: allUsers });
    } else {
        const currentUser = users.find(u => u.username === username);
        if (currentUser) {
            const { password, ...userWithoutPassword } = currentUser;
            res.json({ users: [userWithoutPassword] });
        } else {
            res.status(404).json({ error: "User not found" });
        }
    }
});

export default router;
