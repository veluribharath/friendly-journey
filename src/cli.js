#!/usr/bin/env node

import { BrowserSimulator } from './browser-simulator.js';

function printUsage() {
  console.log(`
Chrome Browser Simulator - CLI Tool

Usage:
  npm start <url> [options]

Examples:
  npm start https://example.com
  npm start google.com
  npm start https://github.com --no-screenshot
  npm start https://example.com --headful
  npm start https://example.com --output ./my-screenshot.png

Options:
  --headful              Run browser in visible mode (default: headless)
  --no-screenshot        Skip taking screenshot
  --output <path>        Custom screenshot output path
  --width <width>        Viewport width (default: 1920)
  --height <height>      Viewport height (default: 1080)
  --timeout <ms>         Navigation timeout in milliseconds (default: 30000)
  --html                 Include HTML content in output
  --help                 Show this help message

Environment Variables:
  CHROME_PATH            Path to Chrome/Chromium executable
  `);
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help')) {
    printUsage();
    process.exit(0);
  }

  const url = args[0];
  const options = {
    headless: !args.includes('--headful'),
    screenshot: !args.includes('--no-screenshot'),
    includeHTML: args.includes('--html')
  };

  const outputIndex = args.indexOf('--output');
  if (outputIndex !== -1 && args[outputIndex + 1]) {
    options.screenshotPath = args[outputIndex + 1];
  }

  const widthIndex = args.indexOf('--width');
  const heightIndex = args.indexOf('--height');
  if (widthIndex !== -1 || heightIndex !== -1) {
    options.viewport = {
      width: widthIndex !== -1 ? parseInt(args[widthIndex + 1]) : 1920,
      height: heightIndex !== -1 ? parseInt(args[heightIndex + 1]) : 1080
    };
  }

  const timeoutIndex = args.indexOf('--timeout');
  if (timeoutIndex !== -1 && args[timeoutIndex + 1]) {
    options.timeout = parseInt(args[timeoutIndex + 1]);
  }

  console.log('Starting Chrome Browser Simulator...\n');

  const simulator = new BrowserSimulator(options);
  const result = await simulator.render(url, options);

  if (result.success) {
    console.log('\n=== Rendering Complete ===');
    console.log(`Title: ${result.title}`);
    console.log(`URL: ${result.url}`);
    console.log(`\nPage Statistics:`);
    console.log(`  - Links: ${result.pageInfo.links}`);
    console.log(`  - Images: ${result.pageInfo.images}`);
    console.log(`  - Scripts: ${result.pageInfo.scripts}`);
    console.log(`  - Viewport: ${result.pageInfo.width}x${result.pageInfo.height}`);
    console.log(`  - Scroll Height: ${result.pageInfo.scrollHeight}px`);

    if (result.screenshot) {
      console.log(`\nScreenshot: ${result.screenshot}`);
    }

    if (options.includeHTML) {
      console.log(`\nHTML Length: ${result.html.length} characters`);
    }

    console.log('\n✓ Success!');
  } else {
    console.error('\n✗ Failed to render page');
    console.error(`Error: ${result.error}`);
    process.exit(1);
  }
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
