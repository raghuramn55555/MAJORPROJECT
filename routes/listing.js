const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");
const { isLoggedIn, isOwner,validateSchema } = require("../middleware.js");
const ListingController = require("../controllers/listings.js");
const multer  = require('multer')
// routes/listing.js
const { storage } = require("../cloudConfig.js").default;
const upload = multer({ storage }); // Change 'dest' to 'storage'


// --------------------
// INDEX ROUTE
// --------------------
router.get("/listings", ListingController.index);

router.route("/listings/new")
.get(isLoggedIn, ListingController.renderNewForm)
.post(isLoggedIn, upload.single('listing[image]'), validateSchema, ListingController.createListing);

// --------------------
// NEW ROUTE
// --------------------


// --------------------
// CREATE ROUTE
// --------------------

// --------------------
// EDIT ROUTE
// --------------------
router.get(
    "/listings/:id/edit",
    isLoggedIn,
    isOwner,
    ListingController.EditForm
);

// --------------------
// UPDATE ROUTE
// --------------------
// routes/listing.js
router.put(
    "/listings/edit/:id",
    isLoggedIn,
    isOwner,
    upload.single('listing[image]'), // ADD THIS LINE
    validateSchema,
    ListingController.updateListing
);

// --------------------
// DELETE ROUTE
// --------------------
router.delete(
    "/listings/:id/delete",
    isLoggedIn,
    isOwner,
    ListingController.deleteListing
);

module.exports = router;