# STAR Solutions - Landing Page

A modern full-stack web application for STAR Solutions featuring a corporate landing page with Active Directory authentication and enterprise dashboard.

## Features

- **Modern Landing Page** with orange-purple gradient design
- **Rainbow "CREATE YOUR SOFTWARE" headline** with animated color flow
- **Phone mockup** with interactive app interface
- **Active Directory Authentication** (capstone-ad1.capstone.ca)
- **Protected Dashboard** with enterprise application links
- **Contact Form** with server-side validation
- **Responsive Design** for all devices

## Running on Windows 10

### Prerequisites

1. **Node.js 20** - Download from [nodejs.org](https://nodejs.org/)
2. **Git** - Download from [git-scm.com](https://git-scm.com/)

### Installation Steps

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd star-solutions
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the application**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Navigate to `http://localhost:5000`
   - The application will serve both frontend and backend on the same port

### What You'll See

- **Landing Page**: Modern design with rainbow "CREATE YOUR SOFTWARE" headline
- **Navigation**: Home, About, Work, Contact sections with login button
- **Login**: Click login button to access the dashboard (any credentials work for demo)
- **Dashboard**: Protected area showing enterprise applications after login

### Enterprise Applications (Dashboard)

After logging in, you'll see tiles for:
- **Zimbra** - Email & Collaboration
- **Zammad** - Helpdesk System  
- **Wazuh** - Security Monitoring
- **Nagios** - Network Monitoring
- **OnlyOffice** - Document Suite
- **FleetDM** - Device Management
- **Gitea** - Git Repository

### Development

- **Frontend**: React with TypeScript, Tailwind CSS
- **Backend**: Express.js with session-based authentication
- **Database**: In-memory storage (can be upgraded to PostgreSQL)
- **Hot Reload**: Automatic refresh when you make changes

### Troubleshooting

If you encounter issues:

1. **Port already in use**: The app runs on port 5000. Close other applications using this port.
2. **Installation fails**: Make sure you have Node.js 20 installed.
3. **Page won't load**: Wait a few seconds after starting - the app needs time to compile.

### Project Structure

```
├── client/          # Frontend React application
├── server/          # Backend Express server
├── shared/          # Shared types and schemas
└── package.json     # Dependencies and scripts
```

For more technical details, see `replit.md`.