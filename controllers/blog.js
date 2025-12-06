const Blog = require('../models/blog');
const slugify = require('slugify');
const fs = require('fs');
const sharp = require('sharp');

exports.create = async (req, res) => {
    try {
        const { title, content, category } = req.fields;
        const { path, type } = req.files.image;
        if (!title || !title.trim()){
            return res.status(400).json({ error: 'Title is required' });
        }
        if (!content || !content.trim()){   
            return res.status(400).json({ error: 'Content is required' });
        }
        if (!category || !category.trim()){   
            return res.status(400).json({ error: 'Category is required' });
        }
        if (!path || !type){
            return res.status(400).json({ error: 'Image is required' });
        }
        const blog = new Blog({
            title,
            slug: slugify(title),
            content,
            category,
            postedBy: req.user._id,
        });
        
        const existingBlog = await Blog.findOne({ slug: slugify(title) });
        if (existingBlog) {
            return res.status(400).json({ error: 'Blog with this title already exists' });
        }

        // save image in local directory
        const imageFileName = `${blog._id}.${type.split('/')[1]}` //image type
        await sharp(path)
            .resize(1200)
            .toFile(`./uploads/${imageFileName}`);
        
        blog.image = imageFileName;
        await blog.save();
        res.json(blog);

    }catch (err){
        console.log(err);
        res.status(500).json({ error: 'Failed to create blog post' });
    }
}

exports.read = async (req, res) => {
    try {
    const { slug } = req.params;
    const blog = await Blog.findOne({slug})
    .populate('postedBy', 'name');
    res.json(blog);
    }catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Failed to fetch blog post' });
    }
}

exports.list = async (req, res) => {
    try {
        const blogs = (await Blog.find({})
        .populate('postedBy', 'name'));
        res.json(blogs);

    }catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Failed to fetch blog posts' });
    }
}

exports.update = async (req, res) => {
    
    try {
        const { title, content, category } = req.fields;
        const { path, type } = req.files.image;
        const { slug } = req.params;

        if (!title || !title.trim()){
            return res.status(400).json({ error: 'Title is required' });
        }
        if (!content || !content.trim()){   
            return res.status(400).json({ error: 'Content is required' });
        }
        if (!category || !category.trim()){   
            return res.status(400).json({ error: 'Category is required' });
        }
        if (!path || !type){
            return res.status(400).json({ error: 'Image is required' });
        }

        const blog = await Blog.findOneAndUpdate({slug});
        // check for existence of blog
        if (!blog) {
            return res.status(404).json({ error: 'Blog not found' });
        }
        // check if image is being updated
        if (req.files.image) {
            fs.unlinkSync(`./uploads/${blog._id}.${blog.image.split('.')[1]}`);
            const imageFileName = `${blog._id}.${type.split('/')[1]}`
            await sharp(path)
                .resize(1200)
                .toFile(`./uploads/${imageFileName}`);
            blog.image = imageFileName;
        }

        blog.title = title;
        blog.slug = slugify(title);
        blog.content = content;
        blog.category = category;

        await blog.save();
        res.json(blog);

    }catch (err){
        console.log(err);
        res.status(500).json({ error: 'Failed to create blog post' });
    }

}

exports.remove = async (req, res) => {
    try {
        const { slug } = req.params;
        const blog = await Blog.findOneAndDelete({slug});
        if (blog){
            fs.unlinkSync(`./uploads/${blog._id}.${blog.image.split('.')[1]}`);
            res.json({ message: 'Blog post deleted successfully' });
        }
    }catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Failed to delete blog post' });
    }
}
