# Chrome Browser Simulator

A powerful Chrome browser simulator that can render user-provided URLs using Puppeteer. This tool allows you to automate browser interactions, capture screenshots, and extract page information programmatically.

## Features

- 🌐 Render any URL in a Chrome browser
- 📸 Automatic screenshot capture
- 📊 Extract page statistics (links, images, scripts, etc.)
- 🎨 Customizable viewport sizes
- 🔧 Headless or headful mode
- 🚀 Simple CLI interface
- 📦 Programmable API for Node.js applications

## Prerequisites

- Node.js (v14 or higher)
- Chrome or Chromium browser installed on your system

## Installation

1. Clone this repository:
```bash
git clone <repository-url>
cd friendly-journey
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Set Chrome path if not in standard location:
```bash
export CHROME_PATH=/path/to/chrome
```

## Usage

### Command Line Interface

Basic usage:
```bash
npm start <url>
```

Examples:

```bash
# Render a website and capture screenshot
npm start https://example.com

# Render without https:// prefix (automatically added)
npm start google.com

# Run in visible mode
npm start https://github.com --headful

# Skip screenshot
npm start https://example.com --no-screenshot

# Custom screenshot path
npm start https://example.com --output ./my-screenshot.png

# Custom viewport size
npm start https://example.com --width 1280 --height 720

# Include HTML content in output
npm start https://example.com --html

# Custom timeout
npm start https://slow-website.com --timeout 60000
```

### CLI Options

| Option | Description | Default |
|--------|-------------|---------|
| `--headful` | Run browser in visible mode | headless |
| `--no-screenshot` | Skip taking screenshot | screenshots enabled |
| `--output <path>` | Custom screenshot output path | auto-generated |
| `--width <pixels>` | Viewport width | 1920 |
| `--height <pixels>` | Viewport height | 1080 |
| `--timeout <ms>` | Navigation timeout | 30000 |
| `--html` | Include HTML content in output | disabled |
| `--help` | Show help message | - |

### Programmatic API

You can also use the BrowserSimulator in your Node.js applications:

```javascript
import { BrowserSimulator } from './src/index.js';

// Basic usage with render() method
const simulator = new BrowserSimulator();
const result = await simulator.render('https://example.com');

if (result.success) {
  console.log('Page Title:', result.title);
  console.log('Screenshot:', result.screenshot);
  console.log('Page Info:', result.pageInfo);
}

// Advanced usage with manual control
const sim = new BrowserSimulator({
  headless: true,
  viewport: { width: 1920, height: 1080 },
  timeout: 30000
});

await sim.launch();
await sim.navigate('https://example.com');

// Get page information
const info = await sim.getPageInfo();
console.log(info);

// Take screenshot
await sim.screenshot('./screenshot.png');

// Get HTML content
const html = await sim.getHTML();

// Execute custom JavaScript
const result = await sim.executeScript(() => {
  return document.querySelector('h1').textContent;
});

await sim.close();
```

### API Methods

#### Constructor Options

```javascript
new BrowserSimulator({
  headless: true,                    // Run in headless mode
  viewport: { width: 1920, height: 1080 },  // Browser viewport size
  timeout: 30000,                    // Navigation timeout in ms
  userAgent: 'Mozilla/5.0...'        // Custom user agent
})
```

#### Methods

- `launch()` - Launch the browser
- `navigate(url)` - Navigate to a URL
- `screenshot(outputPath)` - Take a screenshot
- `getPageInfo()` - Get page statistics
- `getHTML()` - Get page HTML content
- `executeScript(script)` - Execute JavaScript in page context
- `close()` - Close the browser
- `render(url, options)` - One-shot render (launch, navigate, screenshot, close)

## Architecture

```
chrome-browser-simulator/
├── src/
│   ├── browser-simulator.js   # Core BrowserSimulator class
│   ├── cli.js                 # Command-line interface
│   └── index.js               # Main export
├── screenshots/               # Default screenshot directory
├── package.json              # Dependencies and scripts
├── .gitignore               # Git ignore rules
└── README.md                # This file
```

## How It Works

1. **Browser Detection**: Automatically finds Chrome/Chromium on your system
2. **Launch**: Starts a Chrome browser instance using Puppeteer
3. **Navigation**: Loads the provided URL
4. **Rendering**: Waits for the page to fully load (networkidle2)
5. **Capture**: Takes a full-page screenshot
6. **Extract**: Gathers page information (title, stats, etc.)
7. **Cleanup**: Closes the browser

## Environment Variables

- `CHROME_PATH` - Path to Chrome/Chromium executable if not in standard location

## Troubleshooting

### Chrome not found

If you get a "Chrome/Chromium not found" error:

1. Install Chrome or Chromium:
```bash
# Ubuntu/Debian
sudo apt-get install chromium-browser

# Or download Chrome
wget https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
sudo dpkg -i google-chrome-stable_current_amd64.deb
```

2. Or set the CHROME_PATH:
```bash
export CHROME_PATH=/path/to/chrome
```

### Navigation timeout

If pages are timing out:
- Increase timeout: `npm start <url> --timeout 60000`
- Check your internet connection
- Try with `--headful` to see what's happening

## Examples

### Example 1: Capture Multiple Pages

```javascript
import { BrowserSimulator } from './src/index.js';

const urls = [
  'https://example.com',
  'https://github.com',
  'https://nodejs.org'
];

const simulator = new BrowserSimulator();

for (const url of urls) {
  const result = await simulator.render(url);
  console.log(`Captured: ${result.title}`);
}
```

### Example 2: Custom Screenshot Sizes

```bash
# Mobile viewport
npm start https://example.com --width 375 --height 667

# Tablet viewport
npm start https://example.com --width 768 --height 1024

# Desktop viewport
npm start https://example.com --width 1920 --height 1080
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
