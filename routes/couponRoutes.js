
const express = require("express");
const router = express.Router();

const {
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
} = require("../controllers/couponController");

// CREATE COUPON
router.post("/", createCoupon);

// GET ALL COUPONS
router.get("/", getAllCoupons);

// SEARCH COUPON BY CODE
router.get("/search/:code", searchCoupon);

// CHECK MINIMUM ORDER AMOUNT
router.post("/check-minimum", checkMinimumOrder);

// CALCULATE COUPON DISCOUNT
router.post("/calculate-discount", calculateDiscount);

// VALIDATE COUPON
router.post("/validate", validateCoupon);

// APPLY COUPON
router.post("/apply", applyCoupon);

// DELETE MULTIPLE COUPONS
router.delete("/delete-selected", deleteSelectedCoupons);

// GET COUPON BY ID
router.get("/:id", getCouponById);

// UPDATE COUPON
router.put("/:id", updateCoupon);

// PARTIALLY UPDATE COUPON
router.patch("/:id", updateCoupon);


// DELETE SINGLE COUPON
router.delete("/:id", deleteCoupon);

module.exports = router;
