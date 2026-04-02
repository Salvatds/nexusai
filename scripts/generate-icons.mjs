/**
 * Generate PNG icons from favicon.svg for PWA, Android and iOS.
 * Run: node scripts/generate-icons.mjs
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ICONS_DIR = join(ROOT, 'public', 'icons');

// PWA + Android sizes
const PWA_SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

// iOS App Icon sizes (required by Apple)
const IOS_SIZES = [20, 29, 40, 58, 60, 76, 80, 87, 120, 152, 167, 180, 1024];

// Android adaptive icon (foreground layer)
const ANDROID_ADAPTIVE_SIZES = [108, 162, 216, 324, 432];

const ALL_SIZES = [...new Set([...PWA_SIZES, ...IOS_SIZES])];

if (!existsSync(ICONS_DIR)) mkdirSync(ICONS_DIR, { recursive: true });

try {
  const sharp = (await import('sharp')).default;
  const svgBuffer = readFileSync(join(ROOT, 'public', 'favicon.svg'));

  // --- PWA & general icons ---
  for (const size of ALL_SIZES) {
    const outputPath = join(ICONS_DIR, `icon-${size}x${size}.png`);

    const padding = Math.round(size * 0.1);
    const innerSize = size - padding * 2;

    const resized = await sharp(svgBuffer)
      .resize(innerSize, innerSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 10, g: 10, b: 15, alpha: 255 },
      },
    })
      .composite([{ input: resized, top: padding, left: padding }])
      .png()
      .toFile(outputPath);

    console.log(`✓ Generated ${size}x${size}`);
  }

  // --- iOS AppIcon.appiconset ---
  const iosIconsetDir = join(ROOT, 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset');
  if (existsSync(join(ROOT, 'ios'))) {
    if (!existsSync(iosIconsetDir)) mkdirSync(iosIconsetDir, { recursive: true });

    const iosIcons = [
      { size: 20, scale: 2, filename: 'AppIcon-20x20@2x.png' },
      { size: 20, scale: 3, filename: 'AppIcon-20x20@3x.png' },
      { size: 29, scale: 2, filename: 'AppIcon-29x29@2x.png' },
      { size: 29, scale: 3, filename: 'AppIcon-29x29@3x.png' },
      { size: 40, scale: 2, filename: 'AppIcon-40x40@2x.png' },
      { size: 40, scale: 3, filename: 'AppIcon-40x40@3x.png' },
      { size: 60, scale: 2, filename: 'AppIcon-60x60@2x.png' },
      { size: 60, scale: 3, filename: 'AppIcon-60x60@3x.png' },
      { size: 76, scale: 2, filename: 'AppIcon-76x76@2x.png' },
      { size: 83.5, scale: 2, filename: 'AppIcon-83.5x83.5@2x.png' },
      { size: 1024, scale: 1, filename: 'AppIcon-512@2x.png' },
    ];

    const contentsImages = [];

    for (const icon of iosIcons) {
      const pixelSize = Math.round(icon.size * icon.scale);
      const padding = Math.round(pixelSize * 0.1);
      const innerSize = pixelSize - padding * 2;

      const resized = await sharp(svgBuffer)
        .resize(innerSize, innerSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

      await sharp({
        create: {
          width: pixelSize,
          height: pixelSize,
          channels: 4,
          background: { r: 10, g: 10, b: 15, alpha: 255 },
        },
      })
        .composite([{ input: resized, top: padding, left: padding }])
        .png()
        .toFile(join(iosIconsetDir, icon.filename));

      contentsImages.push({
        filename: icon.filename,
        idiom: 'universal',
        platform: 'ios',
        size: `${icon.size}x${icon.size}`,
        scale: `${icon.scale}x`,
      });

      console.log(`✓ iOS ${icon.filename} (${pixelSize}px)`);
    }

    // Write Contents.json for Xcode
    const contentsJson = {
      images: contentsImages,
      info: { version: 1, author: 'generate-icons.mjs' },
    };
    writeFileSync(join(iosIconsetDir, 'Contents.json'), JSON.stringify(contentsJson, null, 2));
    console.log('✓ iOS Contents.json written');
  }

  // --- Android adaptive icon foreground ---
  const androidResDir = join(ROOT, 'android', 'app', 'src', 'main', 'res');
  if (existsSync(androidResDir)) {
    const densities = [
      { name: 'mdpi', size: 108 },
      { name: 'hdpi', size: 162 },
      { name: 'xhdpi', size: 216 },
      { name: 'xxhdpi', size: 324 },
      { name: 'xxxhdpi', size: 432 },
    ];

    for (const density of densities) {
      const dir = join(androidResDir, `mipmap-${density.name}`);
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

      const size = density.size;
      // Foreground: icon centered in adaptive icon safe zone (66% of 108dp)
      const iconSize = Math.round(size * 0.5);
      const offset = Math.round((size - iconSize) / 2);

      const resized = await sharp(svgBuffer)
        .resize(iconSize, iconSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

      // Foreground layer (transparent background)
      await sharp({
        create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
      })
        .composite([{ input: resized, top: offset, left: offset }])
        .png()
        .toFile(join(dir, 'ic_launcher_foreground.png'));

      // Regular launcher icon (with background)
      const regSize = Math.round(size * (48 / 108));
      const regPadding = Math.round(regSize * 0.1);
      const regInner = regSize - regPadding * 2;

      const regResized = await sharp(svgBuffer)
        .resize(regInner, regInner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

      await sharp({
        create: { width: regSize, height: regSize, channels: 4, background: { r: 10, g: 10, b: 15, alpha: 255 } },
      })
        .composite([{ input: regResized, top: regPadding, left: regPadding }])
        .png()
        .toFile(join(dir, 'ic_launcher.png'));

      // Round variant
      const roundBuffer = await sharp({
        create: { width: regSize, height: regSize, channels: 4, background: { r: 10, g: 10, b: 15, alpha: 255 } },
      })
        .composite([{ input: regResized, top: regPadding, left: regPadding }])
        .png()
        .toBuffer();

      // Create circle mask
      const circle = Buffer.from(
        `<svg><circle cx="${regSize / 2}" cy="${regSize / 2}" r="${regSize / 2}" fill="white"/></svg>`
      );

      await sharp(roundBuffer)
        .composite([{ input: await sharp(circle).resize(regSize, regSize).png().toBuffer(), blend: 'dest-in' }])
        .png()
        .toFile(join(dir, 'ic_launcher_round.png'));

      console.log(`✓ Android ${density.name} icons`);
    }
  }

  console.log(`\nDone! Icons generated for PWA, iOS and Android.`);
} catch (e) {
  console.error('Error generating icons:', e.message);
  console.log('Install sharp for PNG generation: npm i sharp -D');
}
