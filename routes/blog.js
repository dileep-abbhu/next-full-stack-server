const router = require('express').Router();
const formidable = require('express-formidable');

const blog = require('../controllers/blog');
const { requireSignIn,isAdmin } = require("../middlewares/auth");

router.post('/blog/create', requireSignIn, isAdmin, formidable(), blog.create);
router.get('/blog/:slug', blog.read);
router.get('/blogs', blog.list);
router.put('/blog/:slug', requireSignIn, isAdmin, formidable(), blog.update);
router.delete('/blog/:slug', requireSignIn, isAdmin, blog.remove);

module.exports = router;
