import bcrypt from "bcryptjs";
import { model, Schema } from "mongoose";
import crypto from 'crypto';
import { type } from "os";

const employerSchema = new Schema({
    companyname:{
        type: String,
        minLength: [4, 'Username must be at least 4 characters'],
        required: true,
    },
    
    password:{
        type: String,
        minLength:[5, 'Password must be more than 4 characters'],
        //required: true,
    },
    email: {
        type: String,
        unique: true,
        validate: {
            validator: function (value) {
                return value.includes('@')
            },
            message: (props) => `${props.value} is not a valid email`
        }
    },
    contact: {
        type: Number
    },
    location: {
        type: String
    },
   aboutcompany: {
    type: String
   },
   profilepic: String,

    role: {
        type: String,
        enum: [ 'employer']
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
        enum: ['local', 'google', 'linkedin'],
        default: 'local',
    },
    resetPasswordToken: String,
    resetPasswordTokenExpire: Date,
    
}, {timestamps: true});



employerSchema.pre('save', async function (next) {
    if(!this.isModified('password')) return next();

    if(!this.isModified('password') || !this.password) next()

    this.password = await bcrypt.hash(this.password, 10);
    next();
});

employerSchema.post('save', async function() {
    console.log('data just got saved');
});


employerSchema.methods.compareTwoPasswords = async function (inputtedPassword, dbPassword) {
    return bcrypt.compare(inputtedPassword, dbPassword)
}


employerSchema.methods.generatePasswordResetToken = function () {
    const resetToken = crypto.randomBytes(16).toString('hex');

    this.resetPasswordToken = crypto.createHash('sha256').
    update(resetToken).digest('hex');
    this.resetPasswordTokenExpire = Date.now() + 7 * 60 * 60 * 1000;

    return resetToken;
    
}




const Employer = model('Employer', employerSchema);

export default Employer;