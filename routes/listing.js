const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");
const { index, showListing, renderNewForm, createListing, renderEditForm, updateListing, destroyListing } = require("../controllers/listings.js");

const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });



router.route("/")
.get(wrapAsync(index))
.post(isLoggedIn, validateListing, upload.single('listing[image]'), wrapAsync(createListing));


router.route("/new")
.get(isLoggedIn, renderNewForm);


router.route("/:id")
.get(wrapAsync(showListing))
.put(isLoggedIn, isOwner, upload.single('listing[image]'), validateListing, wrapAsync(updateListing))
.delete(isLoggedIn, isOwner, wrapAsync(destroyListing));


//listing edit form route
router.route("/:id/edit")
.get(isLoggedIn, isOwner, wrapAsync(renderEditForm));

module.exports = router;
