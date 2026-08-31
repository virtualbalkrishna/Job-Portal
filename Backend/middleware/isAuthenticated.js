import jwt from "jsonwebtoken";

// Middleware to verify if a user is authenticated before allowing them to access protected routes
const isAuthenticated = async (req, res, next) => {
    try {
        // Try to get the token from cookies first, fallback to the Authorization header (Bearer token)
        let token = req.cookies.token || req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "User not authenticated",
                success: false,
            });
        }
        // Verify the token using the secret key to ensure it hasn't been tampered with and isn't expired
        const decode = await jwt.verify(token, process.env.JWT_SECRET);
        if (!decode) {
            return res.status(401).json({
                message: "Invalid token",
                success: false,
            });
        }
        // Attach the user ID to the request object so subsequent controllers know who is making the request
        req.user = { _id: decode.userId };
        // Pass control to the next middleware or controller function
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
