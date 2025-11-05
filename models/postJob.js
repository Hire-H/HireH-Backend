import { model, Schema } from "mongoose";

const jobSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    company: {
        type: Schema.Types.ObjectId,
        ref: "Employer",
        required: true
    },
      applicants: [
    {
      jobSeeker: {
        type: Schema.Types.ObjectId,
        ref: "JobSeeker",
      },
      cv: {
        type: String, // store CV path or URL
      },
      appliedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
    location: {type: String},
    salary:{type: String},
    skills: [String],
    createdAt: {
        type: Date,
        default: Date.now
    },
}, {timestamps: true});

const Job = model('postJob', jobSchema);
export default Job;