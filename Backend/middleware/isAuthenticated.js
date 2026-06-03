import jwt from "jsonwebtoken";

const isAuthenticated = async (req, res, next) => {
    try {
        let token = req.cookies.token || req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "User not authenticated",
                success: false,
            });
        }
        const decode = await jwt.verify(token, process.env.JWT_SECRET);
        if (!decode) {
            return res.status(401).json({
                message: "Invalid token",
                success: false,
            });
        }
        req.user = { _id: decode.userId };
        next();
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error during authentication",
            success: false,
        });
    }
};

export default isAuthenticated;
