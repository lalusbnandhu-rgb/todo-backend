// backend/src/middleware/auth.ts
import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export function requireUser(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization; // "Bearer <token>"
  if (!header) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
      email: string;
    };

    req.user = decoded; // 🔹 now req.user is available in your routes
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}
