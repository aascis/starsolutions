import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { loginSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import ActiveDirectory from "activedirectory2";

// Active Directory configuration
const adConfig = {
  url: 'ldap://capstone-ad1.capstone.ca:389',
  baseDN: 'dc=capstone,dc=ca',
  username: process.env.AD_BIND_USER || 'ldapuser@capstone.ca',
  password: process.env.AD_BIND_PASSWORD || ''
};

// Real Active Directory authentication
async function authenticateWithAD(username: string, password: string) {
  if (!username || !password) {
    return null;
  }

  // Only use mock if explicitly no AD password is set
  if (!adConfig.password) {
    console.log('AD credentials not configured, using mock authentication');
    return {
      username,
      displayName: username.charAt(0).toUpperCase() + username.slice(1),
      email: `${username}@capstone.ca`,
      department: "IT Department",
    };
  }

  // Real AD authentication
  return new Promise((resolve) => {
    const ad = new ActiveDirectory(adConfig);
    
    console.log('Attempting AD authentication for:', username);
    
    // Authenticate user against AD
    ad.authenticate(`${username}@capstone.ca`, password, (err, auth) => {
      if (err) {
        console.error('AD authentication error:', err);
        resolve(null);
        return;
      }
      
      if (!auth) {
        console.log('AD authentication failed for:', username);
        resolve(null);
        return;
      }
      
      console.log('AD authentication successful for:', username);
      
      // Get user details from AD
      ad.findUser(username, (err, user) => {
        if (err || !user) {
          console.error('AD user lookup error:', err);
          resolve({
            username,
            displayName: username,
            email: `${username}@capstone.ca`,
            department: "Unknown Department",
          });
          return;
        }
        
        resolve({
          username: user.sAMAccountName || username,
          displayName: user.displayName || user.cn || username,
          email: user.mail || `${username}@capstone.ca`,
          department: user.department || "Unknown Department",
        });
      });
    });
  });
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