import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import unprotectedRoutes from "./routes/unprotected";

import authRoutes from "./routes/auth";
import cartRoutes from "./routes/cart";
import profileRoutes from "./routes/profile";

const app = express();
const PORT = 8000;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

app.use(express.json());
app.use(cookieParser());

app.use(authRoutes);
app.use(cartRoutes);
app.use(profileRoutes);
app.use(unprotectedRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});