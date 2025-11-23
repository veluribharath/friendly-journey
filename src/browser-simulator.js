import puppeteer from 'puppeteer-core';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

export class BrowserSimulator {
  constructor(options = {}) {
    this.options = {
      headless: options.headless !== false,
      viewport: options.viewport || { width: 1920, height: 1080 },
      timeout: options.timeout || 30000,
      userAgent: options.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      ...options
    };
    this.browser = null;
    this.page = null;
  }

  findChromePath() {
    const possiblePaths = [
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
      process.env.CHROME_PATH
    ].filter(Boolean);

    for (const chromePath of possiblePaths) {
      if (fs.existsSync(chromePath)) {
        return chromePath;
      }
    }

    try {
      const whichChrome = execSync('which google-chrome || which chromium || which chromium-browser', { encoding: 'utf8' }).trim();
      if (whichChrome) return whichChrome;
    } catch (e) {
      // Ignore
    }

    throw new Error('Chrome/Chromium not found. Please install Chrome or set CHROME_PATH environment variable.');
  }

  async launch() {
    const executablePath = this.findChromePath();
    console.log(`Using Chrome at: ${executablePath}`);

    this.browser = await puppeteer.launch({
      executablePath,
      headless: this.options.headless,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    });

    this.page = await this.browser.newPage();
    await this.page.setViewport(this.options.viewport);
    await this.page.setUserAgent(this.options.userAgent);

    console.log('Browser launched successfully');
  }

  async navigate(url) {
    if (!this.page) {
      throw new Error('Browser not launched. Call launch() first.');
    }

    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    console.log(`Navigating to: ${url}`);

    try {
      await this.page.goto(url, {
        waitUntil: 'networkidle2',
        timeout: this.options.timeout
      });
      console.log('Page loaded successfully');
      return true;
    } catch (error) {
      console.error(`Failed to navigate to ${url}:`, error.message);
      return false;
    }
  }

  async screenshot(outputPath = null) {
    if (!this.page) {
      throw new Error('Browser not launched. Call launch() first.');
    }

    if (!outputPath) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      outputPath = path.join(process.cwd(), 'screenshots', `screenshot-${timestamp}.png`);
    }

    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    await this.page.screenshot({ path: outputPath, fullPage: true });
    console.log(`Screenshot saved to: ${outputPath}`);
    return outputPath;
  }

  async getPageInfo() {
    if (!this.page) {
      throw new Error('Browser not launched. Call launch() first.');
    }

    const info = await this.page.evaluate(() => {
      return {
        title: document.title,
        url: window.location.href,
        width: window.innerWidth,
        height: window.innerHeight,
        scrollHeight: document.documentElement.scrollHeight,
        links: Array.from(document.querySelectorAll('a')).length,
        images: Array.from(document.querySelectorAll('img')).length,
        scripts: Array.from(document.querySelectorAll('script')).length
      };
    });

    return info;
  }

  async getHTML() {
    if (!this.page) {
      throw new Error('Browser not launched. Call launch() first.');
    }

    return await this.page.content();
  }

  async executeScript(script) {
    if (!this.page) {
      throw new Error('Browser not launched. Call launch() first.');
    }

    return await this.page.evaluate(script);
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('Browser closed');
      this.browser = null;
      this.page = null;
    }
  }

  async render(url, options = {}) {
    try {
      await this.launch();
      const success = await this.navigate(url);

      if (!success) {
        await this.close();
        return { success: false, error: 'Failed to navigate to URL' };
      }

      const info = await this.getPageInfo();
      let screenshotPath = null;

      if (options.screenshot !== false) {
        screenshotPath = await this.screenshot(options.screenshotPath);
      }

      const result = {
        success: true,
        url: info.url,
        title: info.title,
        pageInfo: info,
        screenshot: screenshotPath
      };

      if (options.includeHTML) {
        result.html = await this.getHTML();
      }

      await this.close();
      return result;
    } catch (error) {
      await this.close();
      return { success: false, error: error.message };
    }
  }
}
