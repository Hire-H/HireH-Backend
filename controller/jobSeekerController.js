import JobSeeker from "../models/jobSeekerModel.js";
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs';
import crypto from 'crypto'
import Job from "../models/postJob.js";
import { sendMail } from "../config/sendMail.js";


export const addJobSeeker = async (req, res, next) => {
    const { firstname, lastname, password, email, contact, location, skills } = req.body;

    if (!firstname || !lastname || !password || !email || !contact || !location || !skills) {
        const error = new Error('all fields are required');
        error.statusCode = 400;
        return next(error);
    }

    try {
        const jobSeeker = await JobSeeker.create(req.body);

        const token = jwt.sign({ id: jobSeeker._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.cookie('jwt', token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000,
            secure: process.env.NODE_ENV === 'production',
        });

        res.status(201).json({
            success: true,
            statusCode: 200,
            jobSeeker
        })
    } catch (error) {
        next(error);
    }
}


export const jobSeekerLogin = async (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        const error = new Error('username or password are required');
        error.statusCode = 400;
        return next(error);
    }

    try {
        const jobSeeker = await JobSeeker.findOne({ email });

        if (!jobSeeker) {
            const error = new Error('Incorrect username or password');
            error.statusCode = 401;
            return next(error);
        }

        const isMatched = await bcrypt.compare(password, jobSeeker.password)

        if (!isMatched) {
            const error = new Error('Incorrect or password');
            error.statusCode = 400;
            return next(error);
        }

        const token = jwt.sign({ id: jobSeeker._id }, process.env.JWT_SECRET, { expiresIn: '40m' });

        const refreshToken = jwt.sign({ id: jobSeeker._id },
            process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' }
        )

        res.cookie('jwt', token, {
            httpOnly: true,
            maxAge: 40 * 60 * 1000,
            secure: process.env.NODE_ENV === 'production',
        });

        res.cookie('refreshJwt', refreshToken, {
            maxAge: 7 * 24 * 60 * 60 * 1000,//7days
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
        })

        res.status(200).json({
            success: true,
            statusCode: 200,
            jobSeeker
        });
    } catch (error) {
        next(error);
    }
}


export const jobSeekerInfo = async (req, res, next) => {
    const token = req.cookies.jwt;

    try {
        if (!token) {
            const error = new Error('You are not logged in');
            error.status = 404;
            return next(error);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const jobSeeker = await JobSeeker.findById(decoded.id).select('-password');

        if (!jobSeeker) {
            const error = new Error('The jobSeeker with the given token does not exist');
            error.statusCode = 401;
            return next(error);
        }

        res.status(200).json({
            success: true,
            statusCode: 200,
            jobSeeker
        })
    } catch (error) {
        next(error);
    }
}

export const jobSeekerForgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        const jobseeker = await JobSeeker.findOne({ email });

        if (!jobseeker) {
            const error = new Error('We could not find a jobSeeker with the given email');
            error.statusCode = 404;
            return next(error);
        }

        const resetToken = jobseeker.generatePasswordResetToken();
        await jobseeker.save({ validateBeforeSave: false });

        const resetUrl = `${req.protocol}://localhost:5173/jresetpassword/${resetToken}`;

        const subject = `There has been a password reset request, follow the link provided`;

        const html = `<p> This is the reset link </p>
                    <a href="${resetUrl}"
                    target="_blank"> Follow Link </a>`

        try {
            sendMail({
                to: jobseeker.email,
                subject,
                html,
            });

            res.status(200).json({
                success: true,
                message: 'Link has been sent to your email successfully'
            })
        } catch (error) {
            jobseeker.resetPasswordToken = undefined;
            jobseeker.resetPasswordTokenExpire = undefined;
            jobseeker.save({ validateBeforeSave: true });
            next(error);
        }

    } catch (error) {
        next(error);
    }
}


export const jobSeekerResetPassword = async (req, res, next) => {
    try {
        const { resetPasswordToken } = req.params;
        const hashed = crypto.createHash('sha256').update(resetPasswordToken).digest('hex');

        const jobseeker = await JobSeeker.findOne({ resetPasswordToken: hashed, resetPasswordTokenExpire: { $gt: Date.now() } });

        if (!jobseeker) {
            const error = new Error('The link or token has expired');
            error.statusCode = 400;
            return next(error);
        }

        jobseeker.password = req.body.password;
        jobseeker.resetPasswordToken = undefined;
        jobseeker.resetPasswordTokenExpire = undefined;

        await jobseeker.save();

        res.status(200).json({
            success: true,
            message: 'password reset successful'
        })
    } catch (error) {
        next(error);
    }
}

export const jobSeekerLogout = async (req, res, next) => {
    try {
        res.clearCookie('jwt', {
            httpOnly: true,
            maxAge: 0,
            secure: process.env.NODE_ENV === 'production',
        });

        res.status(200).json({
            success: true,
            statusCode: 200,

        })
    } catch (error) {
        next(error);
    }
};


export const updateJobSeekerProfile = async (req, res) => {
  try {
    const jobSeekerId = req.body.id; // manually pass it for now
    const updatedData = req.body;

    const jobSeeker = await JobSeeker.findByIdAndUpdate(
      jobSeekerId,
      updatedData,
      { new: true }
    );

    if (!jobSeeker) {
      return res.status(404).json({ success: false, message: "JobSeeker not found" });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      jobSeeker,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message,
    });
  }
};


export const pictureUpload = async (req, res, next) => {
  try {
    const jobSeeker = await JobSeeker.findById(req.jobSeeker._id);

    if (!jobSeeker) {
      return res.status(404).json({
        success: false,
        message: "Job seeker not found",
      });
    }

    jobSeeker.profilepic = `uploads/${req.file.filename}`;
    await jobSeeker.save();

    
    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Picture uploaded successfully",
      jobSeeker,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({
      success: false,
      message: "Upload failed",
    });
  }
};


export const getRecommendedJobs = async (req, res) => {
  try {
    const jobSeekerId = req.query.id || req.params.id;

    if (!jobSeekerId) {
      return res.status(400).json({ success: false, message: "Job seeker ID is required" });
    }

    const jobSeeker = await JobSeeker.findById(jobSeekerId);

    if (!jobSeeker) {
      return res.status(404).json({ success: false, message: "Job seeker not found" });
    }

    // Match by location (case-insensitive) or skills overlap
    const recommendedJobs = await Job.find({
      $or: [
        { location: { $regex: new RegExp(jobSeeker.location, "i") } },
        { skillsRequired: { $in: jobSeeker.skills } },
      ],
    })
      .populate("company", "companyname")
      .limit(6);

    res.status(200).json({
      success: true,
      message: "Recommended jobs fetched successfully",
      jobs: recommendedJobs,
    });
  } catch (error) {
    console.error("Error in getRecommendedJobs:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const applyForJob = async (req, res) => {
  try {
    const { jobId, jobSeekerId } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "CV upload is required" });
    }

    const job = await Job.findById(jobId);
    const jobSeeker = await JobSeeker.findById(jobSeekerId);

    if (!job || !jobSeeker) {
      return res.status(404).json({ message: "Job or Job Seeker not found" });
    }

    // Check if already applied
    const alreadyApplied = job.applicants.some(
      (app) => app.jobSeeker.toString() === jobSeekerId
    );
    if (alreadyApplied) {
      return res.status(400).json({ message: "You have already applied for this job" });
    }

    // Add applicant info
    job.applicants.push({
      jobSeeker: jobSeekerId,
      cv: req.file.path,
    });
    await job.save();

    //  Add job to jobseeker’s appliedJobs
    if (!jobSeeker.appliedJobs.includes(jobId)) {
      jobSeeker.appliedJobs.push(jobId);
      await jobSeeker.save();
    }

    res.status(200).json({
      message: "CV submitted successfully!",
      job,
    });
  } catch (error) {
    console.error("Error applying for job:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
