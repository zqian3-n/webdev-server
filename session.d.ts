import "express-session";

declare module "express-session" {
  interface SessionData {
    currentUser?: { _id: string; username: string };
  }
}
