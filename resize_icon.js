import sharp from 'sharp';
import fs from 'fs';

const SOURCE = 'public/icon.png';
const TARGET = 'assets/logo.png';

async function resizeIcon() {
    if (!fs.existsSync('assets')) {
        fs.mkdirSync('assets');
    }

    console.log('Generating balanced logo (80% size) for native look...');

    const size = 1024;
    const logoSize = Math.round(size * 0.80); // 80% size is large but safe for most screens

    await sharp(SOURCE)
        .resize(logoSize, logoSize, {
            fit: 'contain',
            background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .extend({
            top: Math.round((size - logoSize) / 2),
            bottom: Math.round((size - logoSize) / 2),
            left: Math.round((size - logoSize) / 2),
            right: Math.round((size - logoSize) / 2),
            background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .resize(1024, 1024)
        .toFile(TARGET);

    console.log(`Success! Logo saved to ${TARGET}`);
}

resizeIcon().catch(err => {
    console.error('Error:', err);
    process.exit(1);
});
