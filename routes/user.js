const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const passport = require("passport");
const {savedUrl} = require("../middleware.js")
const UserController = require("../controllers/users.js");


// SIGNUP FORM
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");
});

// LOGIN FORM
router.get("/login", (req, res) => {
    res.render("users/login.ejs");
});

// LOGIN LOGIC
router.post(
    "/login",
    savedUrl,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    UserController.userLogin
);

// SIGNUP LOGIC
router.post("/signup", UserController.userSignup);

router.get("/logout",UserController.userLogout);

module.exports = router;