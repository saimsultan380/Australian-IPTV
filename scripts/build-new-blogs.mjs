import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const raw = fs.readFileSync(path.join(root, "prompt.md"), "utf8");

// Split into the 3 blog chunks
const chunk1Start = raw.indexOf("SEO Title:");
const chunk2Start = raw.indexOf("SEO title");
const chunk3Start = raw.indexOf("H1 / SEO title");

const chunks = [
  raw.slice(chunk1Start, chunk2Start),
  raw.slice(chunk2Start, chunk3Start),
  raw.slice(chunk3Start),
];

function cleanLine(line) {
  return line
    .replace(/<\/?em>/gi, "")
    .replace(/<Link\s+url="([^"]+)"\s+title="([^"]+)"\s*\/>/gi, "$2 ($1)")
    .replace(/<a href="([^"]+)">([^<]+)<\/a>/gi, "$2 ($1)")
    .replace(/<text[^>]*>([^<]*)<\/text>/gi, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/A12foronemonth,A25 for three months, A40forsixmonthsandA55 for twelve months\./g, "A$12 for one month, A$25 for three months, A$40 for six months and A$55 for twelve months.")
    .trim();
}

function parseMeta(chunk) {
  const lines = chunk.replace(/\r\n/g, "\n").split("\n");
  let i = 1;
  while (i < lines.length && !lines[i].trim()) i++;
  const seoTitle = cleanLine(lines[i] || "");
  i++;

  while (i < lines.length && !/^(Meta Description|Meta description|Suggested URL slug):?/i.test(lines[i])) i++;
  let slug = "";
  let description = "";

  // Handle both orderings (Meta Description then URL Slug, or Suggested URL slug then Meta description)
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
  // Blog 1: iPhone
  "Can You Watch IPTV on an iPhone in Australia?",
  "What Do You Need to Set Up IPTV on an iPhone?",
  "How to Download an IPTV App on iPhone",
  "How to Install and Set Up Australia IPTV on iPhone",
  "How to Watch Aus IPTV on iPhone After Setup",
  "How to Watch Australia IPTV on iPhone Using Safari",
  "Can You Watch IPTV on an iPad?",
  "How to Watch IPTV Australia on a Bigger Screen from Your iPhone",
  "How Much Internet Data Does IPTV Use on an iPhone?",
  "Common IPTV on iPhone Problems and How to Fix Them",
  "What to Do If IPTV Keeps Buffering on iPhone",
  "Tips for a Better IPTV Experience on iPhone in Australia",
  "Choosing an IPTV Subscription for Your iPhone",
  "Is IPTV Legal to Watch on an iPhone in Australia?",
  "Frequently Asked Questions",
  "Start Watching IPTV on Your iPhone in Australia",

  // Blog 2: Free Popular IPTV Playlist
  "What Is a Free Popular IPTV Playlist?",
  "Where to Find Free Popular IPTV Playlists",
  "Free IPTV M3U Playlist: How Does It Work?",
  "M3U vs M3U8",
  "How to Add a Free IPTV Playlist to an IPTV Player",
  "How to Use Free IPTV Playlists on Different Devices",
  "Why Do Free IPTV Playlists Stop Working?",
  "How to Fix an IPTV Playlist That Is Not Working",
  "Free IPTV Playlist vs Paid IPTV Subscription",
  "Looking for a More Convenient IPTV Setup in Australia?",
  "Is It Safe to Use Free Popular IPTV Playlists?",

  // Blog 3: Best IPTV Australia
  "What Makes the Best IPTV Provider in Australia?",
  "Why Choose Australians IPTV for Your Streaming Needs?",
  "Australians IPTV Subscription Plans and Pricing",
  "How to Choose the Best IPTV Service in Australia",
  "Best IPTV Australia: Which Devices Can You Use?",
  "What Content Can You Watch with an IPTV Subscription?",
  "How to Get Started with Australians IPTV",
  "Is IPTV Legal in Australia?",
  "Why Australians Choose a Flexible IPTV Setup",
  "Get Started with Australians IPTV Today",
]);

const H3_SET = new Set([
  // Blog 1
  "Step 1: Open the Apple App Store",
  "Step 2: Search for an IPTV Player",
  "Step 3: Check the Application Details",
  "Step 4: Tap Get or Download",
  "Step 5: Open the Installed App",
  "Method 1: Set Up IPTV on iPhone Using an M3U Playlist URL",
  "Method 2: Set Up IPTV Australia on iPhone Using Xtream Codes",
  "Method 3: Import an M3U Playlist File",
  "Using Apple AirPlay",
  "Using Screen Mirroring",
  "Tips to Reduce IPTV Data Usage",

  // Blog 2
  "1. IPTV-org Public Playlist Project",
  "2. Public Broadcaster Streaming Platforms",
  "3. Open-Source IPTV Directories",
  "Free IPTV Playlist on Amazon Firestick",
  "Free IPTV Playlist on Android TV",
  "Free IPTV Playlist on Samsung and LG Smart TVs",
  "Free IPTV Playlist on iPhone and iPad",
  "Free IPTV Playlist on Windows and Mac",
  "1. Check the playlist URL",
  "2. Refresh the playlist",
  "3. Test another channel",
  "4. Check your internet connection",
  "5. Update your IPTV player",
  "6. Check the playlist source",
  "Explore Different Entertainment Categories",
  "Use Compatible Streaming Devices",
  "Choose a Subscription Period",

  // Blog 3
  "Live TV and Entertainment in One Place",
  "Sports and Live Events",
  "HD and 4K Streaming Options",
  "Compatible with Popular Devices",
  "Flexible Subscription Plans",
  "1. Check the Channels You Actually Watch",
  "2. Test Streaming on Your Own Internet Connection",
  "3. Confirm Device Compatibility",
  "4. Compare the Total Subscription Cost",
  "5. Check Support and Subscription Conditions",
  "Australian and International TV Channels",
  "Sports and Live Entertainment",
  "Movies and TV Series",
]);

const KNOWN_TABLES = [
  { headerMatch: (lines, i) => lines[i] === "Requirement" && lines[i + 1] === "Why you need it", cols: 2 },
  { headerMatch: (lines, i) => lines[i] === "Streaming quality" && lines[i + 1] === "Approximate data per hour", cols: 2 },
  { headerMatch: (lines, i) => lines[i] === "Problem" && lines[i + 1] === "Possible reason" && lines[i + 2] === "What to try", cols: 3 },
  { headerMatch: (lines, i) => lines[i] === "Plan" && lines[i + 1] === "Duration" && lines[i + 2] === "Price", cols: 3 },
  { headerMatch: (lines, i) => lines[i] === "Playlist element" && lines[i + 1] === "Purpose", cols: 2 },
  { headerMatch: (lines, i) => lines[i] === "Feature" && lines[i + 1] === "M3U" && lines[i + 2] === "M3U8", cols: 3 },
  { headerMatch: (lines, i) => lines[i] === "Feature" && lines[i + 1] === "Free IPTV playlist" && lines[i + 2] === "Paid IPTV subscription", cols: 3 },
  { headerMatch: (lines, i) => lines[i] === "Plan" && lines[i + 1] === "Subscription period" && lines[i + 2] === "Price", cols: 3 },
  { headerMatch: (lines, i) => lines[i] === "Device" && lines[i + 1] === "Typical setup method", cols: 2 },
];

const KNOWN_LIST_ITEMS = new Set([
  "Australian television channels", "News and current affairs", "Sports and live events",
  "Movies and TV series", "Documentaries", "International entertainment", "Children's programmes",
  "iOS compatibility", "Supported playlist formats", "M3U URL support",
  "Xtream Codes compatibility, if required", "EPG support", "Channel organisation and favourites",
  "App privacy information", "User reviews and developer details",
  "M3U playlist URL", "Xtream Codes API login", "Local playlist file",
  "Open your IPTV player on your iPhone.", "Find an option such as Add Playlist, Add M3U URL or Load Playlist.",
  "Select the M3U URL option.", "Enter the playlist name if the application requests one.",
  "Copy the M3U playlist URL supplied by your IPTV provider.", "Paste the complete URL into the required field.",
  "Save the details and allow the application to load the playlist.", "Open the channel list and test a stream.",
  "Open your compatible IPTV application.", "Select Add User, Login with Xtream Codes or a similar option.",
  "Enter the account username supplied by your provider.", "Enter the corresponding password.",
  "Add the server URL or portal address.", "Check the details for typing errors.",
  "Select Login or Add User.", "Wait for the application to retrieve the available content.",
  "Download the playlist file from the trusted source.", "Save it in the Files app on your iPhone.",
  "Open an IPTV player that supports local playlist imports.", "Select its import or file upload option.",
  "Browse to the saved M3U file.", "Select the file and allow the player to process it.",
  "Open the playlist and test the available streams.",
  "Open your IPTV player.", "Select the connected playlist or user profile.",
  "Browse the available channel categories.", "Use the search option to find a channel.",
  "Tap the channel you want to watch.", "Wait for the stream to load.",
  "Use the playback controls to adjust the viewing experience.",
  "Favourite channels", "Recently watched content", "Electronic Programme Guide (EPG)",
  "Search and filtering", "Full-screen playback", "Audio and subtitle settings, where supported",
  "AirPlay support, where available",
  "Open Safari on your iPhone.", "Visit the web player address supplied by your IPTV provider.",
  "Check that the website uses a secure connection.", "Enter your authorised login details if requested.",
  "Load the available content.", "Select a supported channel and start playback.",
  "Connect your iPhone and receiving device to the same Wi-Fi network.", "Open the IPTV application.",
  "Start playing a supported stream.", "Look for the AirPlay icon in the playback controls.",
  "Select your compatible television or receiving device.",
  "Open Control Centre on your iPhone.", "Tap Screen Mirroring.",
  "Select your compatible receiving device.", "Open your IPTV player and start playback.",
  "Connect to home Wi-Fi whenever possible.", "Select a lower video quality if the player supports it.",
  "Avoid leaving streams running in the background.", "Check your mobile data usage in iPhone Settings.",
  "Disable automatic playback if your application provides that option.", "Be careful when watching high-resolution streams away from Wi-Fi.",
  "Test your internet speed.", "Switch between Wi-Fi and mobile data to identify a network issue.",
  "Restart your router if other devices are also experiencing problems.", "Close unnecessary background applications.",
  "Reduce streaming quality if the player supports it.", "Update your IPTV application.",
  "Contact your provider if multiple streams continue to fail.",
  "Keep iOS updated: Install supported software updates to maintain application compatibility.",
  "Use a trusted IPTV player: Download applications through official sources and review their privacy information.",
  "Protect your playlist URL: Treat M3U links and account credentials as private information.",
  "Use a stable connection: Reliable Wi-Fi can help reduce playback interruptions.",
  "Check device compatibility: Make sure your player supports your iPhone model and iOS version.",
  "Review content availability: Confirm which channels and programmes are included in your service.",
  "Check connection limits: Some IPTV subscriptions restrict the number of simultaneous streams.",
  "Check whether the provider is authorised to distribute its content.", "Review the service's terms and conditions.",
  "Avoid unknown playlists and suspicious download websites.", "Do not assume that free or paid access automatically means a stream is authorised.",
  "Protect your login information and personal details.",
  // Blog 2
  "IPTV playlist: Contains the channel information and stream URLs.",
  "IPTV player: An application that reads the playlist and plays compatible streams.",
  "Internet connection: Allows your device to access the online video streams.",
  "ABC iview", "SBS On Demand", "7plus", "9Now", "10",
  "Who maintains the playlist.", "Whether the stream source is identifiable.",
  "Whether the channel owner permits redistribution.", "When the playlist was last updated.",
  "Whether the links use secure HTTPS connections.",
  "Find a compatible playlist: Choose a publicly available M3U or M3U8 playlist from a source you trust.",
  "Open your IPTV player: Install and launch a compatible application on your device.",
  "Select the playlist option: Look for an option such as Add Playlist, Load M3U or Add URL.",
  "Enter the playlist URL: Paste the complete playlist address if you are using an online playlist.",
  "Import the file: If you downloaded an M3U file, select the file from your device where supported.",
  "Wait for loading: Allow the application to process the playlist and organise its channels.",
  "Test the streams: Open a few channels to check whether their links are working.",
  "Open the app store on your Fire TV device.", "Search for a compatible IPTV player.",
  "Install and launch the application.", "Select the option to add an M3U playlist.",
  "Enter the authorised playlist URL.", "Wait for the channel list to load.",
  "Open Google Play on your device.", "Find a compatible IPTV player.", "Install the application.",
  "Choose the M3U playlist option.", "Enter your playlist URL or import the file.", "Browse the channels after the playlist loads.",
  "Open the IPTV player.", "Choose the M3U import or URL option.",
  "Paste your playlist address or select a supported file.", "Allow the application to load the channels.", "Select a stream to test playback.",
  "Live television and entertainment", "Sports and live-event programming", "Different content categories for household viewing",
  "Amazon Firestick and Fire TV", "Samsung Smart TVs", "LG Smart TVs", "Android TV and Google TV",
  "Android phones and tablets", "iPhone and iPad", "Apple TV", "Windows and Mac computers", "Compatible TV boxes and streaming devices",
  "Use recognised sources with identifiable maintainers.", "Avoid downloading suspicious executable files.",
  "Do not provide passwords or payment details to unknown playlist websites.", "Check whether the broadcaster authorises the stream's distribution.",
  "Avoid playlists advertising premium copyrighted channels for free without evidence of permission.",
  "Keep your IPTV player and device software updated.", "Use secure connections where available.",
  // Blog 3
  "Content selection: Look for live TV, sports, movies, TV shows and international entertainment that match your interests.",
  "Streaming quality: Check the available picture quality, including HD, Full HD and 4K options where supported.",
  "Device compatibility: Make sure the service works with your Smart TV, Firestick, Android device, iPhone or computer.",
  "Subscription flexibility: Compare monthly and longer-term plans to find an option that suits your budget.",
  "Simple installation: Choose a provider that explains how to connect your subscription to a compatible IPTV player.",
  "Customer assistance: Check how you can contact the provider if you need help with activation, setup or common streaming issues.",
  "Transparent terms: Understand the subscription period, number of connections, renewal conditions and content distribution rights before paying.",
  "Amazon Firestick and Fire TV devices", "Windows PCs and Mac computers", "Chromecast and compatible TV boxes",
  "Australian news and general entertainment", "Movies and television series", "Kids' entertainment",
  "Documentary and lifestyle channels", "International and regional programming",
  "Using a stable NBN or other broadband connection.", "Connecting your television through Ethernet where possible.",
  "Using a reliable 5 GHz Wi-Fi connection.", "Avoiding unnecessary downloads while streaming.", "Testing during your usual viewing hours.",
  "Choose your subscription: Review the available plans and select the subscription period that suits you.",
  "Confirm your device: Make sure your Smart TV, Firestick, mobile device or computer supports a compatible IPTV player.",
  "Install an IPTV player: Download a suitable application from a trusted source.",
  "Add your subscription details: Enter the M3U playlist URL or Xtream Codes details provided for your account, depending on the player's supported login method.",
  "Load your content: Allow the application to process your playlist and display the available categories.",
  "Start watching: Browse the available channels and on-demand sections.",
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
    exportName: "iptvOnIphonePost",
    file: "src/lib/blog-australia-iptv-on-iphone.ts",
    date: "2026-12-14",
    dateLabel: "14 Dec 2026",
    category: "Guides",
    excerpt:
      "Learn how to watch Australia IPTV on iPhone. Install a compatible IPTV app, add your playlist or login details & stream on iOS.",
    coverImage: "/images/blog/australia-iptv-on-iphone-cover.jpg",
    coverAlt: "Australia IPTV on iPhone install and watch guide",
  },
  {
    meta: parseMeta(chunks[1]),
    exportName: "freePopularIptvPlaylistPost",
    file: "src/lib/blog-free-popular-iptv-playlist.ts",
    date: "2026-12-14",
    dateLabel: "14 Dec 2026",
    category: "Guides",
    excerpt:
      "Find a free popular IPTV playlist, explore M3U sources, learn how to add channels to your IPTV player and discover reliable IPTV options in Australia.",
    coverImage: "/images/blog/free-popular-iptv-playlist-cover.jpg",
    coverAlt: "Free popular IPTV playlist M3U channels and setup guide",
  },
  {
    meta: parseMeta(chunks[2]),
    exportName: "bestIptvAustraliaPost",
    file: "src/lib/blog-best-iptv-australia.ts",
    date: "2026-12-14",
    dateLabel: "14 Dec 2026",
    category: "Guides",
    excerpt:
      "Compare the best IPTV Australia options with Australians IPTV. Explore flexible AU IPTV plans, live TV, sports, device support & subscription features.",
    coverImage: "/images/blog/best-iptv-australia-cover.jpg",
    coverAlt: "Best IPTV Australia from Australians IPTV guide",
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
