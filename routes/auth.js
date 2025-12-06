const router = require("express").Router();
const auth = require("../controllers/auth");
const { requireSignIn,isAdmin } = require("../middlewares/auth");

router.post("/register", auth.register);
router.post("/login", auth.login);

router.get("/user-secrete",requireSignIn, (req, res) => {
    res.json({ userId: req.user._id });
});
router.get("/admin-secrete",requireSignIn, isAdmin, (req, res) => {
    res.json({ message: "You got access to admin Secrete Data." });
});

module.exports =  router;   