const express = require("express");
const multer = require("multer");
const path = require("path");
const Application = require("../models/application");
const { protect, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// File storage setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.fieldname === "photo") {
            cb(null, "uploads/photos/");
        } else if (file.fieldname === "document") {
            cb(null, "uploads/documents/");
        }
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueName + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Helper function to generate application number
function generateApplicationNumber() {
    const randomPart = Math.floor(10000 + Math.random() * 90000);
    return `CNI-${new Date().getFullYear()}-${randomPart}`;
}

// Create application with file upload
router.post(
    "/",
    upload.fields([
        { name: "photo", maxCount: 1 },
        { name: "document", maxCount: 1 }
    ]),
    async (req, res) => {
        try {
            const {
                fullName,
                dob,
                gender,
                region,
                phone,
                email,
                nationality,
                occupation,
                address
            } = req.body;

            const application = await Application.create({
                applicationNumber: generateApplicationNumber(),
                fullName,
                dob,
                gender,
                region,
                phone,
                email,
                nationality,
                occupation,
                address,
                passportPhoto: req.files.photo ? req.files.photo[0].filename : "",
                supportingDocument: req.files.document ? req.files.document[0].filename : ""
            });

            res.status(201).json({
                message: "Application submitted successfully",
                application
            });
        } catch (error) {
            console.error("Application upload error:", error);
            res.status(500).json({ message: error.message });
        }
    }
);

// Track application
router.get("/track/:applicationNumber", async (req, res) => {
    try {
        const application = await Application.findOne({
            applicationNumber: req.params.applicationNumber
        });

        if (!application) {
            return res.status(404).json({ message: "Application not found" });
        }

        res.json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all applications
router.get("/", protect, allowRoles("officer", "admin"), async (req, res) => {
    try {
        const applications = await Application.find().sort({ createdAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update application status
router.put("/:id/status", protect, allowRoles("officer", "admin"), async (req, res) => {
    try {
        const { status, message } = req.body;

        const application = await Application.findById(req.params.id);
        if (!application) {
            return res.status(404).json({ message: "Application not found" });
        }

        application.status = status || application.status;
        application.message = message || application.message;

        const updatedApplication = await application.save();

        res.json({
            message: "Application updated successfully",
            application: updatedApplication
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Dashboard summary
router.get("/summary/dashboard", protect, allowRoles("admin", "officer"), async (req, res) => {
    try {
        const total = await Application.countDocuments();
        const pending = await Application.countDocuments({ status: "Pending" });
        const approved = await Application.countDocuments({ status: "Approved" });
        const rejected = await Application.countDocuments({ status: "Rejected" });

        res.json({ total, pending, approved, rejected });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// Analytics by region
router.get("/analytics/regions", protect, allowRoles("admin", "officer"), async (req, res) => {
    try {
        const regionStats = await Application.aggregate([
            {
                $group: {
                    _id: "$region",
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        res.json(regionStats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Export all applications as CSV-style JSON source
router.get("/export/all", protect, allowRoles("admin", "officer"), async (req, res) => {
    try {
        const applications = await Application.find().sort({ createdAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
module.exports = router;