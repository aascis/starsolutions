import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { loginSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";

// Mock Active Directory authentication
async function authenticateWithAD(username: string, password: string) {
  // In production, this would connect to capstone-ad1.capstone.ca
  // For demo purposes, we'll accept any non-empty credentials
  if (!username || !password) {
    return null;
  }
  
  // Simulate AD user data
  return {
    username,
    displayName: username.charAt(0).toUpperCase() + username.slice(1),
    email: `${username}@capstone.ca`,
    department: "IT Department",
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(session({
    secret: process.env.SESSION_SECRET || "star-solutions-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  }));

  // Clean up expired sessions periodically
  setInterval(async () => {
    await storage.deleteExpiredSessions();
  }, 60 * 60 * 1000); // Every hour

  // Login endpoint
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password, rememberMe } = loginSchema.parse(req.body);
      
      // Authenticate with Active Directory
      const adUser = await authenticateWithAD(username, password);
      if (!adUser) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check if user exists in our system
      let user = await storage.getUserByUsername(username);
      if (!user) {
        // Create new user from AD data
        user = await storage.createUser({
          username: adUser.username,
          displayName: adUser.displayName,
          email: adUser.email,
          department: adUser.department,
        });
      }

      // Update last login
      await storage.updateUserLastLogin(user.id);

      // Create session
      const expiresAt = new Date();
      if (rememberMe) {
        expiresAt.setDate(expiresAt.getDate() + 30); // 30 days
      } else {
        expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours
      }

      const session = await storage.createSession(user.id, expiresAt);
      
      // Store session in request session
      (req.session as any).sessionId = session.id;
      (req.session as any).userId = user.id;

      res.json({ 
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          email: user.email,
          department: user.department,
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Logout endpoint
  app.post("/api/auth/logout", async (req, res) => {
    const sessionId = (req.session as any)?.sessionId;
    if (sessionId) {
      await storage.deleteSession(sessionId);
    }
    req.session.destroy((err) => {
      if (err) {
        console.error("Session destruction error:", err);
      }
      res.clearCookie('connect.sid');
      res.json({ message: "Logged out successfully" });
    });
  });

  // Get current user endpoint
  app.get("/api/auth/me", async (req, res) => {
    const sessionId = (req.session as any)?.sessionId;
    const userId = (req.session as any)?.userId;

    if (!sessionId || !userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const session = await storage.getSession(sessionId);
    if (!session) {
      return res.status(401).json({ message: "Session expired" });
    }

    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    res.json({
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        email: user.email,
        department: user.department,
      }
    });
  });

  // Contact form endpoint
  app.post("/api/contact", async (req, res) => {
    try {
      const contactSchema = z.object({
        name: z.string().min(1, "Name is required"),
        email: z.string().email("Valid email is required"),
        message: z.string().min(1, "Message is required"),
      });

      const { name, email, message } = contactSchema.parse(req.body);
      
      // In production, this would send an email or save to database
      console.log("Contact form submission:", { name, email, message });
      
      res.json({ message: "Thank you for your message. We'll get back to you soon!" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      console.error("Contact form error:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
