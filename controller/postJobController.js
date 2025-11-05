import Job from "../models/postJob.js"; // make sure this path is correct

export const postJob = async (req, res, next) => {
  try {
    const { title, description, location, salary, skills } = req.body;

    const newJob = await Job.create({
      title,
      description,
      location,
      salary,
      skills, // already an array
      company: req.employer._id,
    });

    res.status(201).json({
      success: true,
      message: "Job posted successfully",
      job: newJob,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ company: req.employer._id });
    res.status(200).json({
      success: true,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate("company", "companyname profilepic"); 
    res.status(200).json({ success: true, jobs });
  } catch (err) {
    console.error("Error fetching jobs:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};


export const updateJob = async (req, res, next) => {
  try {
    const { id } = req.params; // job ID
    const { title, description, location, salary, skills } = req.body;

    // Only allow employer who posted it to edit
    const job = await Job.findOneAndUpdate(
      { _id: id, company: req.employer._id },
      { title, description, location, salary, skills },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or not authorized to edit",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    const job = await Job.findOneAndDelete({
      _id: id,
      company: req.employer._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or not authorized to delete",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};



