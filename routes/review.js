const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const Review = require("../models/reviews.js");
const ExpressError = require("../utils/ExpressError.js");
const { reviewSchema } = require("../schema.js");
const {validateReviewSchema,isLoggedIn} = require("../middleware.js")
const ReviewController = require("../controllers/reviews.js");

// ADD REVIEW ROUTE
// Actual Path: POST /listings/:id/reviews
router.post("/listings/:id/reviews",
    isLoggedIn,
    validateReviewSchema, ReviewController.addReview);

// DELETE REVIEW ROUTE
// Actual Path: DELETE /listings/:lid/reviews/:rid
router.delete("/listings/:lid/reviews/:rid", ReviewController.deleteReview);

module.exports = router;