/**
 * TasteMe — Bombay Pune Chowpatty Cuisine (tasteme.in)
 * Centralized Data: Brand Story, 1992 Heritage, 69 Menu Items (3 Menus),
 * Cream Bowls, Fresh Juices, Milkshakes, Offers, Mood Cards & Outlet Info.
 */
window.TASTEME_DATA = {
  brand: {
    name: "TasteMe",
    slogan: "Good Food · Good Mood",
    tagline: "BOMBAY PUNE CHOWPATTY CUISINE",
    since: "Since 1992",
    currency: "₹",
    logo: "assets/tasteme/tasteme-logo.png",
    phone: "+91 9096742786 / 9096743786",
    email: "hello@tasteme.in",
    website: "tasteme.in",
    outlet: "NIBM Road, Pune · Opening First (then GCC)",
    wifiSsid: "TasteMe_NIBM_Guest",
    wifiPass: "Chowpatty1992",
    tickerItems: [
      "PURE VEGETARIAN SINCE 1992",
      "GOOD FOOD · GOOD MOOD",
      "69 ITEMS ACROSS THREE MENUS",
      "OPENING FIRST ON NIBM ROAD, PUNE · THEN GCC",
      "FRESHLY PREPARED TO ORDER ON THE TAWA",
      "CHOWPATTY CUISINE · CREAM BOWL · JUICE & SHAKES"
    ]
  },

  stats: [
    { num: "1992", label: "First street cart in Pune" },
    { num: "35+", label: "Years at the tawa" },
    { num: "69", label: "Items across three menus" },
    { num: "100%", label: "Pure vegetarian" }
  ],

  pillars: [
    { icon: "🕒", title: "Heritage since 1992", desc: "Recipes from a Pune street cart that grew by word of mouth." },
    { icon: "🌿", title: "100% pure vegetarian", desc: "Every dish and drink on all three menus is 100% pure vegetarian." },
    { icon: "⭐", title: "Street-food soul", desc: "Bombay and Pune chowpatty favourites: pav bhaji, chaat, parathas and vada pav." },
    { icon: "📖", title: "Three menus, one brand", desc: "Chowpatty Cuisine, Cream Bowl and Juice & Shakes under the TasteMe name." }
  ],

  journey: [
    { year: "1992", text: "Street cart launch near University Circle, Pashan Road, Pune", active: false },
    { year: "2001", text: "First restaurant opened on Senapati Bapat Road, Pune", active: false },
    { year: "2018", text: "Operations paused", active: false },
    { year: "2025", text: "Reborn: launching first on NIBM Road, Pune, then the GCC", active: true }
  ],

  founder: {
    role: "FOUNDER AND MANAGING DIRECTOR",
    name: "Tajuddin Husen Shaikh",
    exp: "35+ years of experience in the street food industry.",
    bio: "Mr. Tajuddin started TasteMe with his three brothers on a wheel cart in Pune. Their passion for authentic Bombay-style street food made it a local favourite, and the brand grew purely by word of mouth and taste.",
    image: "assets/tasteme/arch_founder.webp"
  },

  // Hero Rotating Table: 8 iconic TasteMe dishes
  signatureDishes: [
    {
      id: "classic-pav-bhaji",
      index: "01",
      category: "CHOWPATTY SIGNATURE",
      nameTop: "CLASSIC MUMBAI",
      nameBottom: "PAV BHAJI",
      description: "Traditional spicy mashed vegetable curry slow-cooked on the open tawa with butter-toasted pav. Our 1992 legend.",
      price: 150,
      jain: false,
      image: "assets/tasteme/pavbhaji.webp",
      props: ["🧈", "🌶️", "🍋", "🌿"]
    },
    {
      id: "dahi-puri",
      index: "02",
      category: "CHAATS & SPECIALS",
      nameTop: "BOMBAY",
      nameBottom: "CHAAT PLATTER",
      description: "Crisp puris filled with spiced potatoes, chilled sweet curd, mint-tamarind chutneys and fine crunchy sev.",
      price: 60,
      jain: true,
      image: "assets/tasteme/chaat.webp",
      props: ["🌿", "🌶️", "🍋", "✨"]
    },
    {
      id: "aloo-paratha",
      index: "03",
      category: "HAND-ROLLED PARATHA",
      nameTop: "TAWA BUTTER",
      nameBottom: "ALOO PARATHA",
      description: "Stuffed with spiced mashed potatoes, hand-rolled to order on our cast-iron tawa and finished with melting butter.",
      price: 220,
      jain: false,
      image: "assets/tasteme/paratha.webp",
      props: ["🧈", "🧄", "🌿", "🌶️"]
    },
    {
      id: "tawa-pulav",
      index: "04",
      category: "CLASSIC PULAV",
      nameTop: "MUMBAI STYLE",
      nameBottom: "TAWA PULAV",
      description: "Fragrant basmati rice tossed on the sizzling tawa with pav bhaji masala, capsicum, green peas and fresh coriander.",
      price: 170,
      jain: false,
      image: "assets/tasteme/pulav.webp",
      props: ["🌶️", "🍋", "🌿", "🧈"]
    },
    {
      id: "hakka-noodles",
      index: "05",
      category: "INDO-CHINESE",
      nameTop: "STREET STYLE",
      nameBottom: "HAKKA NOODLES",
      description: "Wok-tossed noodles with crunchy julienned veggies, spring onions and bold Bombay chowpatty seasoning.",
      price: 170,
      jain: false,
      image: "assets/tasteme/hakka.webp",
      props: ["🥢", "🌶️", "🥬", "🧄"]
    },
    {
      id: "strawberry-cream-bowl",
      index: "06",
      category: "NEW · CREAM BOWL",
      nameTop: "BERRY BLISS",
      nameBottom: "CREAM BOWL",
      description: "Thick chilled strawberry fruit cream layered with toasted granola crunch, fresh berries and garden mint.",
      price: 180,
      jain: true,
      image: "assets/tasteme/art/cb-0.svg",
      props: ["🍓", "🥣", "🌿", "✨"]
    },
    {
      id: "pani-puri",
      index: "07",
      category: "CHAAT SIGNATURE",
      nameTop: "CRISPY",
      nameBottom: "PANI PURI",
      description: "Hollow golden puris served with ragda, boondi and icy mint-coriander & sweet tamarind water.",
      price: 30,
      jain: true,
      image: "assets/tasteme/panipuri.webp",
      props: ["🍋", "🌿", "🌶️", "💧"]
    },
    {
      id: "vada-pav",
      index: "08",
      category: "CHOWPATTY ADD-ON",
      nameTop: "MUMBAI",
      nameBottom: "VADA PAV",
      description: "Mumbai's iconic spiced potato fritter tucked inside soft ladi pav with dry garlic & green chilli chutneys.",
      price: 30,
      jain: false,
      image: "assets/tasteme/vadapav.webp",
      props: ["🌶️", "🧄", "🌿", "🧈"]
    }
  ],

  // 1990s Pune Family Album + Kitchen Expanding Strips
  heritageStrips: [
    { id: "sign", label: "1990s STALL SIGN", title: "Try Our Parathas", sub: "ORIGINAL STALL SIGN · PUNE", image: "assets/tasteme/arch_sign.webp", tone: "#18380b" },
    { id: "founder", label: "TAJUDDIN SHAIKH", title: "Where It Began", sub: "FOUNDER AT THE TAWA · 1992", image: "assets/tasteme/arch_founder.webp", tone: "#254d12" },
    { id: "juice", label: "JUICE COUNTER", title: "Fresh Juice Bar", sub: "PASHAN ROAD CART", image: "assets/tasteme/arch_juice.webp", tone: "#1a3c12" },
    { id: "crowd", label: "EVENING CROWD", title: "Pune Nights", sub: "WORD OF MOUTH FAVOURITE", image: "assets/tasteme/arch_crowd.webp", tone: "#132909" },
    { id: "team", label: "THE TEAM", title: "Behind the Counter", sub: "BROTHERS & CREW", image: "assets/tasteme/arch_team.webp", tone: "#224610" },
    { id: "stall", label: "PURE VEG STALL", title: "Original Taste-Me", sub: "PURE VEG FAST FOOD", image: "assets/tasteme/arch_stall.webp", tone: "#1c3c0e" },
    { id: "newyear", label: "NEW YEAR'S EVE", title: "Street Celebrations", sub: "COMMUNITY SINCE 1992", image: "assets/tasteme/arch_newyear.webp", tone: "#2c5416" },
    { id: "pavbhaji", label: "PAV BHAJI TAWA", title: "Open Tawa Flame", sub: "MASHED & BUTTER TOASTED", image: "assets/tasteme/pavbhaji.webp", tone: "#365c14" },
    { id: "sandwich", label: "GRILLED CLUB", title: "Bombay Sandwiches", sub: "CRISPY & CHUTNEY LAYERED", image: "assets/tasteme/sandwich_photo.webp", tone: "#1f4211" }
  ],

  // Categories for Menu & Table Builder (69 total items)
  categories: [
    { id: "all", label: "All (69)", group: "all" },
    { id: "chaat", label: "Chaats & Specials (7)", group: "chowpatty" },
    { id: "pavbhaji", label: "Pav Bhaji (6)", group: "chowpatty" },
    { id: "paratha", label: "Parathas (6)", group: "chowpatty" },
    { id: "pulav", label: "Classic Pulav (6)", group: "chowpatty" },
    { id: "chinese", label: "Indo-Chinese (6)", group: "chowpatty" },
    { id: "sandwich", label: "Sandwiches (6)", group: "chowpatty" },
    { id: "addon", label: "Add-ons (3)", group: "chowpatty" },
    { id: "cream", label: "Cream Bowls (7)", group: "cream" },
    { id: "juice", label: "Fresh Juices (13)", group: "drinks" },
    { id: "shake", label: "Milkshakes (9)", group: "drinks" }
  ],

  menuItems: [
    // 1. Chaats & Specials (7)
    { id: "pani-puri", cat: "chaat", name: "Pani Puri (Golgappa)", badge: "Signature", price: 30, jain: true, desc: "Crisp hollow puris with spicy mint water, sweet tamarind chutney and ragda.", img: "assets/tasteme/panipuri.webp" },
    { id: "sev-puri", cat: "chaat", name: "Sev Puri", price: 60, jain: true, desc: "Flat crispy puris topped with diced potatoes, onions, chutneys and crunchy sev.", img: "assets/tasteme/chaat.webp" },
    { id: "bhel-puri", cat: "chaat", name: "Bhel Puri", price: 70, jain: true, desc: "Puffed rice tossed with tangy tamarind, spicy green chutney, sev and peanuts.", img: "assets/tasteme/chaat.webp" },
    { id: "dahi-puri", cat: "chaat", name: "Dahi Puri", price: 60, jain: true, desc: "Crisp puris stuffed with potatoes, chilled sweet yogurt, chutneys and sev.", img: "assets/tasteme/chaat.webp" },
    { id: "ragda-pattice", cat: "chaat", name: "Ragda Pattice", price: 100, jain: false, desc: "Golden pan-seared potato patties topped with hot spiced white pea curry and chutneys.", img: "assets/tasteme/chaat.webp" },
    { id: "aloo-chaat", cat: "chaat", name: "Aloo Chaat", price: 90, jain: false, desc: "Crisp fried potato cubes tossed in tangy chaat masala, lemon juice and fresh herbs.", img: "assets/tasteme/chaat.webp" },
    { id: "samosa-chaat", cat: "chaat", name: "Samosa Chaat", price: 100, jain: false, desc: "Crushed Punjabi samosas layered with chole, yogurt, mint and tamarind chutneys.", img: "assets/tasteme/chaat.webp" },

    // 2. Pav Bhaji Specials (6)
    { id: "classic-pav-bhaji", cat: "pavbhaji", name: "Classic Mumbai Pav Bhaji", badge: "Signature", price: 150, jain: false, desc: "Traditional spicy mashed vegetable curry slow-cooked on the open tawa with butter-toasted pav.", img: "assets/tasteme/pavbhaji.webp" },
    { id: "extra-butter-pav-bhaji", cat: "pavbhaji", name: "Extra Butter Pav Bhaji", price: 180, jain: false, desc: "Double the Amul butter, double the richness. Served hot with soft toasted pav.", img: "assets/tasteme/pavbhaji.webp" },
    { id: "cheese-pav-bhaji", cat: "pavbhaji", name: "Cheese Pav Bhaji", price: 200, jain: false, desc: "Generously topped with grated melted cheese for the ultimate comfort bite.", img: "assets/tasteme/pavbhaji.webp" },
    { id: "paneer-pav-bhaji", cat: "pavbhaji", name: "Paneer Pav Bhaji", price: 210, jain: false, desc: "Fresh crumbled paneer folded into spiced tawa bhaji with buttered pav.", img: "assets/tasteme/pavbhaji.webp" },
    { id: "special-tawa-pav-bhaji", cat: "pavbhaji", name: "Special Tawa Pav Bhaji", badge: "Signature", price: 150, jain: true, desc: "Mildly spiced signature vegetable bhaji slow-cooked on the open tawa with toasted pav.", img: "assets/tasteme/pavbhaji.webp" },
    { id: "masala-pav-bhaji", cat: "pavbhaji", name: "Masala Pav Bhaji", price: 170, jain: false, desc: "Soft pav sautéed directly on the tawa in spicy bhaji masala and fresh coriander.", img: "assets/tasteme/pavbhaji.webp" },

    // 3. Parathas (6)
    { id: "aloo-paratha", cat: "paratha", name: "Aloo Paratha", badge: "Signature", price: 220, jain: false, desc: "Hand-rolled paratha stuffed with spiced mashed potatoes, served with butter & curd.", img: "assets/tasteme/paratha.webp" },
    { id: "gobi-paratha", cat: "paratha", name: "Gobi Paratha", price: 230, jain: true, desc: "Stuffed with seasoned grated cauliflower, ginger and toasted cumin.", img: "assets/tasteme/paratha.webp" },
    { id: "paneer-paratha", cat: "paratha", name: "Paneer Paratha", price: 250, jain: true, desc: "Soft tawa paratha filled with spiced cottage cheese, green chillies and coriander.", img: "assets/tasteme/paratha.webp" },
    { id: "methi-paratha", cat: "paratha", name: "Methi Paratha", price: 220, jain: true, desc: "Fresh fenugreek leaves kneaded into whole-wheat dough, griddled crisp with butter.", img: "assets/tasteme/paratha.webp" },
    { id: "onion-paratha", cat: "paratha", name: "Onion Paratha", price: 220, jain: false, desc: "Crisp whole-wheat paratha stuffed with spiced red onions and amchur.", img: "assets/tasteme/paratha.webp" },
    { id: "mix-veg-paratha", cat: "paratha", name: "Mix Veg Paratha", price: 240, jain: true, desc: "Medley of finely minced seasonal vegetables and aromatic tawa spices.", img: "assets/tasteme/paratha.webp" },

    // 4. Classic Pulav (6)
    { id: "veg-pulav", cat: "pulav", name: "Veg Pulav", price: 260, jain: true, desc: "Fragrant long-grain basmati rice cooked with garden vegetables and whole spices.", img: "assets/tasteme/pulav.webp" },
    { id: "peas-pulav", cat: "pulav", name: "Peas Pulav", price: 250, jain: true, desc: "Aromatic basmati rice with sweet green peas and subtle whole garam masala.", img: "assets/tasteme/pulav.webp" },
    { id: "jeera-pulav", cat: "pulav", name: "Jeera Pulav", price: 230, jain: true, desc: "Steamed basmati rice tempered with crackling cumin seeds and ghee.", img: "assets/tasteme/pulav.webp" },
    { id: "paneer-pulav", cat: "pulav", name: "Paneer Pulav", price: 290, jain: true, desc: "Basmati rice tossed with golden paneer cubes, bell peppers and spices.", img: "assets/tasteme/pulav.webp" },
    { id: "kashmiri-pulav", cat: "pulav", name: "Kashmiri Pulav", price: 200, jain: true, desc: "Mildly sweet saffron rice garnished with toasted cashews, raisins and fruit.", img: "assets/tasteme/pulav.webp" },
    { id: "tawa-pulav", cat: "pulav", name: "Tawa Pulav (Mumbai Style)", badge: "Popular", price: 170, jain: false, desc: "Spicy street-style rice tossed on the pav bhaji tawa with veggies and masala.", img: "assets/tasteme/pulav.webp" },

    // 5. Chinese Specials (6)
    { id: "veg-fried-rice", cat: "chinese", name: "Veg Fried Rice", price: 170, jain: false, desc: "Wok-tossed rice with crunchy veggies, soy sauce and white pepper.", img: "assets/tasteme/noodles.webp" },
    { id: "hakka-noodles", cat: "chinese", name: "Veg Hakka Noodles", price: 170, jain: false, desc: "Bombay street-style stir-fried noodles with cabbage, carrots and bell peppers.", img: "assets/tasteme/hakka.webp" },
    { id: "veg-manchurian", cat: "chinese", name: "Veg Manchurian (Dry / Gravy)", price: 180, jain: false, desc: "Crispy vegetable dumplings tossed in a garlicky soy-chilli sauce.", img: "assets/tasteme/noodles.webp" },
    { id: "chilli-paneer", cat: "chinese", name: "Chilli Paneer", price: 220, jain: false, desc: "Soft paneer cubes wok-tossed with onions, capsicum and spicy Indo-Chinese glaze.", img: "assets/tasteme/noodles.webp" },
    { id: "schezwan-fried-rice", cat: "chinese", name: "Schezwan Fried Rice", price: 190, jain: false, desc: "Fiery wok-tossed rice infused with house-made red chilli garlic Schezwan sauce.", img: "assets/tasteme/noodles.webp" },
    { id: "triple-schezwan", cat: "chinese", name: "Triple Schezwan Noodles", price: 240, jain: false, desc: "Noodles, fried rice and spicy Manchurian gravy combined in one legendary bowl.", img: "assets/tasteme/hakka.webp" },

    // 6. Sandwiches (6)
    { id: "veg-sandwich", cat: "sandwich", name: "Veg Sandwich", price: 80, jain: true, desc: "Crisp cucumber, tomato, potato & green chutney between buttered bread.", img: "assets/tasteme/sandwich.webp" },
    { id: "veg-grilled-sandwich", cat: "sandwich", name: "Veg Grilled Sandwich", price: 110, jain: false, desc: "Toasted crisp golden outside, stuffed with spiced veggies and mint chutney.", img: "assets/tasteme/sandwich_photo.webp" },
    { id: "cheese-veg-sandwich", cat: "sandwich", name: "Cheese Veg Sandwich", price: 120, jain: true, desc: "Melted cheddar & fresh vegetables grilled with Amul butter.", img: "assets/tasteme/sandwich.webp" },
    { id: "paneer-sandwich", cat: "sandwich", name: "Paneer Sandwich", price: 140, jain: false, desc: "Spiced cottage cheese filling with capsicum, onions and tangy chutney.", img: "assets/tasteme/sandwich_photo.webp" },
    { id: "club-sandwich", cat: "sandwich", name: "Club Sandwich", price: 170, jain: false, desc: "Triple-decker toasted sandwich stacked with veggies, cheese and creamy dressing.", img: "assets/tasteme/sandwich_photo.webp" },
    { id: "corn-cheese-sandwich", cat: "sandwich", name: "Corn & Cheese Sandwich", price: 130, jain: true, desc: "Sweet golden corn kernels folded with melted cheese and herbs.", img: "assets/tasteme/sandwich.webp" },

    // 7. Add-ons (3)
    { id: "vada-pav", cat: "addon", name: "Vada Pav", badge: "Signature", price: 30, jain: false, desc: "Mumbai's iconic hot potato fritter pav served with dry garlic & green chutneys.", img: "assets/tasteme/vadapav.webp" },
    { id: "chai", cat: "addon", name: "Cutting Chai", badge: "Signature", price: 25, jain: true, desc: "Hot spiced Indian ginger-cardamom tea to complete your chowpatty meal.", img: "assets/tasteme/chai.webp" },
    { id: "beverages", cat: "addon", name: "Cold Beverages", price: 40, jain: true, desc: "Chilled soft drinks and sodas to balance the spice.", img: "assets/tasteme/vending.webp" },

    // 8. Cream Bowls (7 flavours · ₹180 each, 300/500ml)
    { id: "strawberry-cream-bowl", cat: "cream", name: "Strawberry Berry Bliss Bowl", badge: "New", price: 180, jain: true, desc: "Thick strawberry fruit cream, toasted granola stripe, fresh sliced berries & mint.", img: "assets/tasteme/art/cb-0.svg" },
    { id: "mango-cream-bowl", cat: "cream", name: "Mango Tango Cream Bowl", badge: "New", price: 180, jain: true, desc: "Alphonso mango cream base topped with juicy mango cubes & crunchy granola.", img: "assets/tasteme/art/cb-1.svg" },
    { id: "chocolate-cream-bowl", cat: "cream", name: "Cocoa Crush Cream Bowl", badge: "New", price: 180, jain: true, desc: "Rich dark chocolate cream topped with banana slices, cocoa chunks & granola.", img: "assets/tasteme/art/cb-2.svg" },
    { id: "blueberry-cream-bowl", cat: "cream", name: "Blue Velvet Cream Bowl", badge: "New", price: 180, jain: true, desc: "Velvety blueberry fruit cream finished with plump blueberries & granola.", img: "assets/tasteme/art/cb-3.svg" },
    { id: "mulberry-cream-bowl", cat: "cream", name: "Mulberry Magic Cream Bowl", badge: "New", price: 180, jain: true, desc: "Sweet-tart mulberry cream topped with fresh mulberries & toasted granola.", img: "assets/tasteme/art/cb-4.svg" },
    { id: "sitaphal-cream-bowl", cat: "cream", name: "Sitaphal Silk Cream Bowl", badge: "Signature", price: 180, jain: true, desc: "Pune's beloved custard apple cream base with fresh sitaphal pulp & granola.", img: "assets/tasteme/art/cb-5.svg" },
    { id: "apricot-cream-bowl", cat: "cream", name: "Apricot Glow Cream Bowl", badge: "New", price: 180, jain: true, desc: "Silky apricot fruit cream layered with sweet apricots, nuts & granola.", img: "assets/tasteme/art/cb-6.svg" },

    // 9. Fresh Juices (13 flavours · ₹90 for 350ml / ₹120 for 500ml)
    { id: "juice-orange", cat: "juice", name: "Orange Fresh Juice (350ml)", price: 90, jain: true, desc: "Freshly pressed bright Valencia oranges, served chilled (500ml ₹120).", img: "assets/tasteme/art/dk-0.svg" },
    { id: "juice-watermelon", cat: "juice", name: "Watermelon Fresh Juice (350ml)", price: 90, jain: true, desc: "Cool, sweet freshly pressed watermelon juice.", img: "assets/tasteme/art/dk-1.svg" },
    { id: "juice-mango", cat: "juice", name: "Mango Fresh Juice (350ml)", price: 90, jain: true, desc: "Thick, ripe Alphonso mango nectar in a cup.", img: "assets/tasteme/art/dk-2.svg" },
    { id: "juice-pineapple", cat: "juice", name: "Pineapple Fresh Juice (350ml)", price: 90, jain: true, desc: "Sweet and tangy freshly pressed golden pineapple.", img: "assets/tasteme/art/dk-3.svg" },
    { id: "juice-pomegranate", cat: "juice", name: "Pomegranate Fresh Juice (350ml)", price: 90, jain: true, desc: "Ruby-red pressed anar juice, sweet with a gentle tang.", img: "assets/tasteme/art/dk-4.svg" },
    { id: "juice-apple", cat: "juice", name: "Apple Fresh Juice (350ml)", price: 90, jain: true, desc: "Crisp red apples cold-pressed to order.", img: "assets/tasteme/art/dk-5.svg" },
    { id: "juice-mosambi", cat: "juice", name: "Sweet Lime / Mosambi (350ml)", price: 90, jain: true, desc: "Classic Bombay street-cart mosambi juice, gently sweet.", img: "assets/tasteme/art/dk-6.svg" },
    { id: "juice-lemon-mint", cat: "juice", name: "Lemon Mint Cooler (350ml)", price: 90, jain: true, desc: "Zesty fresh lemon crushed with cooling garden mint.", img: "assets/tasteme/art/dk-7.svg" },
    { id: "juice-carrot", cat: "juice", name: "Carrot Fresh Juice (350ml)", price: 90, jain: true, desc: "Sweet earthy pressed red carrots.", img: "assets/tasteme/art/dk-8.svg" },
    { id: "juice-beetroot", cat: "juice", name: "Beetroot Fresh Juice (350ml)", price: 90, jain: true, desc: "Deep ruby beetroot juice with a hint of ginger & lime.", img: "assets/tasteme/art/dk-9.svg" },
    { id: "juice-grape", cat: "juice", name: "Black Grape Juice (350ml)", price: 90, jain: true, desc: "Rich purple pressed black grapes, chilled.", img: "assets/tasteme/art/dk-10.svg" },
    { id: "juice-kiwi", cat: "juice", name: "Kiwi Fresh Juice (350ml)", price: 90, jain: true, desc: "Vibrant tangy green kiwi blended fresh.", img: "assets/tasteme/art/dk-11.svg" },
    { id: "juice-strawberry", cat: "juice", name: "Strawberry Fresh Juice (350ml)", price: 90, jain: true, desc: "Mahabaleshwar-style sweet crushed strawberry juice.", img: "assets/tasteme/art/dk-12.svg" },

    // 10. Milkshakes (9 flavours · ₹130 for 350ml / ₹170 for 500ml)
    { id: "shake-strawberry", cat: "shake", name: "Strawberry Thick Shake (350ml)", price: 130, jain: true, desc: "Blended with real fruit and topped with whipped cream (500ml ₹170).", img: "assets/tasteme/art/dk-13.svg" },
    { id: "shake-chocolate", cat: "shake", name: "Chocolate Thick Shake (350ml)", price: 130, jain: true, desc: "Rich Belgian cocoa shake finished with cream & chocolate drizzle.", img: "assets/tasteme/art/dk-14.svg" },
    { id: "shake-blueberry", cat: "shake", name: "Blueberry Thick Shake (350ml)", price: 130, jain: true, desc: "Creamy berry milkshake with whipped cream crown.", img: "assets/tasteme/art/dk-15.svg" },
    { id: "shake-sitaphal", cat: "shake", name: "Sitaphal Thick Shake (350ml)", badge: "Popular", price: 130, jain: true, desc: "Signature custard apple milkshake, rich and velvety.", img: "assets/tasteme/art/dk-16.svg" },
    { id: "shake-apricot", cat: "shake", name: "Apricot Thick Shake (350ml)", price: 130, jain: true, desc: "Golden apricot cream milkshake topped with whipped cream.", img: "assets/tasteme/art/dk-17.svg" },
    { id: "shake-mango", cat: "shake", name: "Mango Thick Shake (350ml)", price: 130, jain: true, desc: "Ripe Alphonso mango blended thick with chilled milk & cream.", img: "assets/tasteme/art/dk-18.svg" },
    { id: "shake-vanilla", cat: "shake", name: "Classic Vanilla Shake (350ml)", price: 130, jain: true, desc: "Timeless creamy Madagascar vanilla bean milkshake.", img: "assets/tasteme/art/dk-19.svg" },
    { id: "shake-avocado", cat: "shake", name: "Avocado Cream Shake (350ml)", price: 130, jain: true, desc: "Silky ripe avocado blended with honey & chilled cream.", img: "assets/tasteme/art/dk-20.svg" },
    { id: "shake-mulberry", cat: "shake", name: "Mulberry Thick Shake (350ml)", price: 130, jain: true, desc: "Lush mulberry milkshake topped with whipped cream.", img: "assets/tasteme/art/dk-21.svg" }
  ],

  // Reel Cards (Real food photos of TasteMe Cream Bowls & Drinks)
  reelCards: [
    { num: "01", name: "BERRY BLISS BOWL", notes: "Thick strawberry cream · granola · ₹180", color: "#8c1632", image: "assets/tasteme/food-01-berry.jpg" },
    { num: "02", name: "MANGO TANGO BOWL", notes: "Alphonso mango cream · mint · ₹180", color: "#b36200", image: "assets/tasteme/food-02-mango.jpg" },
    { num: "03", name: "COCOA CRUSH BOWL", notes: "Dark chocolate cream · banana · ₹180", color: "#3d2214", image: "assets/tasteme/food-03-cocoa.jpg" },
    { num: "04", name: "SITAPHAL SILK BOWL", notes: "Custard apple cream · crunch · ₹180", color: "#2f5416", image: "assets/tasteme/food-04-sitaphal.jpg" },
    { num: "05", name: "ORANGE PRESSED", notes: "100% fresh squeezed · 350ml · ₹90", color: "#b84f09", image: "assets/tasteme/food-05-orange.jpg" },
    { num: "06", name: "CHOCOLATE SHAKE", notes: "Whipped cream crown · 350ml · ₹130", color: "#2e1a12", image: "assets/tasteme/food-06-chocshake.jpg" },
    { num: "07", name: "BLUE VELVET BOWL", notes: "Plump blueberries · granola · ₹180", color: "#35286e", image: "assets/tasteme/food-07-blueberry.jpg" },
    { num: "08", name: "MULBERRY MAGIC", notes: "Fresh mulberries · cream · ₹180", color: "#681947", image: "assets/tasteme/food-08-mulberry.jpg" }
  ],

  // Offers Slider
  offers: [
    {
      kicker: "Since 1992 · Pure Veg",
      title: "PAV BHAJI",
      subtitle: "& CHAI COMBO",
      when: "Daily · NIBM Road, Pune",
      saveBadge: "SAVE\n20%\nTODAY",
      cta: "SCAN & ORDER",
      note: "Classic Pav Bhaji + Vada Pav + Cutting Chai",
      image: "assets/tasteme/pavbhaji.webp",
      bg: "linear-gradient(135deg, #1b4d0b 0%, #2f7414 55%, #123306 100%)"
    },
    {
      kicker: "New Line · 7 Flavours",
      title: "CREAM BOWL",
      subtitle: "BERRY & MANGO",
      when: "300ml & 500ml · ₹180",
      saveBadge: "FRESH\nFRUIT\nCRUNCH",
      cta: "OPEN MENU",
      note: "Thick fruit cream + toasted granola + nuts",
      image: "assets/tasteme/art/cb-0.svg",
      bg: "linear-gradient(135deg, #275e10 0%, #52a326 55%, #1a400a 100%)"
    },
    {
      kicker: "13 Juices · 9 Shakes",
      title: "FRESH JUICE",
      subtitle: "& THICK SHAKES",
      when: "Pressed to Order · From ₹90",
      saveBadge: "100%\nPURE\nFRUIT",
      cta: "EXPLORE DRINKS",
      note: "Zero artificial syrups · 350ml or 500ml",
      image: "assets/tasteme/art/dk-0.svg",
      bg: "linear-gradient(135deg, #0f2e07 0%, #2f7414 55%, #0b1f05 100%)"
    }
  ],

  // 3D Menu Book Spreads
  menuBook: [
    { id: "cover", chip: "COVER", isCover: true },
    {
      id: "chaat-pavbhaji",
      chip: "CHAAT & PAV BHAJI",
      left: {
        type: "intro",
        image: "assets/tasteme/pavbhaji.webp",
        tag: "SINCE 1992",
        heading: "WELCOME TO TASTEME",
        body: "Born on a wheel cart near University Circle, Pashan Road, Pune in 1992. Three menus, 69 dishes & drinks, 100% pure vegetarian.",
        toc: [
          { ch: "01", name: "Chaats & Pav Bhaji", page: "03" },
          { ch: "02", name: "Parathas & Pulav", page: "05" },
          { ch: "03", name: "Indo-Chinese & Grill", page: "07" },
          { ch: "04", name: "Cream Bowls (7)", page: "09" },
          { ch: "05", name: "Juices & Shakes (22)", page: "11" }
        ],
        pageNum: "02"
      },
      right: {
        tag: "MENU 01",
        chapter: "CHAPTER I",
        title: "CHAATS & PAV BHAJI",
        stamp: "纯素",
        subtitle: "Slow-cooked on the open tawa, 100% pure vegetarian",
        items: [
          { name: "Classic Mumbai Pav Bhaji", desc: "Tawa vegetable mash, butter-toasted pav", price: "₹150", jain: false },
          { name: "Cheese / Paneer Pav Bhaji", desc: "Loaded with melted cheddar or paneer", price: "₹200", jain: false },
          { name: "Special Tawa Pav Bhaji", desc: "Signature tawa-mashed bhaji & buttered pav", price: "₹150", jain: true },
          { name: "Pani Puri (Golgappa)", desc: "Crisp puris, ragda, chilled mint water", price: "₹30", jain: true },
          { name: "Dahi Puri / Sev Puri", desc: "Chilled sweet curd, chutneys & sev", price: "₹60", jain: true }
        ],
        pageNum: "03"
      }
    },
    {
      id: "parathas-pulav",
      chip: "PARATHAS & PULAV",
      left: { type: "photo", image: "assets/tasteme/paratha.webp", tag: "1990s SPECIALITY", caption: "STUFFED HAND-ROLLED", pageNum: "04" },
      right: {
        tag: "TAWA",
        chapter: "CHAPTER II",
        title: "PARATHAS & PULAV",
        stamp: "饼",
        subtitle: "Our original 1990s stall speciality, still rolled by hand",
        items: [
          { name: "Aloo Paratha (Signature)", desc: "Spiced mashed potato, butter & curd", price: "₹220", jain: false },
          { name: "Paneer Paratha", desc: "Grated cottage cheese, herbs & butter", price: "₹250", jain: true },
          { name: "Gobi / Methi Paratha", desc: "Seasoned cauliflower or fresh fenugreek", price: "₹230", jain: true },
          { name: "Tawa Pulav (Mumbai Style)", desc: "Spicy basmati rice tossed on bhaji tawa", price: "₹170", jain: false },
          { name: "Paneer / Kashmiri Pulav", desc: "Fragrant basmati, paneer or saffron nuts", price: "₹290", jain: true }
        ],
        pageNum: "05"
      }
    },
    {
      id: "chinese-sandwiches",
      chip: "CHINESE & GRILL",
      left: { type: "photo", image: "assets/tasteme/hakka.webp", tag: "WOK & GRILL", caption: "BOMBAY STREET STYLE", pageNum: "06" },
      right: {
        tag: "WOK",
        chapter: "CHAPTER III",
        title: "CHINESE & SANDWICHES",
        stamp: "面",
        subtitle: "Sizzling wok noodles, triple Schezwan & Bombay club grills",
        items: [
          { name: "Veg Hakka Noodles / Fried Rice", desc: "Crunchy veggies, street-style wok toss", price: "₹170", jain: false },
          { name: "Triple Schezwan Noodles", desc: "Noodles, rice & Manchurian gravy", price: "₹240", jain: false },
          { name: "Chilli Paneer / Manchurian", desc: "Wok-tossed in spicy soy-garlic glaze", price: "₹220", jain: false },
          { name: "Bombay Club Sandwich", desc: "Triple-layered veggies, cheese & chutney", price: "₹170", jain: false },
          { name: "Vada Pav + Cutting Chai", desc: "Mumbai potato fritter & spiced chai", price: "₹55", jain: false }
        ],
        pageNum: "07"
      }
    },
    {
      id: "cream-bowls",
      chip: "CREAM BOWLS",
      left: { type: "photo", image: "assets/tasteme/art/cb-0.svg", tag: "NEW LINE", caption: "7 FRUIT CREAM BOWLS", pageNum: "08" },
      right: {
        tag: "COOL",
        chapter: "CHAPTER IV",
        title: "CREAM BOWL",
        stamp: "甜",
        subtitle: "Thick fruit cream, a stripe of toasted granola & fresh fruit (300/500ml)",
        items: [
          { name: "Strawberry Berry Bliss", desc: "Thick strawberry cream, fresh berries", price: "₹180", jain: true },
          { name: "Mango Tango", desc: "Alphonso mango cream, mango cubes & mint", price: "₹180", jain: true },
          { name: "Sitaphal Silk", desc: "Custard apple fruit cream & granola", price: "₹180", jain: true },
          { name: "Cocoa Crush", desc: "Dark chocolate cream, banana & nuts", price: "₹180", jain: true },
          { name: "Blue Velvet / Mulberry / Apricot", desc: "Seasonal fruit cream bowls", price: "₹180", jain: true }
        ],
        pageNum: "09"
      }
    },
    {
      id: "juices-shakes",
      chip: "JUICES & SHAKES",
      left: { type: "photo", image: "assets/tasteme/art/dk-0.svg", tag: "22 DRINKS", caption: "350 ML · 500 ML", pageNum: "10" },
      right: {
        tag: "FRESH",
        chapter: "CHAPTER V",
        title: "JUICE & SHAKES",
        stamp: "饮",
        subtitle: "13 cold-pressed juices & 9 thick whipped-cream milkshakes",
        items: [
          { name: "Orange / Mosambi / Watermelon", desc: "Freshly pressed seasonal fruit (350ml)", price: "₹90", jain: true },
          { name: "Pomegranate / Mango / Kiwi", desc: "Pure pressed fruit juice (500ml ₹120)", price: "₹90", jain: true },
          { name: "Lemon Mint / Carrot / Beetroot", desc: "Cooling & energizing fresh blends", price: "₹90", jain: true },
          { name: "Sitaphal / Mango / Chocolate Shake", desc: "Thick milkshake + whipped cream (350ml)", price: "₹130", jain: true },
          { name: "Avocado / Mulberry / Blueberry Shake", desc: "Signature thick shakes (500ml ₹170)", price: "₹130", jain: true }
        ],
        pageNum: "11"
      }
    }
  ],

  moodCards: [
    { day: "SINCE 1992", title: "PAV BHAJI", when: "CHOWPATTY SIGNATURE", desc: "Mashed slow on the open tawa, buttered ladi pav.", image: "assets/tasteme/pavbhaji.webp" },
    { day: "STALL SPECIAL", title: "ALOO PARATHA", when: "HAND-ROLLED DAILY", desc: "Stuffed to order with spiced potatoes, served with melting butter & curd.", image: "assets/tasteme/paratha.webp" },
    { day: "NEW LINE", title: "BERRY BLISS", when: "CREAM BOWL · ₹180", desc: "Thick strawberry fruit cream, toasted granola stripe and fresh berries.", image: "assets/tasteme/art/cb-0.svg" },
    { day: "STREET CLASSIC", title: "PANI PURI", when: "CHAAT · ₹30", desc: "Crisp golden puris with icy mint-coriander & sweet tamarind water.", image: "assets/tasteme/panipuri.webp" },
    { day: "MUMBAI ICON", title: "VADA PAV", when: "ADD-ON · ₹30", desc: "Hot spiced potato fritter tucked in soft pav with dry garlic chutney.", image: "assets/tasteme/vadapav.webp" },
    { day: "PRESSED FRESH", title: "ORANGE JUICE", when: "350 ML · ₹90", desc: "Pressed to order from fresh Valencia oranges — zero syrups.", image: "assets/tasteme/art/dk-0.svg" }
  ],

  // Quick QR tables matching Layer 1 (/r/tasteme/t05)
  tables: ["T01", "T02", "T03", "T04", "T05", "T06", "T07", "T08"],

  // Customer Reviews ("What our customers say")
  reviewFilters: ["All", "1992 Regulars", "Pav Bhaji & Chaat", "Cream Bowl"],
  reviews: [
    {
      name: "Rohan Kulkarni",
      initials: "RK",
      location: "Pashan Road, Pune",
      tag: "1992 Regulars",
      rating: 5,
      date: "2 weeks ago",
      dish: "Classic Mumbai Pav Bhaji & Aloo Paratha",
      quote: "I used to eat at Tajuddin bhai's cart near University Circle during my college days in '99. Tried the preview tasting for NIBM Road last week—exact same sizzling tawa bhaji aroma and crisp buttered pav. Pure nostalgia."
    },
    {
      name: "Sneha Patwardhan",
      initials: "SP",
      location: "NIBM Road, Pune",
      tag: "Pav Bhaji & Chaat",
      rating: 5,
      date: "1 month ago",
      dish: "Extra Butter Pav Bhaji & Dahi Puri",
      quote: "Authentic Bombay-style Pav Bhaji cooked right on the open tawa with soft toasted ladi pav and chilled Dahi Puri. It won over my whole family—even my parents asked for seconds."
    },
    {
      name: "Zoya Merchant",
      initials: "ZM",
      location: "Koregaon Park, Pune",
      tag: "Cream Bowl",
      rating: 5,
      date: "3 weeks ago",
      dish: "Sitaphal Silk & Berry Bliss Cream Bowl",
      quote: "Came for the chaat, stayed for the Cream Bowls. The Sitaphal Silk bowl isn't overly sweet—thick fresh fruit cream with that crunchy toasted granola stripe balances out the spicy Tawa Pulav perfectly."
    },
    {
      name: "Aditya Deshpande",
      initials: "AD",
      location: "SB Road, Pune",
      tag: "Pav Bhaji & Chaat",
      rating: 5,
      date: "5 days ago",
      dish: "Pani Puri, Vada Pav & Cutting Chai",
      quote: "Scanned the table QR, ordered Pani Puri and Vada Pav with zero wait, and watched it hit the kitchen tracker live. Hygienic, 100% pure veg, and the mint water actually has that sharp chowpatty punch."
    },
    {
      name: "Farhan Qureshi",
      initials: "FQ",
      location: "Karama, Dubai",
      tag: "Cream Bowl",
      rating: 5,
      date: "1 month ago",
      dish: "Mango Tango Bowl & Veg Hakka Noodles",
      quote: "Visited Pune on work and got hooked on their Veg Hakka Noodles and Mango Cream Bowl. Cannot wait for the Karama, Dubai outlet to open—Karama needs proper Bombay-Pune style vegetarian street food."
    },
    {
      name: "Meera Joshi",
      initials: "MJ",
      location: "Kondhwa, Pune",
      tag: "1992 Regulars",
      rating: 4,
      date: "2 months ago",
      dish: "Paneer Paratha & Orange Fresh Juice",
      quote: "Their hand-rolled parathas are generously stuffed and come straight off the tawa with white butter and curd. Paired with fresh pressed mosambi and orange juice—simple, honest, and super clean."
    }
  ],

  // Locations copied from tasteme.in ("Coming to cities across the GCC")
  locationFilters: ["All", "UAE", "Oman", "Bahrain", "KSA", "Qatar", "Kuwait", "India"],
  locations: [
    { country: "UAE", city: "Dubai", area: "Karama", status: "first", label: "OPENING FIRST", desc: "Our first planned GCC location.", mapQuery: "Karama, Dubai, UAE" },
    { country: "UAE", city: "Dubai", area: "Al Nahda", status: "soon", label: "COMING SOON", desc: "Planned opening. Address to be announced.", mapQuery: "Al Nahda, Dubai, UAE" },
    { country: "UAE", city: "Abu Dhabi", area: "Al Zahiyah", status: "soon", label: "COMING SOON", desc: "Planned opening. Address to be announced.", mapQuery: "Al Zahiyah, Abu Dhabi, UAE", highlightBorder: true },
    { country: "UAE", city: "Sharjah", area: "Al Majaz", status: "soon", label: "COMING SOON", desc: "Planned opening. Address to be announced.", mapQuery: "Al Majaz, Sharjah, UAE" },
    { country: "Oman", city: "Muscat", area: "Ruwi", status: "planned", label: "PLANNED", desc: "Planned location. Details to be announced.", mapQuery: "Ruwi, Muscat, Oman" },
    { country: "Bahrain", city: "Manama", area: "Gudaibiya", status: "planned", label: "PLANNED", desc: "Planned location. Details to be announced.", mapQuery: "Gudaibiya, Manama, Bahrain" },
    { country: "KSA", city: "Riyadh", area: "Al Olaya", status: "franchise", label: "FRANCHISE", desc: "Open to franchise partners in this city.", mapQuery: "Al Olaya, Riyadh, Saudi Arabia" },
    { country: "Qatar", city: "Doha", area: "Al Sadd", status: "franchise", label: "FRANCHISE", desc: "Open to franchise partners in this city.", mapQuery: "Al Sadd, Doha, Qatar" },
    { country: "Kuwait", city: "Kuwait City", area: "Salmiya", status: "franchise", label: "FRANCHISE", desc: "Open to franchise partners in this city.", mapQuery: "Salmiya, Kuwait City, Kuwait" },
    { country: "India", city: "Pune", area: "Pashan Road", status: "legacy", label: "SINCE 1992", desc: "Where it all began in 1992: a wheel cart near University Circle.", mapQuery: "University Circle, Pashan Road, Pune, India" }
  ],

  // Default Clerk, Supabase & Stripe config keys (set in Slot 5 Config or directly here)
  integrations: {
    clerkPublishableKey: "", // e.g. "pk_test_..."
    supabaseUrl: "",         // e.g. "https://xyz.supabase.co"
    supabaseAnonKey: "",     // e.g. "eyJhbG..."
    stripePublishableKey: "",// e.g. "pk_test_..."
    stripeCheckoutEndpoint: "" // e.g. "https://xyz.supabase.co/functions/v1/create-stripe-checkout" or "https://buy.stripe.com/..."
  }
};
