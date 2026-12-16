import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const raw = fs.readFileSync(path.join(root, "prompt.md"), "utf8");

const chunk2Start = raw.indexOf("SEO title", 10);
const chunks = [
  raw.slice(0, chunk2Start),
  raw.slice(chunk2Start),
];

function cleanLine(line) {
  return line
    .replace(/<\/?em>/gi, "")
    .replace(/<Link\s+url="([^"]+)"\s+title="([^"]+)"\s*\/>/gi, "$2 ($1)")
    .replace(/<a href="([^"]+)">([^<]+)<\/a>/gi, "$2 ($1)")
    .replace(/<text[^>]*>([^<]*)<\/text>/gi, "$1")
    .replace(/<AsyncImage[^>]*\/>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function parseMeta(chunk) {
  const lines = chunk.replace(/\r\n/g, "\n").split("\n");
  let i = 1;
  while (i < lines.length && !lines[i].trim()) i++;
  const seoTitle = cleanLine(lines[i] || "");
  i++;

  let slug = "";
  let description = "";
  for (let pass = 0; pass < 2; pass++) {
    while (i < lines.length && !lines[i].trim()) i++;
    const header = lines[i] || "";
    if (/^(Suggested )?URL [Ss]lug:?/i.test(header)) {
      i++;
      while (i < lines.length && !lines[i].trim()) i++;
      slug = cleanLine(lines[i] || "").replace(/^\/|\/$/g, "");
      i++;
    } else if (/^Meta [Dd]escription:?/i.test(header)) {
      i++;
      while (i < lines.length && !lines[i].trim()) i++;
      const descLines = [];
      while (i < lines.length && !/^(Suggested )?URL [Ss]lug:?/i.test(lines[i]) && lines[i].trim() !== "") {
        descLines.push(cleanLine(lines[i]));
        i++;
      }
      description = descLines.join(" ").trim();
    }
  }

  while (i < lines.length && !lines[i].trim()) i++;
  const title = cleanLine(lines[i] || "");
  i++;
  const body = lines.slice(i).join("\n");
  return {
    seoTitle,
    description,
    slug,
    path: `/${slug}/`,
    title,
    body,
  };
}

const H2_SET = new Set([
  // Blog 1: VLC
  "What Is IPTV VLC Player Setup?",
  "How to Set Up IPTV for VLC Player on Windows",
  "How to Add an IPTV Playlist to VLC Using an M3U File",
  "How to Use IPTV in VLC Player on Mac",
  "Can You Use VLC IPTV Player on Android and iPhone?",
  "How to Watch IPTV Online with VLC Player",
  "IPTV in VLC Player: What Features Can You Use?",
  "Does VLC Have an IPTV Electronic Programme Guide?",
  "Can VLC Play Xtream Codes IPTV?",
  "VLC Media Player IPTV vs Dedicated IPTV Player",
  "Common VLC IPTV Problems and How to Fix Them",
  "How Much Internet Speed Do You Need for IPTV in VLC?",
  "Get an IPTV Subscription for Your Compatible Player in Australia",
  "Frequently Asked Questions About IPTV VLC Player",

  // Blog 2: Xtream
  "What Is Xtream IPTV?",
  "What Are Xtream Codes for IPTV?",
  "Xtream Codes Login Details Explained",
  "Xtream Codes vs M3U Playlist: What Is the Difference?",
  "How to Set Up Xtream Codes for IPTV",
  "How to Use Xtream IPTV on Different Devices",
  "What Can You Access Through Xtream IPTV?",
  "Common Xtream Codes IPTV Problems and How to Fix Them",
  "Xtream Codes vs VLC Media Player",
  "Is Xtream IPTV Safe and Legal in Australia?",
  "Looking for an IPTV Subscription in Australia?",
  "Frequently Asked Questions About Xtream IPTV",
]);

const H3_SET = new Set([
  // Blog 1
  "Step 1: Download and Install VLC Media Player",
  "Step 2: Open VLC Media Player",
  "Step 3: Select Open Network Stream",
  "Step 4: Enter Your M3U Playlist URL",
  "Step 5: Click Play",
  "Step 6: Open the IPTV Channel List",
  "Follow These Steps",
  "VLC IPTV on Android",
  "VLC IPTV on iPhone and iPad",
  "When Should You Choose VLC?",
  "When Should You Consider a Dedicated IPTV Player?",
  "1. VLC Cannot Open the Network Stream",
  "2. IPTV Keeps Buffering in VLC",
  "3. IPTV Playlist Loads but Channels Do Not Play",
  "4. VLC Shows a Black Screen",
  "5. IPTV Playlist Is Empty",
  "Explore Entertainment Categories",
  "Use Your Preferred Compatible Device",
  "Compare Australians IPTV Subscription Plans",

  // Blog 2
  "Step 1: Choose a Compatible IPTV Player",
  "Step 2: Open the Application",
  "Step 3: Enter Your IPTV Login Details",
  "Step 4: Submit Your Login Information",
  "Step 5: Wait for the Content to Load",
  "Step 6: Start Watching",
  "Xtream IPTV on Amazon Firestick",
  "Xtream IPTV on Android TV and Google TV",
  "Xtream IPTV on Samsung and LG Smart TVs",
  "Xtream IPTV on Android Phones and Tablets",
  "Xtream IPTV on iPhone and iPad",
  "Xtream Codes on Windows and Mac",
  "Live TV Channels",
  "Movies and Video on Demand",
  "TV Series",
  "Electronic Programme Guide",
  "1. Xtream Codes Invalid Username or Password",
  "2. Xtream Codes Connection Failed",
  "3. Xtream IPTV Keeps Buffering",
  "4. Xtream Codes Login Works but Channels Are Missing",
  "5. Xtream Codes EPG Is Not Working",
  "Explore Live TV, Sports and Entertainment",
  "Compatible Devices for IPTV Viewing",
  "Compare Australians IPTV Plans",
]);

const KNOWN_TABLES = [
  { headerMatch: (lines, i) => lines[i] === "Feature" && lines[i + 1] === "How it helps", cols: 2 },
  { headerMatch: (lines, i) => lines[i] === "Feature" && lines[i + 1] === "VLC Media Player" && lines[i + 2] === "Dedicated IPTV Player", cols: 3 },
  { headerMatch: (lines, i) => lines[i] === "Streaming quality" && lines[i + 1] === "Suggested internet speed", cols: 2 },
  { headerMatch: (lines, i) => lines[i] === "Plan" && lines[i + 1] === "Duration" && lines[i + 2] === "Price", cols: 3 },
  { headerMatch: (lines, i) => lines[i] === "Login detail" && lines[i + 1] === "What it means", cols: 2 },
  { headerMatch: (lines, i) => lines[i] === "Feature" && lines[i + 1] === "Xtream Codes" && lines[i + 2] === "M3U Playlist", cols: 3 },
  { headerMatch: (lines, i) => lines[i] === "Application field" && lines[i + 1] === "Information to enter", cols: 2 },
  { headerMatch: (lines, i) => lines[i] === "Problem" && lines[i + 1] === "Possible cause" && lines[i + 2] === "What to check", cols: 3 },
  { headerMatch: (lines, i) => lines[i] === "Feature" && lines[i + 1] === "Xtream Codes-compatible IPTV app" && lines[i + 2] === "VLC Media Player", cols: 3 },
];

const KNOWN_LIST_ITEMS = new Set([
  // Blog 1
  "VLC Media Player: The application used to open and play your streams.",
  "M3U or M3U8 playlist: A file or URL containing the available channel information.",
  "Internet connection: A stable connection that allows VLC to access the online streams.",
  "You have copied the complete URL.", "There are no unnecessary spaces.",
  "The address has not expired.", "You are using the correct playlist link rather than the provider's general website address.",
  "Open VLC Media Player.", "Select Media from the menu.", "Click Open File.",
  "Browse your computer and locate the M3U or M3U8 file.", "Select the file and click Open.",
  "Wait for VLC to process the playlist.", "Open the playlist window to browse the available entries.",
  "Download VLC from the official VideoLAN website.", "Install the application on your Mac.",
  "Select File → Open Network.", "Paste your M3U or supported stream URL into the address field.",
  "Click Open to start loading the stream.", "Open the playlist window to select another channel if multiple entries are available.",
  "Open VLC on your Android phone or tablet.", "Find the network stream option.",
  "Enter the supported M3U or stream URL.", "Start playback.", "Use the available playback controls to manage the stream.",
  "Launch VLC.", "Open its network section.", "Select the network stream option if available.", "Enter your supported stream address.",
  "Obtain an authorised M3U playlist URL or direct stream URL.", "Open VLC on your device.",
  "Select the network stream option.", "Paste the complete address.",
  "Want a free media player for your computer.", "Already have a compatible M3U playlist.",
  "Need to test whether a particular stream works.", "Prefer a straightforward playback interface.", "Do not need advanced IPTV features.",
  "A television-style channel interface.", "Better channel organisation.", "EPG and programme information.",
  "Favourites and category management.", "Supported Xtream Codes login.", "Additional IPTV-specific playback features.",
  "Incorrect playlist URL.", "Expired stream link.", "Server access restrictions.", "Unavailable source.", "Incorrectly copied address.",
  "Restart your router.", "Use an Ethernet connection if possible.", "Move closer to your Wi-Fi router.",
  "Pause other bandwidth-heavy activities.", "Test another available channel.", "Check whether the same stream buffers on another device.",
  "Test another channel from the same playlist.", "Confirm that the stream URL is still active.",
  "Check whether the source requires additional access permissions.", "Make sure the stream format is supported.",
  "Contact the playlist provider if the supplied link should still be active.",
  "Live television and entertainment.", "Sports and live-event programming.", "Movies and television series.",
  "News and international channels.", "Different entertainment categories for household viewing.",
  "Amazon Firestick and Fire TV.", "Samsung Smart TVs.", "LG Smart TVs.", "Android TV and Google TV.",
  "Android phones and tablets.", "iPhone and iPad.", "Apple TV.", "Windows and Mac computers.", "Compatible TV boxes and streaming devices.",

  // Blog 2
  "Username: Your account username supplied by the IPTV provider.",
  "Password: The password associated with your account.",
  "Server URL: The server address used to connect your IPTV application.",
  "Xtream Codes API login: Enter a username, password and server URL.",
  "M3U playlist: Enter a playlist URL containing the available stream information.",
  "Add User", "Add Playlist", "Xtream Codes API", "Login with Xtream Codes", "Add Account",
  "Live TV", "Movies or video on demand", "TV series", "Channel categories", "Electronic Programme Guide (EPG)",
  "Open the Amazon Appstore or another trusted application source.", "Find an IPTV player that supports Xtream Codes.",
  "Install and launch the application.", "Select the Xtream Codes login option.",
  "Enter your username, password and server URL.", "Submit the details and wait for the content to load.",
  "Open Google Play on your television.", "Search for a compatible IPTV player.", "Install and open the application.",
  "Choose the Xtream Codes API option.", "Enter your account credentials.", "Connect and browse the available categories.",
  "Open Google Play.", "Search for a compatible IPTV application.", "Install and launch the player.",
  "Select Xtream Codes login.", "Enter your account details.", "Connect and browse the available content.",
  "Install a compatible IPTV player.", "Open the application.", "Select the supported Xtream Codes login method.",
  "Submit the details.", "Wait for the application to load the available content.",
  "Accidentally copying a space.", "Confusing uppercase and lowercase characters.", "Entering an old password.",
  "Using credentials from another account.", "Copying an incomplete username.",
  "Check your internet connection.", "Re-enter the complete server URL.", "Confirm that the URL has not been altered.",
  "Restart the IPTV application.", "Restart your router if necessary.", "Contact your provider if the server remains inaccessible.",
  "Use a stable broadband connection.", "Connect your television through Ethernet where possible.",
  "Move your device closer to the Wi-Fi router.", "Close unnecessary applications using your network.",
  "Test another available channel.", "Restart your router and IPTV application.",
  "Check who operates the service.", "Review its subscription conditions.",
  "Confirm that it is authorised to distribute the advertised content.", "Avoid unknown websites offering premium content without evidence of distribution rights.",
  "Do not share your username and password with untrusted people.", "Use applications from trusted sources.", "Protect your account and device information.",
  "Live television and general entertainment.", "Movies and TV series.", "Different viewing categories for household entertainment.",
]);

function flushList(blocks, items) {
  if (!items.length) return;
  blocks.push({ type: "ul", items: [...items] });
  items.length = 0;
}

function parseBody(body) {
  const rawLines = body.replace(/\r\n/g, "\n").split("\n");
  const cleanLines = rawLines.map(cleanLine);
  const blocks = [];
  let i = 0;
  const listBuf = [];

  while (i < rawLines.length) {
    const line = cleanLines[i];

    if (!line) {
      flushList(blocks, listBuf);
      i++;
      continue;
    }

    if (H2_SET.has(line)) {
      flushList(blocks, listBuf);
      blocks.push({ type: "h2", text: line });
      i++;
      continue;
    }

    if (H3_SET.has(line)) {
      flushList(blocks, listBuf);
      blocks.push({ type: "h3", text: line });
      i++;
      continue;
    }

    const faq = line.match(/^(\d+)\.\s+(.+\?)$/);
    if (faq) {
      flushList(blocks, listBuf);
      blocks.push({ type: "h3", text: `${faq[1]}. ${faq[2]}` });
      i++;
      const ans = [];
      while (i < rawLines.length) {
        const nextClean = cleanLines[i];
        if (!nextClean) {
          i++;
          break;
        }
        if (/^\d+\.\s+/.test(nextClean) || H2_SET.has(nextClean) || H3_SET.has(nextClean)) break;
        ans.push(nextClean);
        i++;
      }
      if (ans.length) blocks.push({ type: "p", text: ans.join(" ") });
      continue;
    }

    const tableDef = KNOWN_TABLES.find((t) => t.headerMatch(cleanLines, i));
    if (tableDef) {
      flushList(blocks, listBuf);
      const cols = tableDef.cols;
      const headers = [];
      for (let c = 0; c < cols; c++) {
        headers.push(cleanLines[i + c]);
      }
      i += cols;

      const rows = [];
      while (i < rawLines.length) {
        if (!rawLines[i].trim()) {
          i++;
          break;
        }
        const firstCell = cleanLines[i];
        if (H2_SET.has(firstCell) || H3_SET.has(firstCell) || /^\d+\.\s+/.test(firstCell)) break;

        const row = [];
        let breakTable = false;
        for (let c = 0; c < cols; c++) {
          if (i + c >= rawLines.length || !rawLines[i + c].trim()) {
            breakTable = true;
            break;
          }
          const cell = cleanLines[i + c];
          if (H2_SET.has(cell) || H3_SET.has(cell)) {
            breakTable = true;
            break;
          }
          row.push(cell);
        }
        if (breakTable || row.length < cols) break;
        rows.push(row);
        i += cols;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    if (KNOWN_LIST_ITEMS.has(line)) {
      listBuf.push(line);
      i++;
      continue;
    }

    flushList(blocks, listBuf);

    const para = [line];
    i++;
    while (i < rawLines.length) {
      if (!rawLines[i].trim()) {
        i++;
        break;
      }
      const nextClean = cleanLines[i];
      if (!nextClean) {
        i++;
        continue;
      }
      if (
        H2_SET.has(nextClean) ||
        H3_SET.has(nextClean) ||
        /^\d+\.\s+/.test(nextClean) ||
        KNOWN_TABLES.some((t) => t.headerMatch(cleanLines, i)) ||
        KNOWN_LIST_ITEMS.has(nextClean)
      ) {
        break;
      }
      para.push(nextClean);
      i++;
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }

  flushList(blocks, listBuf);
  return blocks;
}

function tsString(s) {
  return JSON.stringify(s);
}

function emitBlocks(blocks) {
  return blocks
    .map((b) => {
      if (b.type === "p" || b.type === "h2" || b.type === "h3") {
        return `    { type: ${tsString(b.type)}, text: ${tsString(b.text)} },`;
      }
      if (b.type === "ul" || b.type === "ol") {
        const items = b.items.map((it) => `      ${tsString(it)},`).join("\n");
        return `    {\n      type: ${tsString(b.type)},\n      items: [\n${items}\n      ],\n    },`;
      }
      if (b.type === "table") {
        const headers = b.headers.map((h) => `      ${tsString(h)},`).join("\n");
        const rows = b.rows
          .map((r) => `      [${r.map((c) => tsString(c)).join(", ")}],`)
          .join("\n");
        return `    {\n      type: "table",\n      headers: [\n${headers}\n      ],\n      rows: [\n${rows}\n      ],\n    },`;
      }
      return "";
    })
    .filter(Boolean)
    .join("\n");
}

const postsMeta = [
  {
    meta: parseMeta(chunks[0]),
    exportName: "iptvVlcPlayerPost",
    file: "src/lib/blog-iptv-vlc-player.ts",
    date: "2026-12-17",
    dateLabel: "17 Dec 2026",
    category: "Setup",
    excerpt:
      "Set up IPTV for VLC Player in Australia. Learn how to add an M3U playlist, watch channels, fix playback issues and explore flexible IPTV plans.",
    coverImage: "/images/blog/iptv-vlc-player-cover.jpg",
    coverAlt: "IPTV for VLC Player setup guide and plans in Australia",
  },
  {
    meta: parseMeta(chunks[1]),
    exportName: "xtreamIptvPost",
    file: "src/lib/blog-xtream-iptv.ts",
    date: "2026-12-17",
    dateLabel: "17 Dec 2026",
    category: "Guides",
    excerpt:
      "Learn how Xtream IPTV works, set up Xtream Codes for IPTV, enter your login details, fix common errors and explore IPTV options for Australian viewers.",
    coverImage: "/images/blog/xtream-iptv-and-xtream-iptv-codes-cover.jpg",
    coverAlt: "Xtream IPTV setup guide, Xtream Codes and IPTV login",
  },
];

for (const post of postsMeta) {
  const blocks = parseBody(post.meta.body);
  const content = `import type { BlogPost } from "@/lib/blog-types";

export const ${post.exportName}: BlogPost = {
  slug: ${tsString(post.meta.slug)},
  path: ${tsString(post.meta.path)},
  title: ${tsString(post.meta.title)},
  seoTitle: ${tsString(post.meta.seoTitle)},
  description: ${tsString(post.meta.description)},
  date: ${tsString(post.date)},
  dateLabel: ${tsString(post.dateLabel)},
  category: ${tsString(post.category)},
  excerpt: ${tsString(post.excerpt)},
  coverImage: ${tsString(post.coverImage)},
  coverAlt: ${tsString(post.coverAlt)},
  blocks: [
${emitBlocks(blocks)}
  ],
};
`;
  fs.writeFileSync(path.join(root, post.file), content);
  console.log(`Generated ${post.file}: ${blocks.length} blocks, slug: ${post.meta.slug}`);
}
