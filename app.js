// Load env vars only in development
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

// ========================
// BASIC SETUP
// ========================
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");        // v6 module
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

// Models / middleware / utils
const User = require("./models/user.js");
const Listing = require("./models/listing.js");
const { isLoggedIn, savedUrl, isOwner } = require("./middleware.js");
const ExpressError = require("./utils/ExpressError.js");

// Routers
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// ========================
// APP CONFIG
// ========================
app.use(methodOverride("_method"));
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.engine("ejs", ejsMate);
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ========================
// DATABASE (MongoDB Atlas or local)
// ========================
const dbUrl =
  process.env.ATLAS_DB_URL || "mongodb://127.0.0.1:27017/wanderlust";

mongoose
  .connect(dbUrl)
  .then(() => console.log("Connected to DB"))
  .catch((err) => console.log("DB Connection Error", err));

// ========================
// SESSION STORE (using MongoStore.MongoStore)
// ========================
const MongoStoreClass = MongoStore.MongoStore || MongoStore;  // fallback

const store = new MongoStoreClass({
  mongoUrl: dbUrl,
  crypto: { secret: process.env.SECRET},
  touchAfter: 24 * 60 * 60, // seconds
});

store.on && store.on("error", (e) => {
  console.log("Mongo SESSION STORE ERROR", e);
});

const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    httpOnly: true,
  },
};

app.use(session(sessionOptions));
app.use(flash());

// ========================
// PASSPORT AUTH
// ========================
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ========================
// GLOBAL MIDDLEWARE (flash + current user)
// ========================
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.CurrUser = req.user;
  next();
});

// ========================
// ROUTES
// ========================
app.use("/", listingRouter);
app.use("/", reviewRouter);
app.use("/", userRouter);

// Root route
app.get("/", (req, res) => {
  res.send("Hello, I am Root");
});

// SHOW route for a single listing with owner + reviews + review authors
app.get("/show/:id", async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate({
        path: "review",
        populate: { path: "author" },
      })
      .populate("owner");

    console.log(listing);

    if (!listing) {
      req.flash("error", "Listing not found");
      return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { list: listing });
  } catch (err) {
    next(err);
  }
});

// ========================
// ERROR HANDLERS
// ========================
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found !"));
});

app.use((err, req, res, next) => {
  let { status = 500, message = "Something went wrong !!" } = err;
  res.status(status).render("error.ejs", { err });
});

// ========================
// START SERVER
// ========================
const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
  console.log(`listening to the Port ${PORT}`);
});
