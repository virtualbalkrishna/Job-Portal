import { User } from "../models/user.model.js";

const isVerifiedRecruiter = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false,
            });
        }

        if (user.role === "recruiter" && user.status !== "approved") {
            return res.status(403).json({
                message: "Your recruiter account is pending approval by an admin. You cannot perform this action yet.",
                success: false,
            });
        }

        next();
    } catch (error) {
        console.error("isVerifiedRecruiter Error:", error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};

export default isVerifiedRecruiter;
