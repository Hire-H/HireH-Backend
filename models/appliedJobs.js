import mongoose from "mongoose";

const appliedJobSchema = new mongoose.Schema({
  jobSeeker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "JobSeeker",
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "postJob",
    required: true
  },
  appliedAt: { type: Date, default: Date.now },
});

export default mongoose.model("AppliedJob", appliedJobSchema);
