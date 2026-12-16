
const mongoose = require("mongoose");
const Coupon = require("../models/Coupon");

// ==========================================
// 1. CREATE COUPON
// ==========================================

const createCoupon = async (req, res, next) => {
    try {
        const {
            code,
            discountType,
            discountValue,
            minOrderAmount,
            maxDiscount,
            expiryDate,
            usageLimit,
            status
        } = req.body;

        if (
            !code ||
            !discountType ||
            discountValue === undefined ||
            minOrderAmount === undefined ||
            !expiryDate ||
            usageLimit === undefined
        ) {
            res.status(400);
            throw new Error("Please provide all required coupon fields");
        }

        const couponCode = code.trim().toUpperCase();

        if (!["percentage", "fixed"].includes(discountType)) {
            res.status(400);
            throw new Error("Discount type must be percentage or fixed");
        }

        if (
            !Number.isFinite(Number(discountValue)) ||
            Number(discountValue) <= 0
        ) {
            res.status(400);
            throw new Error("Discount value must be greater than zero");
        }

        if (
            discountType === "percentage" &&
            Number(discountValue) > 100
        ) {
            res.status(400);
            throw new Error("Percentage discount cannot exceed 100");
        }

        if (
            !Number.isFinite(Number(minOrderAmount)) ||
            Number(minOrderAmount) < 0
        ) {
            res.status(400);
            throw new Error("Minimum order amount must be zero or greater");
        }

        if (
            !Number.isInteger(Number(usageLimit)) ||
            Number(usageLimit) < 1
        ) {
            res.status(400);
            throw new Error("Usage limit must be a positive integer");
        }

        const parsedExpiry = new Date(expiryDate);

        if (Number.isNaN(parsedExpiry.getTime())) {
            res.status(400);
            throw new Error("Please provide a valid expiry date");
        }

        if (parsedExpiry <= new Date()) {
            res.status(400);
            throw new Error("Expiry date must be in the future");
        }

        if (
            maxDiscount !== undefined &&
            maxDiscount !== null &&
            (
                !Number.isFinite(Number(maxDiscount)) ||
                Number(maxDiscount) < 0
            )
        ) {
            res.status(400);
            throw new Error("Maximum discount must be zero or greater");
        }

        if (
            status !== undefined &&
            !["active", "inactive"].includes(status)
        ) {
            res.status(400);
            throw new Error("Invalid coupon status");
        }

        const existingCoupon = await Coupon.findOne({
            code: couponCode
        });

        if (existingCoupon) {
            res.status(409);
            throw new Error("Coupon code already exists");
        }

        const coupon = await Coupon.create({
            code: couponCode,
            discountType,
            discountValue: Number(discountValue),
            minOrderAmount: Number(minOrderAmount),
            maxDiscount,
            expiryDate: parsedExpiry,
            usageLimit: Number(usageLimit),
            status
        });

        res.status(201).json({
            success: true,
            message: "Coupon created successfully",
            data: coupon
        });

    } catch (error) {
        if (error.code === 11000) {
            res.status(409);
            error.message = "Coupon code already exists";
        }

        next(error);
    }
};


// ==========================================
// 2. GET ALL COUPONS
// ==========================================

const getAllCoupons = async (req, res, next) => {
    try {
        const coupons = await Coupon.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: coupons.length,
            data: coupons
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// 3. GET COUPON BY ID
// ==========================================

const getCouponById = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            res.status(400);
            throw new Error("Invalid coupon ID");
        }

        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {
            res.status(404);
            throw new Error("Coupon not found");
        }

        res.status(200).json({
            success: true,
            data: coupon
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// 4. UPDATE COUPON
// ==========================================

const updateCoupon = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            res.status(400);
            throw new Error("Invalid coupon ID");
        }

        const allowedFields = [
            "code",
            "discountType",
            "discountValue",
            "minOrderAmount",
            "maxDiscount",
            "expiryDate",
            "usageLimit",
            "status"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            res.status(400);
            throw new Error("No valid fields provided for update");
        }

        // Normalize coupon code
        if (updates.code !== undefined) {
            if (
                typeof updates.code !== "string" ||
                !updates.code.trim()
            ) {
                res.status(400);
                throw new Error("Invalid coupon code");
            }

            updates.code = updates.code.trim().toUpperCase();
        }

        // Validate discount type
        if (
            updates.discountType !== undefined &&
            !["percentage", "fixed"].includes(updates.discountType)
        ) {
            res.status(400);
            throw new Error("Invalid discount type");
        }

        // Validate discount value
        if (updates.discountValue !== undefined) {
            if (
                !Number.isFinite(Number(updates.discountValue)) ||
                Number(updates.discountValue) <= 0
            ) {
                res.status(400);
                throw new Error("Discount value must be greater than zero");
            }

            updates.discountValue = Number(updates.discountValue);
        }

        // Validate percentage using existing or updated values
        const currentCoupon = await Coupon.findById(req.params.id);

        if (!currentCoupon) {
            res.status(404);
            throw new Error("Coupon not found");
        }

        const finalDiscountType =
            updates.discountType !== undefined
                ? updates.discountType
                : currentCoupon.discountType;

        const finalDiscountValue =
            updates.discountValue !== undefined
                ? updates.discountValue
                : currentCoupon.discountValue;

        if (
            finalDiscountType === "percentage" &&
            Number(finalDiscountValue) > 100
        ) {
            res.status(400);
            throw new Error("Percentage discount cannot exceed 100");
        }

        // Validate minimum order amount
        if (updates.minOrderAmount !== undefined) {
            if (
                !Number.isFinite(Number(updates.minOrderAmount)) ||
                Number(updates.minOrderAmount) < 0
            ) {
                res.status(400);
                throw new Error("Invalid minimum order amount");
            }

            updates.minOrderAmount = Number(updates.minOrderAmount);
        }

        // Validate usage limit
        if (updates.usageLimit !== undefined) {
            if (
                !Number.isInteger(Number(updates.usageLimit)) ||
                Number(updates.usageLimit) < 1
            ) {
                res.status(400);
                throw new Error("Usage limit must be a positive integer");
            }

            if (Number(updates.usageLimit) < currentCoupon.usedCount) {
                res.status(400);
                throw new Error("Usage limit cannot be less than used count");
            }

            updates.usageLimit = Number(updates.usageLimit);
        }

        // Validate coupon status
        if (
            updates.status !== undefined &&
            !["active", "inactive"].includes(updates.status)
        ) {
            res.status(400);
            throw new Error("Invalid coupon status");
        }

        // Validate expiry date
        if (updates.expiryDate !== undefined) {
            const date = new Date(updates.expiryDate);

            if (
                Number.isNaN(date.getTime()) ||
                date <= new Date()
            ) {
                res.status(400);
                throw new Error("Expiry date must be valid and in the future");
            }

            updates.expiryDate = date;
        }

        // Validate maximum discount
        if (
            updates.maxDiscount !== undefined &&
            updates.maxDiscount !== null
        ) {
            if (
                !Number.isFinite(Number(updates.maxDiscount)) ||
                Number(updates.maxDiscount) < 0
            ) {
                res.status(400);
                throw new Error("Invalid maximum discount");
            }

            updates.maxDiscount = Number(updates.maxDiscount);
        }

        const coupon = await Coupon.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Coupon updated successfully",
            data: coupon
        });

    } catch (error) {
        if (error.code === 11000) {
            res.status(409);
            error.message = "Coupon code already exists";
        }

        next(error);
    }
};


// ==========================================
// 5. DELETE SINGLE COUPON
// ==========================================

const deleteCoupon = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            res.status(400);
            throw new Error("Invalid coupon ID");
        }

        const coupon = await Coupon.findByIdAndDelete(req.params.id);

        if (!coupon) {
            res.status(404);
            throw new Error("Coupon not found");
        }

        res.status(200).json({
            success: true,
            message: "Coupon deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// 6. SEARCH COUPON BY CODE
// ==========================================

const searchCoupon = async (req, res, next) => {
    try {
        const code = req.params.code;

        if (!code || !code.trim()) {
            res.status(400);
            throw new Error("Please provide a coupon code");
        }

        const coupon = await Coupon.findOne({
            code: code.trim().toUpperCase()
        });

        if (!coupon) {
            res.status(404);
            throw new Error("Coupon not found");
        }

        res.status(200).json({
            success: true,
            data: coupon
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// 7. CHECK MINIMUM ORDER AMOUNT
// ==========================================

const checkMinimumOrder = async (req, res, next) => {
    try {
        const { code, orderAmount } = req.body;

        if (
            !code ||
            typeof code !== "string" ||
            orderAmount === undefined
        ) {
            res.status(400);
            throw new Error("Coupon code and order amount are required");
        }

        const amount = Number(orderAmount);

        if (!Number.isFinite(amount) || amount < 0) {
            res.status(400);
            throw new Error("Order amount must be a valid non-negative number");
        }

        const coupon = await Coupon.findOne({
            code: code.trim().toUpperCase()
        });

        if (!coupon) {
            res.status(404);
            throw new Error("Coupon not found");
        }

        if (amount < coupon.minOrderAmount) {
            return res.status(400).json({
                success: false,
                message: "Minimum order amount not reached",
                data: {
                    couponCode: coupon.code,
                    minimumRequired: coupon.minOrderAmount,
                    orderAmount: amount,
                    remainingAmount: coupon.minOrderAmount - amount
                }
            });
        }

        res.status(200).json({
            success: true,
            message: "Minimum order amount satisfied",
            data: {
                couponCode: coupon.code,
                minimumRequired: coupon.minOrderAmount,
                orderAmount: amount
            }
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// 7. APPLY COUPON
// ==========================================

const applyCoupon = async (req, res, next) => {
    try {
        const { code, orderAmount } = req.body;

        if (
            !code ||
            typeof code !== "string" ||
            orderAmount === undefined
        ) {
            res.status(400);
            throw new Error("Coupon code and order amount are required");
        }

        const amount = Number(orderAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            res.status(400);
            throw new Error("Order amount must be greater than zero");
        }

        const coupon = await Coupon.findOne({
            code: code.trim().toUpperCase()
        });

        if (!coupon) {
            res.status(404);
            throw new Error("Invalid coupon code");
        }

        if (coupon.status !== "active") {
            res.status(400);
            throw new Error("Coupon is inactive");
        }

        if (coupon.expiryDate <= new Date()) {
            res.status(400);
            throw new Error("Coupon has expired");
        }

        if (amount < coupon.minOrderAmount) {
            res.status(400);
            throw new Error(
                `Minimum order amount is ${coupon.minOrderAmount}`
            );
        }

        if (coupon.usedCount >= coupon.usageLimit) {
            res.status(400);
            throw new Error("Coupon usage limit reached");
        }

        // Calculate discount
        let discount = 0;

        if (coupon.discountType === "percentage") {
            discount = amount * (coupon.discountValue / 100);

            if (coupon.maxDiscount !== null &&
                coupon.maxDiscount !== undefined) {
                discount = Math.min(
                    discount,
                    coupon.maxDiscount
                );
            }

        } else {
            discount = coupon.discountValue;
        }

        // Discount cannot exceed order amount
        discount = Math.min(discount, amount);

        discount = Math.round(discount * 100) / 100;

        // Atomically increment usage count
        const updatedCoupon = await Coupon.findOneAndUpdate(
            {
                _id: coupon._id,
                status: "active",
                expiryDate: {
                    $gt: new Date()
                },
                $expr: {
                    $lt: ["$usedCount", "$usageLimit"]
                }
            },
            {
                $inc: {
                    usedCount: 1
                }
            },
            {
                new: true
            }
        );

        if (!updatedCoupon) {
            res.status(409);
            throw new Error("Coupon is no longer available");
        }

        const finalAmount = Math.round(
            (amount - discount) * 100
        ) / 100;

        res.status(200).json({
            success: true,
            message: "Coupon applied successfully",
            data: {
                couponCode: updatedCoupon.code,
                orderAmount: amount,
                discount: discount,
                finalAmount: finalAmount
            }
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// 8. DELETE MULTIPLE COUPONS
// ==========================================

const deleteSelectedCoupons = async (req, res, next) => {
    try {
        const { ids } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {
            res.status(400);
            throw new Error("Please provide coupon IDs");
        }

        // Validate all IDs
        const invalidIds = ids.filter(
            (id) => !mongoose.isValidObjectId(id)
        );

        if (invalidIds.length > 0) {
            res.status(400);
            throw new Error("One or more coupon IDs are invalid");
        }

        // Remove duplicate IDs
        const uniqueIds = [...new Set(ids)];

        const result = await Coupon.deleteMany({
            _id: {
                $in: uniqueIds
            }
        });

        res.status(200).json({
            success: true,
            message: "Selected coupons deleted successfully",
            deletedCount: result.deletedCount
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// 9. CALCULATE COUPON DISCOUNT
// ==========================================

const calculateDiscount = async (req, res, next) => {
    try {
        const { code, orderAmount } = req.body;

        // Validate required fields
        if (
            !code ||
            typeof code !== "string" ||
            orderAmount === undefined
        ) {
            res.status(400);
            throw new Error("Coupon code and order amount are required");
        }

        // Convert order amount to number
        const amount = Number(orderAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            res.status(400);
            throw new Error("Order amount must be greater than zero");
        }

        // Find coupon by code
        const coupon = await Coupon.findOne({
            code: code.trim().toUpperCase()
        });

        if (!coupon) {
            res.status(404);
            throw new Error("Coupon not found");
        }

        // Check coupon status
        if (coupon.status !== "active") {
            res.status(400);
            throw new Error("Coupon is inactive");
        }

        // Check coupon expiry
        if (coupon.expiryDate <= new Date()) {
            res.status(400);
            throw new Error("Coupon has expired");
        }

        // Check minimum order amount
        if (amount < coupon.minOrderAmount) {
            res.status(400);
            throw new Error(
                `Minimum order amount is ${coupon.minOrderAmount}`
            );
        }

        // Check usage limit
        if (coupon.usedCount >= coupon.usageLimit) {
            res.status(400);
            throw new Error("Coupon usage limit reached");
        }

        let discount = 0;

        // Percentage discount
        if (coupon.discountType === "percentage") {
            discount = amount * (coupon.discountValue / 100);

            if (
                coupon.maxDiscount !== null &&
                coupon.maxDiscount !== undefined
            ) {
                discount = Math.min(discount, coupon.maxDiscount);
            }
        }

        // Fixed discount
        else if (coupon.discountType === "fixed") {
            discount = coupon.discountValue;
        }

        // Discount cannot exceed order amount
        discount = Math.min(discount, amount);

        // Round discount to 2 decimal places
        discount = Math.round(discount * 100) / 100;

        // Calculate final amount
        const finalAmount = Math.round(
            (amount - discount) * 100
        ) / 100;

        // Send response
        res.status(200).json({
            success: true,
            message: "Discount calculated successfully",
            data: {
                couponCode: coupon.code,
                discountType: coupon.discountType,
                discountValue: coupon.discountValue,
                orderAmount: amount,
                discount: discount,
                finalAmount: finalAmount
            }
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// 10. VALIDATE COUPON
// ==========================================

const validateCoupon = async (req, res, next) => {
    try {
        const { code, orderAmount } = req.body;

        if (
            !code ||
            typeof code !== "string" ||
            orderAmount === undefined
        ) {
            res.status(400);
            throw new Error("Coupon code and order amount are required");
        }

        const amount = Number(orderAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            res.status(400);
            throw new Error("Order amount must be greater than zero");
        }

        const coupon = await Coupon.findOne({
            code: code.trim().toUpperCase()
        });

        if (!coupon) {
            res.status(404);
            throw new Error("Coupon not found");
        }

        if (coupon.status !== "active") {
            res.status(400);
            throw new Error("Coupon is inactive");
        }

        if (coupon.expiryDate <= new Date()) {
            res.status(400);
            throw new Error("Coupon has expired");
        }

        if (amount < coupon.minOrderAmount) {
            res.status(400);
            throw new Error(
                `Minimum order amount is ${coupon.minOrderAmount}`
            );
        }

        if (coupon.usedCount >= coupon.usageLimit) {
            res.status(400);
            throw new Error("Coupon usage limit reached");
        }

        res.status(200).json({
            success: true,
            message: "Coupon is valid",
            data: {
                couponCode: coupon.code,
                status: coupon.status,
                orderAmount: amount,
                minimumOrderAmount: coupon.minOrderAmount,
                remainingUses: coupon.usageLimit - coupon.usedCount
            }
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// EXPORT ALL CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
    createCoupon,
    getAllCoupons,
    getCouponById,
    updateCoupon,
    deleteCoupon,
    searchCoupon,
    checkMinimumOrder,
    calculateDiscount,
    validateCoupon,
    applyCoupon,
    deleteSelectedCoupons
};
