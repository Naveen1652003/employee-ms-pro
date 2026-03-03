const express = require('express');
const router = express.Router();

/**
 * @route   GET /api/v1/books/images
 * @desc    Generate deterministic book image metadata for the catalog
 * @param   {number} limit - Number of images (max 100)
 * @param   {number} page - For pagination seed calculation
 * @param   {string} genre - To tailor image query
 * @param   {string} seed - Primary deterministic key
 */
router.get('/', (req, res) => {
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const page = parseInt(req.query.page) || 1;
    const genre = req.query.genre || 'books';
    const baseSeed = req.query.seed || 'default';

    const images = [];

    for (let i = 0; i < limit; i++) {
        // Deterministic ID calculation to ensure same image for same record in catalog
        const uniqueId = `${baseSeed}-${page}-${i}`;
        const imgIndex = 1500 + i + (page * limit);

        images.push({
            id: uniqueId,
            url: `https://images.unsplash.com/photo-${imgIndex}?auto=format&fit=crop&q=80&w=400&h=600`,
            thumbnail: `https://images.unsplash.com/photo-${imgIndex}?auto=format&fit=crop&q=60&w=200`,
            format: 'Portrait',
            genre: genre,
            metadata: {
                aspectRatio: '2:3',
                resolution: '400x600',
                mood: i % 2 === 0 ? 'Vibrant' : 'Classic'
            }
        });
    }

    res.json({
        success: true,
        count: images.length,
        pagination: {
            page,
            limit,
            total_simulated: 100000
        },
        data: images
    });
});

module.exports = router;
