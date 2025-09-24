/*
Generates healthcare-themed PWA icons as PNGs in public/icons/ using Puppeteer.
Design: white background with blue medical cross centered.
*/
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

function ensureDirectoryExists(directoryPath) {
    if (!fs.existsSync(directoryPath)) {
        fs.mkdirSync(directoryPath, { recursive: true });
    }
}

function generateHtml(size) {
    // Draws a blue cross (#0ea5e9) centered on white background
    return `<!DOCTYPE html><html><head><meta charset=\"utf-8\"><style>
        html,body{margin:0;padding:0;background:#ffffff}
        canvas{display:block}
    </style></head><body>
    <canvas id=\"c\" width=\"${size}\" height=\"${size}\"></canvas>
    <script>
      (function(){
        const size = ${size};
        const canvas = document.getElementById('c');
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0,0,size,size);
        const blue = '#0ea5e9';
        const crossThickness = Math.round(size * 0.22);
        const crossLength = Math.round(size * 0.68);
        ctx.fillStyle = blue;
        const vX = Math.round((size - crossThickness) / 2);
        const vY = Math.round((size - crossLength) / 2);
        ctx.fillRect(vX, vY, crossThickness, crossLength);
        const hX = Math.round((size - crossLength) / 2);
        const hY = Math.round((size - crossThickness) / 2);
        ctx.fillRect(hX, hY, crossLength, crossThickness);
      })();
    </script>
    </body></html>`;
}

async function renderIcon(browser, size, outputPath) {
    const page = await browser.newPage();
    await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
    const html = generateHtml(size);
    await page.setContent(html, { waitUntil: 'load' });
    const clip = { x: 0, y: 0, width: size, height: size };
    await page.screenshot({ path: outputPath, type: 'png', clip });
    await page.close();
}

async function main() {
    const projectRoot = path.resolve(__dirname, '..');
    const iconsDir = path.join(projectRoot, 'public', 'icons');
    ensureDirectoryExists(iconsDir);

    const browser = await puppeteer.launch({ args: ['--no-sandbox'], headless: 'new' });
    try {
        const sizes = [192, 512];
        for (const size of sizes) {
            const filename = `icon-${size}x${size}.png`;
            const outputPath = path.join(iconsDir, filename);
            await renderIcon(browser, size, outputPath);
            // eslint-disable-next-line no-console
            console.log(`Wrote ${path.relative(projectRoot, outputPath)}`);
        }
    } finally {
        await browser.close();
    }
}

main().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
});




