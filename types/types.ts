import "express-session";
import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";


declare module "express-session" {
    interface SessionData {
        isLoggedIn?: boolean;
        userId?: string;
    }
}
