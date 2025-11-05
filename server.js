import express from 'express';
import cors from 'cors';
import path from 'path';
import connectDb from './config/db.js';
import { errorHandler } from './middlewares/errorHandling.js';
import { notFound } from './middlewares/notFound.js';
import adminRoute from './routes/adminRoute.js'
import employerRoute from './routes/employerRoute.js'
import jobSeekerRoute from './routes/jobseekerRoute.js'
import postJobRoute from './routes/postJobRoute.js'
import appliedJobsRoute from './routes/appliedJobsRoute.js'
import cookieParser from 'cookie-parser';

const app = express();
const PORT = process.env.PORT || 7000;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))

app.use(cookieParser());
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));

app.use('/api/auth', adminRoute);
app.use('/api/auth', employerRoute);
app.use('/api/auth', jobSeekerRoute);
app.use('/api/employer', postJobRoute)
app.use('/api/jobseeker', appliedJobsRoute)

app.use(errorHandler);
app.use(notFound);





app.listen(PORT, () => {
    connectDb();
    console.log(`Server running in ${process.env.NODE_ENV} on port ${PORT}`)
})