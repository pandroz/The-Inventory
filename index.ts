import fs from 'fs';
import https from 'https';
import path from 'path';
import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import session from 'express-session';
import { default as connectMongoDBSession} from 'connect-mongodb-session';
import flash from 'connect-flash';


// import cookieParser from 'cookie-parser';

import dotenv from 'dotenv';
dotenv.config();

import user from "#models/user.js";
import tgBot from "#services/telegramBot.js";

import { initJobs, stopJobs, getAgenda } from "#jobs/index.js"


const app = express();

const MongoDBStore = connectMongoDBSession(session);
const store = new MongoDBStore({
    uri: process.env.MONGO_URI || '',
    collection: 'sessions'
});

const SESSION_TIMEOUT_MS = 1000 * 60 * 60; // 1 hour

app.set('view engine', 'ejs');
app.set('views', 'views');

import authRoutes from '#routes/authRouter.js';
import webhookRoutes from '#routes/webhookRouter.js';
import inventoryRoutes from '#routes/inventoryRouter.js';
import todoRoutes from '#routes/todoRouter.js';
import shoppingManagerRoutes from '#routes/shoppingManagerRouter.js';
import apiRoutes from '#routes/apiRouter.js';
import errorRoutes from '#routes/errorRouter.js';
import userRoutes from '#routes/userRouter.js';
// import calendarRoutes from '#routes/calendar.js';
import dashboardRoutes from '#routes/dashboard.js';
