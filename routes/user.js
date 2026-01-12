const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const { renderSignup, renderLogin, signup, login, logout } = require("../controllers/users.js");


router.route("/signup")
.get(renderSignup)
.post(wrapAsync(signup));


router.route("/login")
.get(renderLogin)
.post(saveRedirectUrl, passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }), login);

router.get("/logout", logout);

module.exports = router;