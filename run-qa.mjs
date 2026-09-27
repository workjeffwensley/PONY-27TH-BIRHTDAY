import puppeteer from 'puppeteer';
import { pathToFileURL } from 'url';
import run from './qa.mjs';

const browser = await puppeteer.launch({ headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 430, height: 932 });
const url = pathToFileURL('C:/Users/Jeff/OneDrive/Desktop/PONY 27TH BIRHTDAY/index.html').href;
await page.goto(url);
const result = await run(page, console);
console.log(JSON.stringify(result, null, 2));
await browser.close();
