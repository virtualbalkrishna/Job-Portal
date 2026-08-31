import { User } from "../models/user.model.js";

const isAdmin = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false,
            });
        }

        if (user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin role required.",
                success: false,
            });
        }

        next();
    } catch (error) {
        console.error("isAdmin Error:", error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};

export default isAdmin;
