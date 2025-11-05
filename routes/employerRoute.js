import { Router } from "express";
import { addEmployer, employerForgotPassword,  employerInfo, employerLogin, employerLogout, employerResetPassword, getApplicantsForEmployer, getEmployerJobs, pictureUpload, updateEmployerProfile } from "../controller/employerController.js";
import { protectEmployer } from "../middlewares/protectEmployer.js";
import { picUpload } from "../config/picUpload.js";


const router = Router();

router.post('/esignup', addEmployer);
router.post('/elogin', employerLogin);
router.get('/einfo', employerInfo);
router.post('/eforgotPassword', employerForgotPassword);
router.post('/employer/resetpassword/:resetPasswordToken', employerResetPassword)
router.post('/elogout', employerLogout);
router.put("/update-profile", protectEmployer, updateEmployerProfile);
router.post("/eupload", protectEmployer, picUpload.single('logo'),  pictureUpload);
router.get("/jobs/:employerId", getEmployerJobs);
router.get("/applicants/:employerId", getApplicantsForEmployer);


export default router;