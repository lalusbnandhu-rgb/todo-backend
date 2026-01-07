import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";

const router = Router();

// POST /api/auth/register
router.post("/register", async (req: Request, res: Response) => {
  try {

    console.log("REGISTER BODY:", req.body);

    const { username, email, password } = req.body as {
      username?: string;
      email?: string;
      password?: string;
    };

    console.log("REGISTER EMAIL:", email);

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ error: "Username, email and password are required" });
    }

    const existing = await User.findOne({ email });
    console.log("EXISTING USER FOR EMAIL:", existing);
    if (existing) {
      return res.status(409).json({ error: "User already exists" });
    }

    // 🔹 save username as well
    const user = await User.create({ username, email, password });

    res
      .status(201)
      .json({ id: user._id, username: user.username, email: user.email });
  } catch (err) {
    res.status(500).json({ error: "Failed to register user" });
  }
});

// POST /api/auth/login
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email },
      process.env.JWT_SECRET!,        // must be set in .env
      { expiresIn: "7d" }
    );

    // 🔹 return username so frontend can show it
    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      token,
    });
  } catch(err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ error: "Failed to login" });
  }
});

export default router;
