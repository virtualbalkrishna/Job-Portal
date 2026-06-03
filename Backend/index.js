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
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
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



//"http://localhost:5011/api/users/register/profile/update"
// "http://localhost:5011/api/users/login"

app.listen(PORT, () => {
    connectDB();
    console.log(`Server is running on port ${PORT}`);
});