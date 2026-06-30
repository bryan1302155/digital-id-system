const API_BASE_URL = "http://localhost:5000/api";

console.log("Digital National ID frontend loaded successfully.");

// =========================
// SIGN UP
// =========================
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const message = document.getElementById("signupMessage");

        const data = {
            fullName: document.getElementById("signup-name").value.trim(),
            email: document.getElementById("signup-email").value.trim(),
            password: document.getElementById("signup-password").value.trim(),
            role: "citizen"
        };

        if (!data.fullName || !data.email || !data.password) {
            message.className = "message error";
            message.textContent = "Please fill in all fields.";
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                message.className = "message error";
                message.textContent = result.message || "Signup failed";
                return;
            }

            message.className = "message success";
            message.textContent = "Account created successfully. You can now log in.";
            signupForm.reset();
        } catch (error) {
            message.className = "message error";
            message.textContent = "Server error. Please try again.";
        }
    });
}

// =========================
// LOGIN
// =========================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const message = document.getElementById("loginMessage");

        const data = {
            email: document.getElementById("user-email").value.trim(),
            password: document.getElementById("user-password").value.trim()
        };

        if (!data.email || !data.password) {
            message.className = "message error";
            message.textContent = "Please enter your email and password.";
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                message.className = "message error";
                message.textContent = result.message || "Login failed";
                return;
            }

            localStorage.setItem("token", result.token);
            localStorage.setItem("user", JSON.stringify(result.user));

            message.className = "message success";
            message.textContent = "Login successful.";

            if (result.user.role === "admin" || result.user.role === "officer") {
                window.location.href = "dashboard.html";
            } else {
                window.location.href = "register.html";
            }
        } catch (error) {
            message.className = "message error";
            message.textContent = "Server error. Please try again.";
        }
    });
}

// =========================
// APPLICATION REGISTRATION
// =========================
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const message = document.getElementById("registerMessage");

        const formData = new FormData();
        formData.append("fullName", document.getElementById("fullname").value.trim());
        formData.append("dob", document.getElementById("dob").value);
        formData.append("gender", document.getElementById("gender").value);
        formData.append("region", document.getElementById("region").value);
        formData.append("phone", document.getElementById("phone").value.trim());
        formData.append("email", document.getElementById("email").value.trim());
        formData.append("nationality", document.getElementById("nationality").value.trim());
        formData.append("occupation", document.getElementById("occupation").value.trim());
        formData.append("address", document.getElementById("address").value.trim());

        const photoFile = document.getElementById("photo").files[0];
        const documentFile = document.getElementById("document").files[0];

        if (photoFile) {
            formData.append("photo", photoFile);
        }

        if (documentFile) {
            formData.append("document", documentFile);
        }

        try {
            const response = await fetch(`${API_BASE_URL}/applications`, {
                method: "POST",
                body: formData
            });

            const result = await response.json();

            if (!response.ok) {
                message.className = "message error";
                message.textContent = result.message || "Application submission failed";
                return;
            }

            message.className = "message success";
            message.textContent = `Application submitted successfully. Your application number is ${result.application.applicationNumber}`;
            registerForm.reset();
        } catch (error) {
            message.className = "message error";
            message.textContent = "Server error. Please try again.";
        }
    });
}

// =========================
// TRACK APPLICATION
// =========================
const trackForm = document.getElementById("trackForm");

if (trackForm) {
    trackForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const appNumber = document.getElementById("app-number").value.trim();
        const message = document.getElementById("trackMessage");
        const statusResult = document.getElementById("statusResult");

        if (!appNumber) {
            message.className = "message error";
            message.textContent = "Please enter an application number.";
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/applications/track/${appNumber}`);
            const result = await response.json();

            if (!response.ok) {
                message.className = "message error";
                message.textContent = result.message || "Application not found";
                return;
            }

            message.className = "message success";
            message.textContent = "Application found.";

           statusResult.innerHTML = `
    <h3>Application Details</h3>
    <p><strong>Applicant Name:</strong> ${result.fullName}</p>
    <p><strong>Application Number:</strong> ${result.applicationNumber}</p>
    <p><strong>Status:</strong> <span class="status ${result.status.toLowerCase()}">${result.status}</span></p>
    <p><strong>Update:</strong> ${result.message}</p>
    ${
        result.status === "Approved"
            ? `<p><a class="btn" href="id-card.html">Go to Digital ID Card Page</a></p>`
            : ""
    }
`;
        } catch (error) {
            message.className = "message error";
            message.textContent = "Server error. Please try again.";
        }
    });
}
// =========================
// OFFICER PANEL - LOAD APPLICATIONS
// =========================
const applicationsTableBody = document.getElementById("applicationsTableBody");

if (applicationsTableBody) {
    loadApplications();
}

async function loadApplications() {
    const token = localStorage.getItem("token");

    if (!token) {
        applicationsTableBody.innerHTML = `
            <tr>
                <td colspan="5">You must log in first.</td>
            </tr>
        `;
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/applications`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            applicationsTableBody.innerHTML = `
                <tr>
                    <td colspan="5">${result.message || "Failed to load applications."}</td>
                </tr>
            `;
            return;
        }

        if (result.length === 0) {
            applicationsTableBody.innerHTML = `
                <tr>
                    <td colspan="5">No applications found.</td>
                </tr>
            `;
            return;
        }

        applicationsTableBody.innerHTML = "";

        result.forEach((application) => {
            applicationsTableBody.innerHTML += `
                <tr>
                    <td>${application.applicationNumber}</td>
                    <td>${application.fullName}</td>
                    <td>${application.region}</td>
                    <td>${application.status}</td>
                    <td>
                        <button class="btn" onclick="updateApplicationStatus('${application._id}', 'Approved')">Approve</button>
                        <button class="btn btn-light" onclick="updateApplicationStatus('${application._id}', 'Rejected')">Reject</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        applicationsTableBody.innerHTML = `
            <tr>
                <td colspan="5">Server error while loading applications.</td>
            </tr>
        `;
    }
}

async function updateApplicationStatus(applicationId, newStatus) {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("You must log in first.");
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/applications/${applicationId}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
           body: JSON.stringify({
    status: newStatus,
    message: newStatus === "Approved"
        ? "Congratulations. Your application has been approved and your digital ID can now be generated."
        : "Your application has been rejected. Please review your submitted information and documents."
})
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Failed to update application.");
            return;
        }

        alert(`Application ${newStatus.toLowerCase()} successfully.`);
        loadApplications();
    } catch (error) {
        alert("Server error while updating application.");
    }
}
// =========================
// DASHBOARD - LOAD SUMMARY
// =========================
const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const approvedCount = document.getElementById("approvedCount");
const rejectedCount = document.getElementById("rejectedCount");

if (totalCount && pendingCount && approvedCount && rejectedCount) {
    loadDashboardSummary();
}

async function loadDashboardSummary() {
    const token = localStorage.getItem("token");

    if (!token) {
        totalCount.textContent = "!";
        pendingCount.textContent = "!";
        approvedCount.textContent = "!";
        rejectedCount.textContent = "!";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/applications/summary/dashboard`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            totalCount.textContent = "Err";
            pendingCount.textContent = "Err";
            approvedCount.textContent = "Err";
            rejectedCount.textContent = "Err";
            return;
        }

        totalCount.textContent = result.total;
        pendingCount.textContent = result.pending;
        approvedCount.textContent = result.approved;
        rejectedCount.textContent = result.rejected;
    } catch (error) {
        totalCount.textContent = "Err";
        pendingCount.textContent = "Err";
        approvedCount.textContent = "Err";
        rejectedCount.textContent = "Err";
    }
}
// =========================
// LOGOUT
// =========================
function logoutUser() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
}
// =========================
// PAGE PROTECTION
// =========================
function protectAdminPages() {
    const currentPage = window.location.pathname.split("/").pop();
    const user = JSON.parse(localStorage.getItem("user"));

    const adminPages = ["officer.html", "dashboard.html"];

    if (adminPages.includes(currentPage)) {
        if (!user || (user.role !== "admin" && user.role !== "officer")) {
            alert("Access denied. Admin or officer account required.");
            window.location.href = "login.html";
        }
    }
}

protectAdminPages();
// =========================
// SHOW LOGGED-IN USER
// =========================
function showLoggedInUser() {
    const user = JSON.parse(localStorage.getItem("user"));
    const userInfo = document.getElementById("userInfo");

    if (user && userInfo) {
        userInfo.textContent = `Welcome, ${user.fullName} (${user.role})`;
    }
}

showLoggedInUser();
// =========================
// DIGITAL ID CARD
// =========================
const idCardForm = document.getElementById("idCardForm");

if (idCardForm) {
    idCardForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const appNumber = document.getElementById("id-app-number").value.trim();
        const message = document.getElementById("idCardMessage");
        const digitalIdCard = document.getElementById("digitalIdCard");

        if (!appNumber) {
            message.className = "message error";
            message.textContent = "Please enter an application number.";
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/applications/track/${appNumber}`);
            const result = await response.json();

            if (!response.ok) {
                message.className = "message error";
                message.textContent = result.message || "Application not found.";
                digitalIdCard.style.display = "none";
                return;
            }

            if (result.status !== "Approved") {
                message.className = "message error";
                message.textContent = "Only approved applications can generate an ID card.";
                digitalIdCard.style.display = "none";
                return;
            }

            const issuedDate = new Date(result.updatedAt || result.createdAt).toLocaleDateString();
            const generatedIdNumber = `CMR-ID-${result.applicationNumber.split("-").pop()}`;

            document.getElementById("card-id-number").textContent = generatedIdNumber;
            document.getElementById("card-fullname").textContent = result.fullName;
            document.getElementById("card-application-number").textContent = result.applicationNumber;
            document.getElementById("card-nationality").textContent = result.nationality;
            document.getElementById("card-region").textContent = result.region;
            document.getElementById("card-dob").textContent = result.dob;
            document.getElementById("card-gender").textContent = result.gender;
            document.getElementById("card-status").textContent = result.status;
            document.getElementById("card-issued-date").textContent = issuedDate;

            const cardPhoto = document.getElementById("card-photo");

            if (result.passportPhoto) {
                cardPhoto.src = `http://localhost:5000/uploads/photos/${result.passportPhoto}`;
            } else {
                cardPhoto.src = "";
                cardPhoto.alt = "No photo uploaded";
            }

            message.className = "message success";
            message.textContent = "Digital ID card generated successfully.";
            digitalIdCard.style.display = "block";
        } catch (error) {
            message.className = "message error";
            message.textContent = "Server error. Please try again.";
            digitalIdCard.style.display = "none";
        }
    });
}// =========================
// REGION ANALYTICS
// =========================
const regionAnalyticsBody = document.getElementById("regionAnalyticsBody");

if (regionAnalyticsBody) {
    loadRegionAnalytics();
}

async function loadRegionAnalytics() {
    const token = localStorage.getItem("token");

    if (!token) {
        regionAnalyticsBody.innerHTML = `
            <tr>
                <td colspan="2">Login required.</td>
            </tr>
        `;
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/applications/analytics/regions`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            regionAnalyticsBody.innerHTML = `
                <tr>
                    <td colspan="2">${result.message || "Failed to load analytics."}</td>
                </tr>
            `;
            return;
        }

        if (result.length === 0) {
            regionAnalyticsBody.innerHTML = `
                <tr>
                    <td colspan="2">No analytics data available.</td>
                </tr>
            `;
            return;
        }

        regionAnalyticsBody.innerHTML = "";

        result.forEach((item) => {
            regionAnalyticsBody.innerHTML += `
                <tr>
                    <td>${item._id || "Unknown"}</td>
                    <td>${item.count}</td>
                </tr>
            `;
        });
    } catch (error) {
        regionAnalyticsBody.innerHTML = `
            <tr>
                <td colspan="2">Server error while loading region analytics.</td>
            </tr>
        `;
    }
}

// =========================
// EXPORT CSV
// =========================
async function exportApplicationsToCSV() {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Login required.");
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/applications/export/all`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Export failed.");
            return;
        }

        if (!result.length) {
            alert("No applications to export.");
            return;
        }

        const headers = [
            "Application Number",
            "Full Name",
            "Date of Birth",
            "Gender",
            "Region",
            "Phone",
            "Email",
            "Nationality",
            "Occupation",
            "Address",
            "Status",
            "Message"
        ];

        const rows = result.map(app => [
            app.applicationNumber,
            app.fullName,
            app.dob,
            app.gender,
            app.region,
            app.phone,
            app.email,
            app.nationality,
            app.occupation,
            app.address,
            app.status,
            app.message
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map(row =>
                row.map(value => `"${String(value || "").replace(/"/g, '""')}"`).join(",")
            )
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "applications_export.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        alert("Server error while exporting CSV.");
    }
}