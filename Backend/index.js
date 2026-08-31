import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import connectDB from "./utils/db.js";
import userRoute from "./routes/user.routes.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";
import resumeRoute from "./routes/resume.routes.js";
import tokenRoute from "./routes/token.routes.js";
import jobfinderRoute from "./routes/jobfinder.route.js";
import { isEmailConfigured } from "./services/email.service.js";
dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) }); // load Backend/.env reliably
const app = express();

//API
// app.get("/", (req, res) => {
//     return res.status(200).json({
//         message: "WELCOME TO API!-Balay",
//         timestamp: new Date().toISOString(),
//         success: true,
//     });
// });

//middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());

const corsOptions = {
    origin: ["http://localhost:5173", "http://localhost:5121"],
    credentials: true,
};

app.use(cors(corsOptions));

const PORT = process.env.PORT || 5001;//port 5001 or 5011

// api's
app.use("/api/user", userRoute);
app.use("/api/company", companyRoute);
app.use("/api/job", jobRoute);
app.use("/api/application", applicationRoute);
app.use("/api/resume", resumeRoute);
app.use("/api/token", tokenRoute);
app.use("/api/jobfinder", jobfinderRoute);
app.use("/api/user/jobfinder", jobfinderRoute);

//"http://localhost:5011/api/users/register/profile/update"
// "http://localhost:5011/api/users/login"

app.listen(PORT, () => {
    connectDB();
    console.log(`Server is running on port ${PORT}`);
    if (isEmailConfigured()) {
        console.log("Email service: configured ✓");
    } else {
        console.warn("Email service: NOT configured — OTP will show in server console / verify page (dev mode).");
        console.warn("Set EMAIL_USER and EMAIL_PASS in Backend/.env (Gmail App Password).");
    }
});