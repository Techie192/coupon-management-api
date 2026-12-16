
const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: [true, "Coupon code is required"],
            unique: true,
            uppercase: true,
            trim: true
        },

        discountType: {
            type: String,
            required: [true, "Discount type is required"],
            enum: ["percentage", "fixed"]
        },

        discountValue: {
            type: Number,
            required: [true, "Discount value is required"],
            min: 0
        },

        minOrderAmount: {
            type: Number,
            required: [true, "Minimum order amount is required"],
            min: 0
        },

        maxDiscount: {
            type: Number,
            default: null,
            min: 0
        },

        expiryDate: {
            type: Date,
            required: [true, "Expiry date is required"]
        },

        usageLimit: {
            type: Number,
            required: [true, "Usage limit is required"],
            min: 1
        },

        usedCount: {
            type: Number,
            default: 0,
            min: 0
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

const Coupon = mongoose.model("Coupon", couponSchema);

module.exports = Coupon;
