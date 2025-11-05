import { Router } from "express";
import { deleteJob, getAllJobs, getMyJobs, postJob, updateJob } from "../controller/postJobController.js";
import { protectEmployer } from "../middlewares/protectEmployer.js";

const router = Router();

router.post('/postjob', protectEmployer, postJob);
router.get("/myjobs", protectEmployer, getMyJobs);
router.get("/jobs", getAllJobs);
router.put('/edit-job/:id', protectEmployer, updateJob)
router.delete('/delete-job/:id', protectEmployer, deleteJob)

export default router;