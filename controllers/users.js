const User = require("../models/user.js");
module.exports.userLogin= (req, res) => {
        req.flash("success", "Welcome back to WanderLust 🎉");

        // Redirect to the saved URL or default to /listings
        const redirectUrl = req.session.redirectUrl || "/listings";
        delete req.session.redirectUrl; // Clear the session variable
        res.redirect(redirectUrl);
    }
module.exports.userSignup= async (req, res,next) => {
    try {
        let { username, email, password } = req.body;

        let newUser = new User({ email, username });
        await User.register(newUser, password);
        req.login(newUser,(err)=>{
        if(err){
            return next(err)
        }
        req.flash("success", "Welcome to WanderLust 🎉");
        return res.redirect("/listings")
    })

    } catch (err) {
        req.flash("error", err.message);
        res.redirect("/signup");
    }
}

module.exports.userLogout= (req,res,next)=>{
    req.logout((err)=>{
        if(err){
            return next(err)
        }
        req.flash("success","You are logged out!")
        return res.redirect("/listings")
    })
}