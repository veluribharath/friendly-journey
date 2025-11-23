import { BrowserSimulator } from '../src/index.js';

async function example1_BasicRender() {
  console.log('=== Example 1: Basic Render ===\n');

  const simulator = new BrowserSimulator();
  const result = await simulator.render('https://example.com');

  if (result.success) {
    console.log('✓ Page rendered successfully!');
    console.log(`  Title: ${result.title}`);
    console.log(`  URL: ${result.url}`);
    console.log(`  Screenshot: ${result.screenshot}`);
  } else {
    console.log('✗ Failed:', result.error);
  }
}

async function example2_CustomOptions() {
  console.log('\n=== Example 2: Custom Options ===\n');

  const simulator = new BrowserSimulator({
    viewport: { width: 1280, height: 720 },
    timeout: 60000
  });

  const result = await simulator.render('https://github.com', {
    screenshot: true,
    includeHTML: false,
    screenshotPath: './screenshots/github.png'
  });

  if (result.success) {
    console.log('✓ GitHub rendered successfully!');
    console.log(`  Links: ${result.pageInfo.links}`);
    console.log(`  Images: ${result.pageInfo.images}`);
    console.log(`  Scripts: ${result.pageInfo.scripts}`);
  }
}

async function example3_ManualControl() {
  console.log('\n=== Example 3: Manual Control ===\n');

  const simulator = new BrowserSimulator({ headless: true });

  try {
    await simulator.launch();
    await simulator.navigate('https://nodejs.org');

    const info = await simulator.getPageInfo();
    console.log('Page Info:', info);

    await simulator.screenshot('./screenshots/nodejs.png');

    const title = await simulator.executeScript(() => document.title);
    console.log('Page Title:', title);

    await simulator.close();
  } catch (error) {
    console.error('Error:', error.message);
    await simulator.close();
  }
}

async function example4_MultiplePages() {
  console.log('\n=== Example 4: Multiple Pages ===\n');

  const urls = [
    'https://example.com',
    'https://www.wikipedia.org',
    'https://github.com'
  ];

  for (const url of urls) {
    const simulator = new BrowserSimulator();
    const result = await simulator.render(url, { screenshot: false });

    if (result.success) {
      console.log(`✓ ${url} - ${result.title}`);
    } else {
      console.log(`✗ ${url} - Failed`);
    }
  }
}

async function runExamples() {
  console.log('Chrome Browser Simulator - Examples\n');
  console.log('====================================\n');

  try {
    await example1_BasicRender();
    await example2_CustomOptions();
    await example3_ManualControl();
    await example4_MultiplePages();

    console.log('\n✓ All examples completed!');
  } catch (error) {
    console.error('\n✗ Error running examples:', error.message);
    process.exit(1);
  }
}

runExamples();
