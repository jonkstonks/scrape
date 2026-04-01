 /*
 ____________
< mm.. manga >
 ------------
        \   ^__^
         \  (oo)\_______
            (__)\       )\/\
                ||----w |
                ||     ||
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Johanna O - KTA25
*/

import fs from "fs";
import * as cheerio from "cheerio";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const DELAY = 1000;
const BASE = "https://www.mangaread.org";
const TITLE = "solo leveling";
// Pane START ja END chapter paika:
const SLUG = TITLE.replaceAll(" ", "-"), START_CHAPTER = 10, END_CHAPTER = 11; 
const ROOT = `./manga/${SLUG}`, CACHE_DIR = `${ROOT}/cache`, delayedFetch = (u: Parameters<typeof fetch>[0]) => sleep(DELAY).then(() => fetch(u));

fs.mkdirSync(CACHE_DIR, { recursive: true });

for (let chapter = START_CHAPTER; chapter <= END_CHAPTER; chapter++) {
    const IMG_DIR = `${ROOT}/chapter-${chapter}`;
    fs.mkdirSync(IMG_DIR, { recursive: true });

    const cacheFile = `${CACHE_DIR}/chapter-${chapter}.html`;
    let html = "";
    if (fs.existsSync(cacheFile)) html = fs.readFileSync(cacheFile, "utf8");
    else {
        // Manga/Manhwa/Manhua voib muutuda URL-i sees
        const res = await delayedFetch(`${BASE}/manga/${SLUG}-manhwa/chapter-${chapter}/`);
        if (!res.ok) {
            console.log(`Chapter ${chapter} returned ${res.status}; stopping`);
            break;
        }
        html = await res.text();
        fs.writeFileSync(cacheFile, html);
    }

    const $ = cheerio.load(html);// Peab arvestama sellega, et erinevatel m// Peab arvestama sellega, et erinevatel mangadel voib olla erinev URL struktuurangadel voib olla erinev URL struktuur
    const sources = $("img.wp-manga-chapter-img").toArray().map(img => $(img).attr("src")?.trim()).filter((src): src is string => !!src && /\d+\.(jpg|jpeg|png)$/i.test(src));
    if (!sources.length) { console.log(`No matching images found on chapter ${chapter}`); break; }

    for (const src of sources) {
        const url = new URL(src, BASE).href, file = `${IMG_DIR}/${url.split("/").pop()}`;
        if (fs.existsSync(file)) continue;
        console.log("Downloading:", url);
        await Bun.write(file, await delayedFetch(url));
    }
}