const Listing = require("../models/listing.js");
const { cloudinary } = require("../cloudConfig.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const mapBoxToken = process.env.MAP_BOX_KEY;
const geocodingClient = mbxGeocoding({ accessToken: mapBoxToken });
module.exports.deleteListing = async (req, res, next) => {
    try {
        const { id } = req.params;
        const listing = await Listing.findById(id);

        if (listing.image?.filename) {
            await cloudinary.uploader.destroy(listing.image.filename);
        }

        await Listing.findByIdAndDelete(id);
        req.flash("success", "Listing Deleted Successfully");
        res.redirect("/listings");
    } catch (err) {
        next(err);
    }
};


module.exports.index = async (req, res, next) => {
    try {
        const resu = await Listing.find();
        res.render("listings/index.ejs", { resu });
    } catch (err) {
        next(err);
    }
}

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
}

module.exports.createListing = async (req, res, next) => {
    console.log("File:", req.file); // Debug log for uploaded file
    console.log("Body:", req.body); // Debug log for request body

    if (!req.body.listing.location) {
        req.flash("error", "Location is required.");
        return res.redirect("/listings/new");
    }

    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
    }).send();

    if (!response.body.features || response.body.features.length === 0) {
        req.flash("error", "Invalid location. Please try again.");
        return res.redirect("/listings/new");
    }

    try {
        const listing = new Listing(req.body.listing);
        listing.owner = req.user._id;
        listing.geometry = response.body.features[0].geometry;

        if (req.file) {
            listing.image = {
                url: req.file.path,
                filename: req.file.filename
            };
        }

        let ans = await listing.save();
        console.log("Saved Listing:", ans); // Debug log for saved listing
        req.flash("success", "New Listing Added Successfully");
        res.redirect("/listings");
    } catch (err) {
        next(err);
    }
};


module.exports.EditForm = async (req, res, next) => {
        try {
            const listing = await Listing.findById(req.params.id);

            if (!listing) {
                req.flash("error", "Listing not found");
                return res.redirect("/listings");
            }

            res.render("listings/edit.ejs", { list: listing });
        } catch (err) {
            console.log(err);
            next(err);
        }
}

module.exports.updateListing = async (req, res, next) => {
    try {
        const { id } = req.params;
        // 1. Update text fields
        let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

        // 2. If a new file was uploaded, update the image details
        if (req.file) {
            listing.image = {
                url: req.file.path,
                filename: req.file.filename
            };
            await listing.save();
        }

        req.flash("success", "Updated Successfully");
        res.redirect(`/show/${id}`); // Redirect to your show route
    } catch (err) {
        next(err);
    }
};


module.exports.deleteListing =  async (req, res, next) => {
        try {
            const { id } = req.params;
            await Listing.findByIdAndDelete(id);

            req.flash("success", "Listing Deleted Successfully");
            res.redirect("/listings");
        } catch (err) {
            next(err);
        }
    }

module.exports.showListing = async (req, res, next) => {
    try {
        const listing = await Listing.findById(req.params.id)
            .populate("owner")
            .populate("review");

        if (!listing) {
            req.flash("error", "Listing not found");
            return res.redirect("/listings");
        }

        res.render("listings/show.ejs", { list: listing });
    } catch (err) {
        next(err);
    }
};
