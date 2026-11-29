
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const connectDB = require("../config/db");
const { Region } = require("../models");

const ALL_INDIA_FOREST_REGIONS = [

  // ── BIOSPHERE RESERVES (18 UNESCO / MoEFCC recognised) ──────────────────

  { name: "Nilgiri Biosphere Reserve",        slug: "nilgiri-biosphere-reserve",        center: { type: "Point", coordinates: [76.65, 11.40] }, baselineForestCoverHectares: 553600, sensitivityWeight: 2.0 },
  { name: "Nanda Devi Biosphere Reserve",     slug: "nanda-devi-biosphere-reserve",     center: { type: "Point", coordinates: [79.83, 30.37] }, baselineForestCoverHectares: 223674, sensitivityWeight: 2.0 },
  { name: "Sundarbans Biosphere Reserve",     slug: "sundarbans-biosphere-reserve",     center: { type: "Point", coordinates: [88.90, 21.95] }, baselineForestCoverHectares: 989900, sensitivityWeight: 2.0 },
  { name: "Gulf of Mannar Biosphere",         slug: "gulf-of-mannar-biosphere",         center: { type: "Point", coordinates: [79.10, 9.10]  }, baselineForestCoverHectares: 105000, sensitivityWeight: 1.8 },
  { name: "Great Nicobar Biosphere",          slug: "great-nicobar-biosphere",          center: { type: "Point", coordinates: [93.85, 7.00]  }, baselineForestCoverHectares: 885000, sensitivityWeight: 2.0 },
  { name: "Manas Biosphere Reserve",          slug: "manas-biosphere-reserve",          center: { type: "Point", coordinates: [91.00, 26.70] }, baselineForestCoverHectares: 283700, sensitivityWeight: 2.0 },
  { name: "Simlipal Biosphere Reserve",       slug: "simlipal-biosphere-reserve",       center: { type: "Point", coordinates: [86.40, 21.80] }, baselineForestCoverHectares: 845400, sensitivityWeight: 1.8 },
  { name: "Dibru-Saikhowa Biosphere",         slug: "dibru-saikhowa-biosphere",         center: { type: "Point", coordinates: [95.20, 27.65] }, baselineForestCoverHectares: 765000, sensitivityWeight: 1.8 },
  { name: "Dehang-Debang Biosphere",          slug: "dehang-debang-biosphere",          center: { type: "Point", coordinates: [95.80, 28.20] }, baselineForestCoverHectares: 479000, sensitivityWeight: 1.8 },
  { name: "Pachmarhi Biosphere Reserve",      slug: "pachmarhi-biosphere-reserve",      center: { type: "Point", coordinates: [78.43, 22.47] }, baselineForestCoverHectares: 461000, sensitivityWeight: 1.5 },
  { name: "Khangchendzonga Biosphere",        slug: "khangchendzonga-biosphere",        center: { type: "Point", coordinates: [88.15, 27.60] }, baselineForestCoverHectares: 178400, sensitivityWeight: 2.0 },
  { name: "Agasthyamalai Biosphere",          slug: "agasthyamalai-biosphere",          center: { type: "Point", coordinates: [77.20, 8.65]  }, baselineForestCoverHectares: 191216, sensitivityWeight: 2.0 },
  { name: "Achanakmar-Amarkantak Biosphere",  slug: "achanakmar-amarkantak-biosphere",  center: { type: "Point", coordinates: [81.75, 22.50] }, baselineForestCoverHectares: 388000, sensitivityWeight: 1.5 },
  { name: "Kachchh Biosphere Reserve",        slug: "kachchh-biosphere-reserve",        center: { type: "Point", coordinates: [69.80, 23.70] }, baselineForestCoverHectares: 346400, sensitivityWeight: 1.5 },
  { name: "Cold Desert Biosphere Reserve",    slug: "cold-desert-biosphere-reserve",    center: { type: "Point", coordinates: [77.60, 32.55] }, baselineForestCoverHectares: 741200, sensitivityWeight: 1.8 },
  { name: "Seshachalam Biosphere Reserve",    slug: "seshachalam-biosphere-reserve",    center: { type: "Point", coordinates: [79.10, 13.65] }, baselineForestCoverHectares: 480000, sensitivityWeight: 1.8 },
  { name: "Panna Biosphere Reserve",          slug: "panna-biosphere-reserve",          center: { type: "Point", coordinates: [80.00, 24.72] }, baselineForestCoverHectares: 543100, sensitivityWeight: 1.5 },
  { name: "Sheshachalam Hills Biosphere",     slug: "sheshachalam-hills-biosphere",     center: { type: "Point", coordinates: [79.28, 13.70] }, baselineForestCoverHectares: 312000, sensitivityWeight: 1.5 },

  // ── TIGER RESERVES (selected major ones across India) ────────────────────

  { name: "Jim Corbett Tiger Reserve",        slug: "jim-corbett-tiger-reserve",        center: { type: "Point", coordinates: [78.77, 29.53] }, baselineForestCoverHectares: 131954, sensitivityWeight: 2.0 },
  { name: "Kaziranga Tiger Reserve",          slug: "kaziranga-tiger-reserve",          center: { type: "Point", coordinates: [93.17, 26.58] }, baselineForestCoverHectares: 430000, sensitivityWeight: 2.0 },
  { name: "Sundarbans Tiger Reserve",         slug: "sundarbans-tiger-reserve",         center: { type: "Point", coordinates: [88.75, 21.85] }, baselineForestCoverHectares: 258500, sensitivityWeight: 2.0 },
  { name: "Bandhavgarh Tiger Reserve",        slug: "bandhavgarh-tiger-reserve",        center: { type: "Point", coordinates: [80.97, 23.68] }, baselineForestCoverHectares: 144800, sensitivityWeight: 2.0 },
  { name: "Kanha Tiger Reserve",              slug: "kanha-tiger-reserve",              center: { type: "Point", coordinates: [80.61, 22.33] }, baselineForestCoverHectares: 201700, sensitivityWeight: 2.0 },
  { name: "Pench Tiger Reserve",              slug: "pench-tiger-reserve",              center: { type: "Point", coordinates: [79.30, 21.75] }, baselineForestCoverHectares: 116800, sensitivityWeight: 1.8 },
  { name: "Tadoba Tiger Reserve",             slug: "tadoba-tiger-reserve",             center: { type: "Point", coordinates: [79.35, 20.25] }, baselineForestCoverHectares: 116449, sensitivityWeight: 1.8 },
  { name: "Melghat Tiger Reserve",            slug: "melghat-tiger-reserve",            center: { type: "Point", coordinates: [77.22, 21.45] }, baselineForestCoverHectares: 210082, sensitivityWeight: 1.8 },
  { name: "Navegaon-Nagzira Tiger Reserve",   slug: "navegaon-nagzira-tiger-reserve",   center: { type: "Point", coordinates: [79.97, 21.12] }, baselineForestCoverHectares: 134399, sensitivityWeight: 1.5 },
  { name: "Bor Tiger Reserve",                slug: "bor-tiger-reserve",                center: { type: "Point", coordinates: [78.68, 20.85] }, baselineForestCoverHectares: 138500, sensitivityWeight: 1.5 },
  { name: "Ranthambore Tiger Reserve",        slug: "ranthambore-tiger-reserve",        center: { type: "Point", coordinates: [76.50, 26.02] }, baselineForestCoverHectares: 139200, sensitivityWeight: 2.0 },
  { name: "Sariska Tiger Reserve",            slug: "sariska-tiger-reserve",            center: { type: "Point", coordinates: [76.37, 27.35] }, baselineForestCoverHectares: 127200, sensitivityWeight: 1.8 },
  { name: "Mudumalai Tiger Reserve",          slug: "mudumalai-tiger-reserve",          center: { type: "Point", coordinates: [76.52, 11.57] }, baselineForestCoverHectares: 68850,  sensitivityWeight: 2.0 },
  { name: "Anamalai Tiger Reserve",           slug: "anamalai-tiger-reserve",           center: { type: "Point", coordinates: [77.05, 10.38] }, baselineForestCoverHectares: 145800, sensitivityWeight: 2.0 },
  { name: "Kalakkad Mundanthurai Tiger Reserve", slug: "kalakkad-mundanthurai-tr",      center: { type: "Point", coordinates: [77.30, 8.62]  }, baselineForestCoverHectares: 89500,  sensitivityWeight: 2.0 },
  { name: "Periyar Tiger Reserve",            slug: "periyar-tiger-reserve",            center: { type: "Point", coordinates: [77.17, 9.47]  }, baselineForestCoverHectares: 92500,  sensitivityWeight: 2.0 },
  { name: "Nagarhole Tiger Reserve",          slug: "nagarhole-tiger-reserve",          center: { type: "Point", coordinates: [76.13, 11.97] }, baselineForestCoverHectares: 101673, sensitivityWeight: 2.0 },
  { name: "Bandipur Tiger Reserve",           slug: "bandipur-tiger-reserve",           center: { type: "Point", coordinates: [76.65, 11.67] }, baselineForestCoverHectares: 112000, sensitivityWeight: 2.0 },
  { name: "Bhadra Tiger Reserve",             slug: "bhadra-tiger-reserve",             center: { type: "Point", coordinates: [75.65, 13.55] }, baselineForestCoverHectares: 107200, sensitivityWeight: 1.8 },
  { name: "Srivilliputhur Tiger Reserve",     slug: "srivilliputhur-tiger-reserve",     center: { type: "Point", coordinates: [77.60, 9.60]  }, baselineForestCoverHectares: 80561,  sensitivityWeight: 1.8 },
  { name: "Valmiki Tiger Reserve",            slug: "valmiki-tiger-reserve",            center: { type: "Point", coordinates: [84.03, 27.42] }, baselineForestCoverHectares: 899380, sensitivityWeight: 1.8 },
  { name: "Pilibhit Tiger Reserve",           slug: "pilibhit-tiger-reserve",           center: { type: "Point", coordinates: [80.25, 28.63] }, baselineForestCoverHectares: 73016,  sensitivityWeight: 1.8 },
  { name: "Dudhwa Tiger Reserve",             slug: "dudhwa-tiger-reserve",             center: { type: "Point", coordinates: [80.53, 28.63] }, baselineForestCoverHectares: 181200, sensitivityWeight: 1.8 },
  { name: "Sathyamangalam Tiger Reserve",     slug: "sathyamangalam-tiger-reserve",     center: { type: "Point", coordinates: [77.15, 11.55] }, baselineForestCoverHectares: 108400, sensitivityWeight: 1.8 },
  { name: "Pakke Tiger Reserve",              slug: "pakke-tiger-reserve",              center: { type: "Point", coordinates: [92.90, 27.00] }, baselineForestCoverHectares: 86200,  sensitivityWeight: 1.8 },
  { name: "Nameri Tiger Reserve",             slug: "nameri-tiger-reserve",             center: { type: "Point", coordinates: [92.80, 26.95] }, baselineForestCoverHectares: 34400,  sensitivityWeight: 1.5 },
  { name: "Manas Tiger Reserve",              slug: "manas-tiger-reserve",              center: { type: "Point", coordinates: [91.00, 26.70] }, baselineForestCoverHectares: 283700, sensitivityWeight: 2.0 },
  { name: "Buxa Tiger Reserve",               slug: "buxa-tiger-reserve",               center: { type: "Point", coordinates: [89.55, 26.75] }, baselineForestCoverHectares: 75800,  sensitivityWeight: 1.5 },
  { name: "Dampa Tiger Reserve",              slug: "dampa-tiger-reserve",              center: { type: "Point", coordinates: [92.50, 23.45] }, baselineForestCoverHectares: 98400,  sensitivityWeight: 1.8 },
  { name: "Indravati Tiger Reserve",          slug: "indravati-tiger-reserve",          center: { type: "Point", coordinates: [80.65, 18.95] }, baselineForestCoverHectares: 279802, sensitivityWeight: 1.8 },
  { name: "Nagarjunasagar Tiger Reserve",     slug: "nagarjunasagar-tiger-reserve",     center: { type: "Point", coordinates: [79.33, 16.50] }, baselineForestCoverHectares: 357105, sensitivityWeight: 1.5 },
  { name: "Kawal Tiger Reserve",              slug: "kawal-tiger-reserve",              center: { type: "Point", coordinates: [79.43, 19.22] }, baselineForestCoverHectares: 112800, sensitivityWeight: 1.5 },
  { name: "Amrabad Tiger Reserve",            slug: "amrabad-tiger-reserve",            center: { type: "Point", coordinates: [78.82, 16.00] }, baselineForestCoverHectares: 256457, sensitivityWeight: 1.5 },

  // ── NATIONAL PARKS ───────────────────────────────────────────────────────

  { name: "Gir National Park",                slug: "gir-national-park",                center: { type: "Point", coordinates: [70.80, 21.12] }, baselineForestCoverHectares: 141300, sensitivityWeight: 2.0 },
  { name: "Keoladeo Ghana National Park",     slug: "keoladeo-ghana-national-park",     center: { type: "Point", coordinates: [77.52, 27.17] }, baselineForestCoverHectares: 2873,   sensitivityWeight: 1.8 },
  { name: "Valley of Flowers National Park",  slug: "valley-of-flowers-national-park",  center: { type: "Point", coordinates: [79.60, 30.72] }, baselineForestCoverHectares: 8750,   sensitivityWeight: 2.0 },
  { name: "Hemis National Park",              slug: "hemis-national-park",              center: { type: "Point", coordinates: [77.70, 33.75] }, baselineForestCoverHectares: 410000, sensitivityWeight: 1.8 },
  { name: "Pin Valley National Park",         slug: "pin-valley-national-park",         center: { type: "Point", coordinates: [77.87, 31.97] }, baselineForestCoverHectares: 67500,  sensitivityWeight: 1.5 },
  { name: "Silent Valley National Park",      slug: "silent-valley-national-park",      center: { type: "Point", coordinates: [76.45, 11.08] }, baselineForestCoverHectares: 23670,  sensitivityWeight: 2.0 },
  { name: "Eravikulam National Park",         slug: "eravikulam-national-park",         center: { type: "Point", coordinates: [77.07, 10.18] }, baselineForestCoverHectares: 9700,   sensitivityWeight: 2.0 },
  { name: "Mathikettan Shola National Park",  slug: "mathikettan-shola-national-park",  center: { type: "Point", coordinates: [77.28, 10.02] }, baselineForestCoverHectares: 1253,   sensitivityWeight: 2.0 },
  { name: "Rajaji National Park",             slug: "rajaji-national-park",             center: { type: "Point", coordinates: [78.17, 29.95] }, baselineForestCoverHectares: 82000,  sensitivityWeight: 1.8 },
  { name: "Panna National Park",              slug: "panna-national-park",              center: { type: "Point", coordinates: [80.00, 24.72] }, baselineForestCoverHectares: 54300,  sensitivityWeight: 1.8 },
  { name: "Satpura National Park",            slug: "satpura-national-park",            center: { type: "Point", coordinates: [78.27, 22.50] }, baselineForestCoverHectares: 52434,  sensitivityWeight: 1.5 },
  { name: "Sanjay National Park",             slug: "sanjay-national-park",             center: { type: "Point", coordinates: [82.00, 23.83] }, baselineForestCoverHectares: 44600,  sensitivityWeight: 1.5 },
  { name: "Nokrek National Park",             slug: "nokrek-national-park",             center: { type: "Point", coordinates: [90.42, 25.48] }, baselineForestCoverHectares: 4747,   sensitivityWeight: 2.0 },
  { name: "Keibul Lamjao National Park",      slug: "keibul-lamjao-national-park",      center: { type: "Point", coordinates: [93.87, 24.52] }, baselineForestCoverHectares: 4000,   sensitivityWeight: 2.0 },
  { name: "Mollem National Park",             slug: "mollem-national-park",             center: { type: "Point", coordinates: [74.33, 15.38] }, baselineForestCoverHectares: 10700,  sensitivityWeight: 1.8 },
  { name: "Papikondalu National Park",        slug: "papikondalu-national-park",        center: { type: "Point", coordinates: [81.80, 17.30] }, baselineForestCoverHectares: 105700, sensitivityWeight: 1.5 },
  { name: "Namdapha National Park",           slug: "namdapha-national-park",           center: { type: "Point", coordinates: [96.55, 27.47] }, baselineForestCoverHectares: 198500, sensitivityWeight: 2.0 },
  { name: "Mouling National Park",            slug: "mouling-national-park",            center: { type: "Point", coordinates: [95.03, 28.67] }, baselineForestCoverHectares: 48300,  sensitivityWeight: 2.0 },
  { name: "Murlen National Park",             slug: "murlen-national-park",             center: { type: "Point", coordinates: [93.37, 23.15] }, baselineForestCoverHectares: 10000,  sensitivityWeight: 1.8 },
  { name: "Phawngpui National Park",          slug: "phawngpui-national-park",          center: { type: "Point", coordinates: [93.00, 22.50] }, baselineForestCoverHectares: 5000,   sensitivityWeight: 1.8 },

  // ── WILDLIFE SANCTUARIES (major ones) ────────────────────────────────────

  { name: "Chinnar Wildlife Sanctuary",       slug: "chinnar-wildlife-sanctuary",       center: { type: "Point", coordinates: [77.12, 10.37] }, baselineForestCoverHectares: 9044,   sensitivityWeight: 1.8 },
  { name: "Wayanad Wildlife Sanctuary",       slug: "wayanad-wildlife-sanctuary",       center: { type: "Point", coordinates: [76.07, 11.62] }, baselineForestCoverHectares: 34400,  sensitivityWeight: 1.8 },
  { name: "Parambikulam Wildlife Sanctuary",  slug: "parambikulam-wildlife-sanctuary",  center: { type: "Point", coordinates: [76.73, 10.37] }, baselineForestCoverHectares: 28500,  sensitivityWeight: 1.8 },
  { name: "Attappady Wildlife Sanctuary",     slug: "attappady-wildlife-sanctuary",     center: { type: "Point", coordinates: [76.55, 10.87] }, baselineForestCoverHectares: 22300,  sensitivityWeight: 1.5 },
  { name: "Bhimashankar Wildlife Sanctuary",  slug: "bhimashankar-wildlife-sanctuary",  center: { type: "Point", coordinates: [73.75, 19.08] }, baselineForestCoverHectares: 13000,  sensitivityWeight: 1.8 },
  { name: "Koyna Wildlife Sanctuary",         slug: "koyna-wildlife-sanctuary",         center: { type: "Point", coordinates: [73.75, 17.40] }, baselineForestCoverHectares: 42300,  sensitivityWeight: 1.5 },
  { name: "Radhanagari Wildlife Sanctuary",   slug: "radhanagari-wildlife-sanctuary",   center: { type: "Point", coordinates: [74.08, 16.45] }, baselineForestCoverHectares: 35100,  sensitivityWeight: 1.5 },
  { name: "Dandeli Wildlife Sanctuary",       slug: "dandeli-wildlife-sanctuary",       center: { type: "Point", coordinates: [74.62, 15.25] }, baselineForestCoverHectares: 82000,  sensitivityWeight: 1.5 },
  { name: "Kudremukh Wildlife Sanctuary",     slug: "kudremukh-wildlife-sanctuary",     center: { type: "Point", coordinates: [75.20, 13.18] }, baselineForestCoverHectares: 60032,  sensitivityWeight: 2.0 },
  { name: "Biligiri Rangaswamy Sanctuary",    slug: "biligiri-rangaswamy-sanctuary",    center: { type: "Point", coordinates: [77.17, 11.98] }, baselineForestCoverHectares: 54000,  sensitivityWeight: 1.8 },
  { name: "Cauvery Wildlife Sanctuary",       slug: "cauvery-wildlife-sanctuary",       center: { type: "Point", coordinates: [77.07, 12.25] }, baselineForestCoverHectares: 104800, sensitivityWeight: 1.5 },
  { name: "Bhadra Wildlife Sanctuary",        slug: "bhadra-wildlife-sanctuary",        center: { type: "Point", coordinates: [75.65, 13.55] }, baselineForestCoverHectares: 49200,  sensitivityWeight: 1.5 },
  { name: "Papikondalu Wildlife Sanctuary",   slug: "papikondalu-wildlife-sanctuary",   center: { type: "Point", coordinates: [81.70, 17.30] }, baselineForestCoverHectares: 107300, sensitivityWeight: 1.5 },
  { name: "Kinnerasani Wildlife Sanctuary",   slug: "kinnerasani-wildlife-sanctuary",   center: { type: "Point", coordinates: [80.37, 17.65] }, baselineForestCoverHectares: 63500,  sensitivityWeight: 1.5 },
  { name: "Eturnagaram Wildlife Sanctuary",   slug: "eturnagaram-wildlife-sanctuary",   center: { type: "Point", coordinates: [80.00, 18.40] }, baselineForestCoverHectares: 80600,  sensitivityWeight: 1.5 },
  { name: "Pakhal Wildlife Sanctuary",        slug: "pakhal-wildlife-sanctuary",        center: { type: "Point", coordinates: [79.80, 17.98] }, baselineForestCoverHectares: 86000,  sensitivityWeight: 1.5 },
  { name: "Manjeera Wildlife Sanctuary",      slug: "manjeera-wildlife-sanctuary",      center: { type: "Point", coordinates: [77.93, 17.82] }, baselineForestCoverHectares: 2000,   sensitivityWeight: 1.0 },
  { name: "Pobitora Wildlife Sanctuary",      slug: "pobitora-wildlife-sanctuary",      center: { type: "Point", coordinates: [91.97, 26.22] }, baselineForestCoverHectares: 3876,   sensitivityWeight: 1.8 },
  { name: "Orang Wildlife Sanctuary",         slug: "orang-wildlife-sanctuary",         center: { type: "Point", coordinates: [92.28, 26.55] }, baselineForestCoverHectares: 7900,   sensitivityWeight: 1.8 },
  { name: "Laokhowa Wildlife Sanctuary",      slug: "laokhowa-wildlife-sanctuary",      center: { type: "Point", coordinates: [92.87, 26.35] }, baselineForestCoverHectares: 7000,   sensitivityWeight: 1.5 },
  { name: "Raimona National Park Assam",      slug: "raimona-national-park-assam",      center: { type: "Point", coordinates: [89.85, 26.45] }, baselineForestCoverHectares: 42200,  sensitivityWeight: 2.0 },
  { name: "Dehing Patkai Wildlife Sanctuary", slug: "dehing-patkai-wildlife-sanctuary", center: { type: "Point", coordinates: [95.50, 27.42] }, baselineForestCoverHectares: 11106,  sensitivityWeight: 2.0 },
  { name: "Dampa Wildlife Sanctuary",         slug: "dampa-wildlife-sanctuary",         center: { type: "Point", coordinates: [92.50, 23.45] }, baselineForestCoverHectares: 50000,  sensitivityWeight: 1.8 },
  { name: "Phokai Wildlife Sanctuary",        slug: "phokai-wildlife-sanctuary",        center: { type: "Point", coordinates: [94.22, 26.22] }, baselineForestCoverHectares: 12000,  sensitivityWeight: 1.5 },
  { name: "Dzukou Valley Nagaland",           slug: "dzukou-valley-nagaland",           center: { type: "Point", coordinates: [94.00, 25.55] }, baselineForestCoverHectares: 20000,  sensitivityWeight: 2.0 },

  // ── MAJOR FOREST CORRIDORS ────────────────────────────────────────────────

  { name: "Western Ghats Corridor North",     slug: "western-ghats-corridor-north",     center: { type: "Point", coordinates: [73.50, 15.20] }, baselineForestCoverHectares: 320000, sensitivityWeight: 1.8 },
  { name: "Western Ghats Corridor Central",   slug: "western-ghats-corridor-central",   center: { type: "Point", coordinates: [76.00, 12.50] }, baselineForestCoverHectares: 280000, sensitivityWeight: 1.8 },
  { name: "Western Ghats Corridor South",     slug: "western-ghats-corridor-south",     center: { type: "Point", coordinates: [77.00, 10.00] }, baselineForestCoverHectares: 250000, sensitivityWeight: 2.0 },
  { name: "Elephant Corridor Nilgiris-Coorg", slug: "elephant-corridor-nilgiris-coorg", center: { type: "Point", coordinates: [76.80, 11.80] }, baselineForestCoverHectares: 45000,  sensitivityWeight: 2.0 },
  { name: "Terai Arc Landscape Corridor",     slug: "terai-arc-landscape-corridor",     center: { type: "Point", coordinates: [81.00, 28.80] }, baselineForestCoverHectares: 495000, sensitivityWeight: 1.8 },
  { name: "Central Indian Corridor",          slug: "central-indian-corridor",          center: { type: "Point", coordinates: [80.50, 22.00] }, baselineForestCoverHectares: 650000, sensitivityWeight: 1.8 },
  { name: "Northeast India Corridor",         slug: "northeast-india-corridor",         center: { type: "Point", coordinates: [93.00, 26.00] }, baselineForestCoverHectares: 520000, sensitivityWeight: 2.0 },
  { name: "Aravalli Green Corridor",          slug: "aravalli-green-corridor",          center: { type: "Point", coordinates: [76.80, 27.00] }, baselineForestCoverHectares: 78000,  sensitivityWeight: 1.5 },
  { name: "Brahmaputra Floodplain Corridor",  slug: "brahmaputra-floodplain-corridor",  center: { type: "Point", coordinates: [91.50, 26.30] }, baselineForestCoverHectares: 180000, sensitivityWeight: 1.8 },
  { name: "Eastern Ghats Forest Block",       slug: "eastern-ghats-forest-block",       center: { type: "Point", coordinates: [80.00, 16.00] }, baselineForestCoverHectares: 350000, sensitivityWeight: 1.5 },
  { name: "Andaman Islands Forest",           slug: "andaman-islands-forest",           center: { type: "Point", coordinates: [92.73, 11.70] }, baselineForestCoverHectares: 734700, sensitivityWeight: 2.0 },
  { name: "Nicobar Islands Forest",           slug: "nicobar-islands-forest",           center: { type: "Point", coordinates: [93.85, 7.80]  }, baselineForestCoverHectares: 178000, sensitivityWeight: 2.0 },
  { name: "Lakshadweep Mangroves",            slug: "lakshadweep-mangroves",            center: { type: "Point", coordinates: [72.63, 10.57] }, baselineForestCoverHectares: 3200,   sensitivityWeight: 2.0 },

  // ── MANGROVE ZONES ────────────────────────────────────────────────────────

  { name: "Bhitarkanika Mangroves",           slug: "bhitarkanika-mangroves",           center: { type: "Point", coordinates: [86.90, 20.75] }, baselineForestCoverHectares: 67200,  sensitivityWeight: 2.0 },
  { name: "Godavari-Krishna Mangroves",       slug: "godavari-krishna-mangroves",       center: { type: "Point", coordinates: [81.70, 16.35] }, baselineForestCoverHectares: 35000,  sensitivityWeight: 1.8 },
  { name: "Pichavaram Mangroves",             slug: "pichavaram-mangroves",             center: { type: "Point", coordinates: [79.78, 11.42] }, baselineForestCoverHectares: 2200,   sensitivityWeight: 1.8 },
  { name: "Muthupet Mangroves",               slug: "muthupet-mangroves",               center: { type: "Point", coordinates: [79.50, 10.40] }, baselineForestCoverHectares: 6900,   sensitivityWeight: 1.5 },
  { name: "Mahanadi Delta Mangroves",         slug: "mahanadi-delta-mangroves",         center: { type: "Point", coordinates: [86.65, 20.42] }, baselineForestCoverHectares: 22500,  sensitivityWeight: 1.5 },
  { name: "Gulf of Kutch Mangroves",          slug: "gulf-of-kutch-mangroves",          center: { type: "Point", coordinates: [70.10, 22.65] }, baselineForestCoverHectares: 36900,  sensitivityWeight: 1.5 },

];

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
(async () => {
  await connectDB();

  console.log(`\nStarting India forest regions seed...`);
  console.log(`Total regions to process: ${ALL_INDIA_FOREST_REGIONS.length}`);

  let added   = 0;
  let skipped = 0;
  let errors  = 0;

  for (const region of ALL_INDIA_FOREST_REGIONS) {
    try {
      const exists = await Region.findOne({ slug: region.slug });
      if (exists) {
        console.log(`  SKIP  — "${region.name}" already exists`);
        skipped++;
        continue;
      }

      await Region.create({
        ...region,
        isActive:               true,
        monitoringIntervalDays: 15,   // [PHASE-2] default interval
        lastAnalyzedAt:         null, // pipeline will fetch baseline on first run
      });

      console.log(`  ADD   — "${region.name}"`);
      added++;

    } catch (err) {
      console.error(`  ERROR — "${region.name}": ${err.message}`);
      errors++;
    }
  }

  console.log(`\n========================================`);
  console.log(`Seed complete:`);
  console.log(`  Added:   ${added}`);
  console.log(`  Skipped: ${skipped} (already existed)`);
  console.log(`  Errors:  ${errors}`);
  console.log(`  Total active regions in DB: ${await Region.countDocuments({ isActive: true })}`);
  console.log(`========================================\n`);

  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});