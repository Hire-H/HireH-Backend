import { Router } from "express";
import { getAppliedJobs } from "../controller/appliedJobsController.js";
import { protectJobSeeker } from "../middlewares/protectJobSeeker.js";

const router = Router();

router.get("/applied-jobs", protectJobSeeker, getAppliedJobs);


export default router;