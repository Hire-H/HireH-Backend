import jwt from "jsonwebtoken";
import JobSeeker from "../models/jobSeekerModel.js";


export const protectJobSeeker = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const jobSeeker = await JobSeeker.findById(decoded.id).select("-password");

    if (!jobSeeker) {
      return res.status(401).json({ message: "JobSeeker not found" });
    }

    req.jobSeeker = jobSeeker; 
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};
