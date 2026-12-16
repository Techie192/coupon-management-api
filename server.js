
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

// Import configuration, routes and middleware
const connectDB = require("./config/db");
const couponRoutes = require("./routes/couponRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());

// Health check route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Coupon Management API is running!"
    });
});

// Coupon routes
app.use("/api/coupons", couponRoutes);

// Handle undefined routes
app.use((req, res, next) => {
    const error = new Error(`Route not found: ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});

// Global error-handling middleware (must be last)
app.use(errorMiddleware);

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5001;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
