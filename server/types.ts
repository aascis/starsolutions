import 'express-session';

declare module 'express-session' {
  interface SessionData {
    user?: {
      id: number;
      username: string;
      displayName: string;
      email?: string;
      department?: string;
      role?: string;
      zammadId?: number;
      zammadToken?: string;
    };
  }
}
