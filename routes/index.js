const express = require("express")
const router = express.Router();
const isloggedin = require("../middleware/isLoggedin");
const productModel = require("../models/product-model");
const userModel = require("../models/user-model");

router.get("/", function (req, res){
    let error = req.flash("error");
    res.render("index", {error, loggedin: false});
});

router.get("/shop", isloggedin, async function (req, res){
    let products = await productModel.find();
    let success = req.flash("success")
    res.render("shop", {products, success, loggedin: true});
});

router.get("/logout", isloggedin, async function (req, res){
    res.render("shop");
});

// router.get("/cart", isloggedin, async function (req, res){
//     let user = await userModel.findOne({email: req.user.email}).populated("cart");
    
//     const bill = (Number(user.cart[0].price+20))-Number(user.cart[0].discount);
    
//     res.render("cart", {user, bill});
// })

router.get("/cart", isloggedin, async function (req, res) {
    let user = await userModel.findOne({ email: req.user.email }).populate("cart.product");

    let totalMRP = 0;
    let totalDiscount = 0;

    user.cart.forEach(item => {
        // Quantity se multiply karna mat bhoolna
        totalMRP += Number(item.product.price) * item.quantity;
        totalDiscount += Number(item.product.discount) * item.quantity;
    });

    let platformFee = 20;
    let finalBill = (totalMRP + platformFee) - totalDiscount;

    res.render("cart", { user, bill: finalBill, loggedin: true });
});

// routes/index.js (Add to Cart Route)
router.get("/addtocart/:productid", isloggedin, async function (req, res) {
    let user = await userModel.findOne({ email: req.user.email });

    // Check card is already has the product
    const itemIndex = user.cart.findIndex(item => item.product.toString() === req.params.productid);

    if (itemIndex > -1) {
        //id already then increase quantity
        user.cart[itemIndex].quantity += 1;
    } else {
        // if not present then add new product to cart
        user.cart.push({ product: req.params.productid, quantity: 1 });
    }

    await user.save();
    req.flash("success", "Added to cart");
    res.redirect("/shop");
});

// Quantity badhane ke liye (+)
router.get("/cart/add/:id", isloggedin, async function (req, res) {
    let user = await userModel.findOne({ email: req.user.email });
    let itemIndex = user.cart.findIndex(item => item.product.toString() === req.params.id);

    if (itemIndex > -1) {
        user.cart[itemIndex].quantity += 1;
    }
    await user.save();
    res.redirect("/cart");
});

// Quantity ghatane ke liye (-) aur 0 hone par delete
router.get("/cart/remove/:id", isloggedin, async function (req, res) {
    let user = await userModel.findOne({ email: req.user.email });
    let itemIndex = user.cart.findIndex(item => item.product.toString() === req.params.id);

    if (itemIndex > -1) {
        if (user.cart[itemIndex].quantity > 1) {
            user.cart[itemIndex].quantity -= 1;
        } else {
            // Agar quantity 1 hai aur minus dabaya, toh item delete kar do
            user.cart.splice(itemIndex, 1);
        }
    }
    await user.save();
    res.redirect("/cart");
});


router.get("/account", isloggedin, async function (req, res) {
    // User ki poori details nikalna (picture, email, contact etc.)
    let user = await userModel.findOne({ email: req.user.email });
    
    // Yahan hum 'account' naam ki ejs file render karenge
    res.render("account", { user, loggedin: true });
});

module.exports = router;