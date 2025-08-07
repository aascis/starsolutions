import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { loginSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import ActiveDirectory from "activedirectory2";
import { Pool } from "pg";
import "./types";

// Active Directory configuration
const adConfig = {
  url: 'ldap://star-ny-ad.star.ca:389',
  baseDN: 'DC=star,DC=ca',
  username: process.env.AD_BIND_USER || 'Administrator@star.ca',
  password: process.env.AD_BIND_PASSWORD || ''
};

// Zammad database connection
const zammadDb = new Pool({
  host: process.env.ZAMMAD_DB_HOST,
  port: parseInt(process.env.ZAMMAD_DB_PORT || '5432'),
  database: process.env.ZAMMAD_DB_NAME,
  user: process.env.ZAMMAD_DB_USER,
  password: process.env.ZAMMAD_DB_PASSWORD,
});

// Real Active Directory authentication
async function authenticateWithAD(username: string, password: string) {
  if (!username || !password) {
    return null;
  }

  // Only use mock if explicitly no AD password is set
  if (!adConfig.password) {
    console.log('AD credentials not configured, using mock authentication');
    
    // Mock role assignment for testing - assign based on username
    let role = "employee";
    if (username.toLowerCase().includes('secadmin')) {
      role = "secadmins";
    } else if (username.toLowerCase().includes('sysadmin')) {
      role = "sysadmins";
    } else if (username.toLowerCase().includes('dev')) {
      role = "developers";
    } else if (username.toLowerCase().includes('marketing')) {
      role = "marketing";
    } else if (username.toLowerCase().includes('sales')) {
      role = "sales";
    } else if (username.toLowerCase().includes('finance')) {
      role = "finance";
    }
    
    return {
      username,
      displayName: username.charAt(0).toUpperCase() + username.slice(1),
      email: `${username}@star.ca`,
      department: "IT Department",
      role: role
    };
  }

  // Real AD authentication
  return new Promise((resolve) => {
    const ad = new ActiveDirectory(adConfig);
    
    console.log('Attempting AD authentication for:', username);
    
    // Authenticate user against AD
    ad.authenticate(`${username}@star.ca`, password, (err: any, auth: any) => {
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
      ad.findUser(username, (err: any, user: any) => {
        if (err || !user) {
          console.error('AD user lookup error:', err);
          resolve({
            username,
            displayName: username,
            email: `${username}@star.ca`,
            department: "Unknown Department",
            role: "employee"
          });
          return;
        }
        
        // Extract role from distinguished name (DN)
        const dn = user.dn || '';
        let role = "employee";
        
        console.log('User DN:', dn);
        
        if (dn.includes('OU=Secadmins')) {
          role = "secadmins";
        } else if (dn.includes('OU=Sysadmins')) {
          role = "sysadmins";
        } else if (dn.includes('OU=Developers')) {
          role = "developers";
        } else if (dn.includes('OU=Marketing')) {
          role = "marketing";
        } else if (dn.includes('OU=Sales')) {
          role = "sales";
        } else if (dn.includes('OU=Finance')) {
          role = "finance";
        }
        
        console.log('Assigned role:', role);
        
        resolve({
          username: user.sAMAccountName || username,
          displayName: user.displayName || user.cn || username,
          email: user.mail || `${username}@star.ca`,
          department: user.department || "Unknown Department",
          role: role
        });
      });
    });
  });
}

// Zammad customer authentication
async function authenticateWithZammad(email: string, password: string) {
  try {
    // Direct database authentication - check user exists and is active
    const userQuery = `
      SELECT id, login, email, firstname, lastname, active 
      FROM users 
      WHERE email = $1 AND active = true
    `;
    
    const userResult = await zammadDb.query(userQuery, [email]);
    
    if (userResult.rows.length === 0) {
      console.log('Customer not found in Zammad:', email);
      return null;
    }

    const user = userResult.rows[0];
    
    // For simplicity, we'll authenticate via Zammad API
    const response = await fetch(`${process.env.ZAMMAD_URL}/api/v1/user_access_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: email,
        password: password
      })
    });

    if (!response.ok) {
      console.log('Zammad API authentication failed for:', email);
      return null;
    }

    const authData = await response.json();
    
    return {
      zammadId: user.id,
      username: user.email,
      displayName: `${user.firstname} ${user.lastname}`,
      email: user.email,
      department: "Customer",
      role: "customer",
      zammadToken: authData.token
    };
  } catch (error) {
    console.error('Zammad authentication error:', error);
    return null;
  }
}

// Get customer tickets from Zammad database
async function getCustomerTickets(customerEmail: string) {
  try {
    const query = `
      SELECT 
        t.id, 
        t.number, 
        t.title, 
        t.created_at, 
        t.updated_at,
        ts.name as state,
        tp.name as priority
      FROM tickets t
      JOIN users u ON t.customer_id = u.id
      JOIN ticket_states ts ON t.state_id = ts.id
      JOIN ticket_priorities tp ON t.priority_id = tp.id
      WHERE u.email = $1
      ORDER BY t.created_at DESC
      LIMIT 20
    `;
    
    const result = await zammadDb.query(query, [customerEmail]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching customer tickets:', error);
    return [];
  }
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
      const { username, password, loginType, rememberMe } = loginSchema.parse(req.body);
      
      let authResult;
      let user;

      if (loginType === 'employee') {
        // Employee AD authentication
        authResult = await authenticateWithAD(username, password);
        if (!authResult) {
          return res.status(401).json({ message: "Invalid employee credentials" });
        }

        // Check if user exists in our system
        user = await storage.getUserByUsername(username);
        if (!user) {
          // Create new user from AD data
          const newUser = await storage.createUser({
            username: authResult.username,
            displayName: authResult.displayName,
            email: authResult.email || null,
            department: authResult.department || null,
            role: authResult.role,
          });
          user = newUser;
        } else {
          // Update last login
          await storage.updateUserLastLogin(user.id);
        }

      } else if (loginType === 'customer') {
        // Customer Zammad authentication
        authResult = await authenticateWithZammad(username, password);
        if (!authResult) {
          return res.status(401).json({ message: "Invalid customer credentials" });
        }

        // Check if customer exists in our system
        user = await storage.getUserByUsername(authResult.email);
        if (!user) {
          // Create new customer user
          const newUser = await storage.createUser({
            username: authResult.email,
            displayName: authResult.displayName,
            email: authResult.email,
            department: "Customer",
            role: "customer",
          });
          user = newUser;
        }
      } else {
        return res.status(400).json({ message: "Invalid login type" });
      }

      // Create session
      const expiresAt = new Date();
      if (rememberMe) {
        expiresAt.setDate(expiresAt.getDate() + 30); // 30 days
      } else {
        expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours
      }

      const session = await storage.createSession(user.id, expiresAt);

      // Set session data
      req.session.user = {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        email: user.email,
        department: user.department,
        role: authResult.role,
        zammadId: authResult.zammadId || null,
        zammadToken: authResult.zammadToken || null
      };

      res.json({ 
        message: "Login successful",
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          email: user.email,
          department: user.department,
          role: authResult.role,
          loginType: loginType
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Logout endpoint
  app.post("/api/auth/logout", async (req, res) => {
    try {
      req.session.destroy((err) => {
        if (err) {
          console.error("Session destruction error:", err);
          return res.status(500).json({ message: "Could not log out" });
        }
        res.json({ message: "Logout successful" });
      });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get current user endpoint
  app.get("/api/auth/me", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      // Return user data from session
      res.json({
        id: req.session.user.id,
        username: req.session.user.username,
        displayName: req.session.user.displayName,
        email: req.session.user.email,
        department: req.session.user.department,
        role: req.session.user.role
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get customer tickets
  app.get("/api/customer/tickets", async (req, res) => {
    try {
      if (!req.session.user || req.session.user.role !== 'customer') {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const tickets = await getCustomerTickets(req.session.user.email);
      res.json(tickets);
    } catch (error) {
      console.error("Error fetching tickets:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Contact form - create ticket in Zammad
  app.post("/api/contact", async (req, res) => {
    try {
      const { name, email, message, subject } = req.body;

      // Create ticket via Zammad API
      const ticketData = {
        title: subject || `Contact Form: ${name}`,
        customer: email,
        group: 'Users', // Adjust based on your Zammad groups
        article: {
          body: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
          type: 'email',
          sender: 'Customer'
        }
      };

      const response = await fetch(`${process.env.ZAMMAD_URL}/api/v1/tickets`, {
        method: 'POST',
        headers: {
          'Authorization': `Token token=${process.env.ZAMMAD_API_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(ticketData)
      });

      if (response.ok) {
        const ticket = await response.json();
        res.json({ 
          message: "Thank you! Your message has been submitted successfully.",
          ticketNumber: ticket.number 
        });
      } else {
        console.error('Failed to create ticket:', await response.text());
        res.status(500).json({ message: "Failed to submit message" });
      }
    } catch (error) {
      console.error("Contact form error:", error);
      res.status(500).json({ message: "Failed to submit message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
