import { Router } from "express";
import { addJobSeeker, applyForJob, getRecommendedJobs, jobSeekerForgotPassword, jobSeekerInfo, jobSeekerLogin, jobSeekerLogout, jobSeekerResetPassword, pictureUpload, updateJobSeekerProfile } from "../controller/jobSeekerController.js";
import { protectJobSeeker } from "../middlewares/protectJobSeeker.js";
import { picUpload } from "../config/picUpload.js";
import { cvUpload } from "../config/cvUpload.js";



const router = Router();

router.post('/jsignup', addJobSeeker);
router.post('/jlogin', jobSeekerLogin);
router.get('/jinfo', jobSeekerInfo);
router.post('/jforgotPassword', jobSeekerForgotPassword);
router.post('/jobseeker/resetpassword/:resetPasswordToken', jobSeekerResetPassword)
router.post('/jlogout', jobSeekerLogout);
router.put("/jupdate-profile", protectJobSeeker, updateJobSeekerProfile);
router.post("/jupload", protectJobSeeker, picUpload.single('logo'),  pictureUpload);
router.get("/recommended-jobs",  getRecommendedJobs);
router.post("/apply", cvUpload.single("cv"), applyForJob);



export default router;