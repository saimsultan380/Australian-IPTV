import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const raw = fs.readFileSync(path.join(root, "prompt.md"), "utf8");
const chunks = raw.split(/^SEO Title:\s*$/m).filter(Boolean);

function cleanLine(line) {
  return line
    .replace(/<\/?em>/gi, "")
    .replace(/<a href="([^"]+)">([^<]+)<\/a>/gi, "$2 ($1)")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function parseMeta(chunk) {
  const lines = chunk.replace(/\r\n/g, "\n").split("\n");
  const seoTitle = cleanLine(lines[0] || lines[1] || "");
  let i = 1;
  while (i < lines.length && !/^Meta Description:/i.test(lines[i])) i++;
  i++;
  const descLines = [];
  while (i < lines.length && !/^URL Slug:/i.test(lines[i])) {
    if (lines[i].trim()) descLines.push(cleanLine(lines[i]));
    i++;
  }
  i++;
  while (i < lines.length && !lines[i].trim()) i++;
  const slugLine = cleanLine(lines[i] || "");
  const slug = slugLine.replace(/^\/|\/$/g, "");
  i++;
  while (i < lines.length && !lines[i].trim()) i++;
  const title = cleanLine(lines[i] || "");
  i++;
  const body = lines.slice(i).join("\n");
  return {
    seoTitle,
    description: descLines.join(" ").trim(),
    slug,
    path: `/${slug}/`,
    title,
    body,
  };
}

const H2_SET = new Set([
  // Blog 1: IPTV Sydney
  "What Is IPTV and How Does It Work in Sydney?",
  "Why Consider IPTV in Sydney?",
  "IPTV Sydney: What Can You Watch?",
  "IPTV Sports in Sydney",
  "Which Devices Support IPTV in Sydney?",
  "Internet Speed Needed for IPTV in Sydney",
  "How to Set Up IPTV in Sydney",
  "IPTV Sydney Plans from Australians IPTV",
  "How to Choose the Right IPTV Provider in Sydney",
  "Is IPTV Legal in Sydney?",
  "Frequently Asked Questions About IPTV Sydney",
  "Explore IPTV Options for Your Sydney Home",

  // Blog 2: IPTV Box Australia
  "What Is an IPTV Box?",
  "How Does an IPTV Box Work?",
  "Types of IPTV Boxes Available in Australia",
  "What Features Should You Check Before Buying an IPTV Box?",
  "Does 4K Support Matter?",
  "Best IPTV Box for Australian Viewers: What Should You Choose?",
  "How to Set Up an IPTV Box in Australia",
  "Internet Speed Required for an IPTV Box",
  "IPTV Box vs Smart TV: Which Is Better?",
  "Common IPTV Box Problems and Solutions",
  "IPTV Box Prices in Australia: What Should You Expect?",
  "IPTV Subscription Compatibility with Australians IPTV",
  "Is Using an IPTV Box Legal in Australia?",
  "Frequently Asked Questions About IPTV Boxes",
  "Choose the Right IPTV Box for Your Home",
]);

const H3_SET = new Set([
  // Blog 1
  "1. Watch Different Types of Entertainment",
  "2. Use Your Existing Streaming Devices",
  "3. Choose a Suitable Subscription Duration",
  "4. Watch at Home or on Compatible Devices",
  "Tips for Better IPTV Streaming",
  "Step 1: Choose your IPTV service",
  "Step 2: Check your device",
  "Step 3: Install a compatible IPTV player",
  "Step 4: Add your access details",
  "Step 5: Load and test your channels",

  // Blog 2
  "1. Android TV Boxes",
  "2. Google TV Streaming Devices",
  "3. Dedicated IPTV Set-Top Boxes",
  "4. Amazon Fire TV Devices",
  "Step 1: Connect the IPTV Box to Your Television",
  "Step 2: Connect to Your Internet",
  "Step 3: Complete the Initial Setup",
  "Step 4: Install an IPTV Player",
  "Step 5: Add Your IPTV Access Details",
  "Step 6: Test Your Channels",
]);

const KNOWN_TABLES = [
  {
    headerMatch: (lines, i) => lines[i] === "Content category" && lines[i + 1] === "What to look for",
    cols: 2,
  },
  {
    headerMatch: (lines, i) => lines[i] === "Device" && lines[i + 1] === "IPTV compatibility",
    cols: 2,
  },
  {
    headerMatch: (lines, i) => lines[i] === "Streaming quality" && lines[i + 1] === "Suggested internet speed",
    cols: 2,
  },
  {
    headerMatch: (lines, i) => lines[i] === "Plan" && lines[i + 1] === "Duration" && lines[i + 2] === "Price",
    cols: 3,
  },
  {
    headerMatch: (lines, i) => lines[i] === "Feature" && lines[i + 1] === "What to look for",
    cols: 2,
  },
  {
    headerMatch: (lines, i) => lines[i] === "Streaming quality" && lines[i + 1] === "Suggested speed per stream",
    cols: 2,
  },
  {
    headerMatch: (lines, i) => lines[i] === "Comparison" && lines[i + 1] === "IPTV Box" && lines[i + 2] === "Smart TV",
    cols: 3,
  },
  {
    headerMatch: (lines, i) => lines[i] === "Problem" && lines[i + 1] === "Possible solution",
    cols: 2,
  },
];

const KNOWN_LIST_ITEMS = new Set([
  // Blog 1
  "Choose an IPTV service that provides access to the content you want.",
  "Check whether your device is supported.",
  "Install a compatible IPTV player if required.",
  "Enter the connection details provided by the service.",
  "Load the available channels and start watching.",
  "Live television channels",
  "Australian and international entertainment",
  "News and current affairs",
  "Sports and live events",
  "Movies and TV series",
  "Documentaries",
  "Children's programming",
  "Music and lifestyle content",
  "Use an Ethernet connection where possible.",
  "Connect your device to a 5 GHz Wi-Fi network if supported.",
  "Keep your router in a central, open position.",
  "Pause large downloads while streaming.",
  "Restart your router and streaming device.",
  "Test another channel to check whether the issue affects one stream or the whole service.",
  "Content availability: Check whether the channels, sports and entertainment you want are included.",
  "Device compatibility: Make sure the service works with your existing television or streaming device.",
  "Streaming quality: Check supported resolutions and the internet requirements.",
  "Connection limits: Find out how many devices can stream at the same time.",
  "Customer support: Look for clear setup instructions and a way to get help with technical problems.",
  "Pricing: Compare the full subscription cost in AUD, not just an advertised monthly equivalent.",
  "Content rights: Confirm that the provider is authorised to distribute the content it offers.",

  // Blog 2
  "News and entertainment",
  "Children's programmes",
  "International television content",
  "Connect the box to your TV: Use an HDMI cable to connect the device to an available HDMI port.",
  "Connect to the internet: Use Wi-Fi or an Ethernet cable, depending on the device.",
  "Install a compatible application: Choose an IPTV player or streaming application that supports your device.",
  "Add your content access details: Follow the service's instructions to connect to the available channels and streams.",
  "For everyday streaming: Choose a reliable device with a simple interface and good application support.",
  "For 4K televisions: Look for supported 4K output and suitable hardware.",
  "For older televisions: Check whether the TV has an available HDMI port.",
  "For wired connections: Consider a box with an Ethernet port.",
  "For flexible applications: Choose a device with a supported app store and regular updates.",
  "For simple operation: Look for a comfortable remote control and an easy-to-use interface.",
  "Device specifications and supported resolution.",
  "Available applications and operating system.",
  "Wi-Fi and Ethernet connectivity.",
  "Manufacturer warranty and support.",
  "Software updates and security features.",
  "Total cost, including any accessories.",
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
    exportName: "iptvSydneyPost",
    file: "src/lib/blog-iptv-sydney.ts",
    date: "2026-12-07",
    dateLabel: "7 Dec 2026",
    category: "Guides",
    excerpt:
      "Need IPTV in Sydney? Compare device support, live TV, sports, movies, setup tips and flexible AUD plans from Australians IPTV.",
    coverImage: "/images/blog/iptv-sydney-cover.jpg",
    coverAlt: "IPTV Sydney watch live TV, sports and movies across Sydney",
  },
  {
    meta: parseMeta(chunks[1]),
    exportName: "iptvBoxAustraliaPost",
    file: "src/lib/blog-iptv-box-australia.ts",
    date: "2026-12-07",
    dateLabel: "7 Dec 2026",
    category: "Devices",
    excerpt:
      "Compare IPTV box options in Australia. Learn about Android TV boxes, features, setup, apps and what to check before choosing a device.",
    coverImage: "/images/blog/iptv-box-australia-cover.jpg",
    coverAlt: "IPTV Box Australia devices, setup and buying guide",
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
