const Listing=require("../models/listing.js");
const Review=require("../models/reviews.js");

module.exports.addReview= async (req, res) => {
    let rev1 = new Review(req.body.review);
    let resu = await Listing.findById(req.params.id);
    rev1.author = req.user._id;
    
    resu.review.push(rev1);

    await rev1.save();
    await resu.save();
    req.flash("success", "Review Added Successfully");
    res.redirect(`/show/${req.params.id}`);
}

module.exports.deleteReview= async (req, res) => {
    let { lid, rid } = req.params;
    await Review.findByIdAndDelete(rid);
    await Listing.findByIdAndUpdate(lid, { $pull: { review: rid } });
    req.flash("success", "Review Deleted Successfully");
    res.redirect(`/show/${lid}`);
}