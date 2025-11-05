import jwt from "jsonwebtoken";
import Employer from "../models/employerModel.js";


export const protectEmployer = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const employer = await Employer.findById(decoded.id).select("-password");

    if (!employer) {
      return res.status(401).json({ message: "Employer not found" });
    }

    req.employer = employer; 
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};
