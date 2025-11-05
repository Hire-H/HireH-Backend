
import JobSeeker from "../models/jobSeekerModel.js";

export const getAppliedJobs = async (req, res) => {
  try {
    const jobSeekerId = req.jobSeeker._id;
    const jobSeeker = await JobSeeker.findById(jobSeekerId)
      .populate({
        path: "appliedJobs",
        select: "title description location type salary company", // optional fields
        populate: { path: "company", select: "companyname" },
      });

    res.status(200).json({
      success: true,
      jobs: jobSeeker.appliedJobs || [],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to fetch applied jobs" });
  }
};


