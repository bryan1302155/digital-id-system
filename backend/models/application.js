const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
    applicationNumber: {
        type: String,
        unique: true
    },
    fullName: {
        type: String,
        required: true
    },
    dob: {
        type: String,
        required: true
    },
    gender: {
        type: String,
        required: true
    },
    region: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    nationality: {
        type: String,
        required: true
    },
    occupation: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    passportPhoto: {
        type: String,
        default: ""
    },
    supportingDocument: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    },
    message: {
        type: String,
        default: "Your application has been received and is under review."
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Application", applicationSchema);