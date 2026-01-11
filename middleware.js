const Listing = require("./models/listing.js");
const { listingSchema ,reviewSchema} = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");

module.exports.isLoggedIn =(req,res,next)=>{
    if(!req.isAuthenticated()){
        // Save the full URL, including query parameters
        req.session.redirectUrl = req.originalUrl;
        req.flash("error","Must be Logged in");
        return res.redirect("/login")
    }
    next()
}

module.exports.savedUrl = (req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl=req.session.redirectUrl
    }
    next()
}

module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    if (!listing.owner.equals(req.user._id)) {
        req.flash("error", "Access Denied: You are not the owner.");
        return res.redirect(`/show/${id}`);
    }

    next();
};

// --------------------
// VALIDATION MIDDLEWARE
// --------------------
module.exports.validateSchema = (req, res, next) => {
    const { error } = listingSchema.validate(req.body.listing);
    if (error) {
        // Exclude 'image' field from validation errors
        if (!req.file) {
            throw new ExpressError(400, "Image is required.");
        }
        throw new ExpressError(400, error.details[0].message);
    }
    next();
};

// Middleware for Review Validation
module.exports.validateReviewSchema = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body.review);
    if (error) {
        throw new ExpressError(400, error.details[0].message);
    }
    next();
};