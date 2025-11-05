import mongoose, { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const jobSeekerSchema = new Schema(
  {
    firstname: {
      type: String,
      minLength: [4, "Firstname must be at least 4 characters"],
      required: true,
    },
    lastname: {
      type: String,
      minLength: [4, "Lastname must be at least 4 characters"],
      required: true,
    },
    password: {
      type: String,
      minLength: [5, "Password must be more than 4 characters"],
      required: function () {
        return this.authProvider === "local";
      },
    },
    email: {
      type: String,
      unique: true,
      required: true,
      validate: {
        validator: function (value) {
          return value.includes("@");
        },
        message: (props) => `${props.value} is not a valid email`,
      },
    },
    contact: {
      type: String,
    },
    location: {
      type: String,
    },
    skills: {
      type: [String],
      default: [],
    },
    profilepic: {
      type: String
    },
    cv: {
      type: String,
    },
    savedJobs: [
      {
        type: Schema.Types.ObjectId,
        ref: "postJob",
      },
    ],
    appliedJobs: [
  {
    type: Schema.Types.ObjectId,
    ref: "postJob",
  },
],

    role: {
      type: String,
      enum: ["jobSeeker"],
      default: "jobSeeker",
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    linkedinId: {
      type: String,
      unique: true,
      sparse: true,
    },
    authProvider: {
      type: String,
      enum: ["local", "google", "linkedin"],
      default: "local",
    },
    resetPasswordToken: String,
    resetPasswordTokenExpire: Date,
  },
  { timestamps: true }
);

jobSeekerSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

jobSeekerSchema.methods.compareTwoPasswords = async function (
  inputtedPassword,
  dbPassword
) {
  return bcrypt.compare(inputtedPassword, dbPassword);
};


jobSeekerSchema.methods.generatePasswordResetToken = function () {
  const resetToken = crypto.randomBytes(16).toString("hex");

  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.resetPasswordTokenExpire = Date.now() + 7 * 60 * 60 * 1000; // 7 hours
  return resetToken;
};

const JobSeeker = model("JobSeeker", jobSeekerSchema);
export default JobSeeker;
