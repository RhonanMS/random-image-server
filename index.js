const express = require('express');
const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');
const heicConvert = require('heic-convert');
const app = express();

const PORT = 3000;
const IMAGE_DIR = path.join(__dirname, 'images');
const TARGET_WIDTH = 320;
const TARGET_HEIGHT = 240;
const BACKGROUND_COLOR = { r: 0, g: 0, b: 0, alpha: 1 };

app.get('/random-image', async (req, res) => {
    try {
        const files = await fs.readdir(IMAGE_DIR);

        const validImages = files.filter(file =>
            /\.(jpg|jpeg|heic)$/i.test(file)
        );

        if (validImages.length === 0) {
            return res.status(404).send('No valid images found.');
        }

        const randomImage = validImages[Math.floor(Math.random() * validImages.length)];
        const inputPath = path.join(IMAGE_DIR, randomImage);
        const isHeic = /\.heic$/i.test(randomImage);

        console.log(`Processing: ${randomImage}`);

        let imageInput;

        // 1. Handle HEIC Conversion if necessary
        if (isHeic) {
            const inputBuffer = await fs.readFile(inputPath);
            imageInput = await heicConvert({
                buffer: inputBuffer,
                format: 'JPEG',
                quality: 1
            });
        } else {
            imageInput = inputPath;
        }

        // 2. Process with Sharp (Rotate -> Resize -> Format)
        const processedImageBuffer = await sharp(imageInput)
            .rotate() // <--- ADDED: Auto-rotates based on EXIF data
            .resize({
                width: TARGET_WIDTH,
                height: TARGET_HEIGHT,
                fit: 'contain',
                background: BACKGROUND_COLOR
            })
            .toFormat('png')
            .toBuffer();

        res.set('Content-Type', 'image/png');
        res.send(processedImageBuffer);

    } catch (error) {
        console.error('Image processing error:', error);
        res.status(500).send(`Error processing image: ${error.message}`);
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/random-image`);
});