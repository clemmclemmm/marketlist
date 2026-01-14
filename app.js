// --- Initialisation Firebase ---
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Persistance hors ligne
db.enablePersistence()
    .catch((err) => console.log("Persistance error:", err.code));

// --- État de l'application ---
const state = {
    lang: localStorage.getItem('marketListLang') || 'fr',
    priceMemory: JSON.parse(localStorage.getItem('marketListPrices')) || {}, // { "productName": 2.50 }
    purchaseHistory: JSON.parse(localStorage.getItem('marketListHistory')) || {}, // { "productName": count }
    currentTab: 'view-list'
};

// --- Constantes & Données ---
const CATEGORIES = [
    "Fruits & Légumes", "Viandes & Poissons", "Produits Laitiers",
    "Boulangerie", "Épicerie", "Boissons", "Hygiène", "Maison", "Divers"
];

// Mapping API Categories -> App Categories
// ORDER MATTERS: More specific first
const CATEGORY_MAPPING = {
    "plant-based-foods-and-beverages": "Fruits & Légumes",
    "vegetables": "Fruits & Légumes",
    "fruits": "Fruits & Légumes",
    "meats": "Viandes & Poissons",
    "seafood": "Viandes & Poissons",
    "dairies": "Produits Laitiers",
    "cheeses": "Produits Laitiers",
    "breads": "Boulangerie",
    "beverages": "Boissons",
    "hygiene": "Hygiène"
};

// Catalogue par défaut (300+ items)
const DEFAULT_CATALOG = {
    "Fruits & Légumes": [
        { name: "Banane", price: 1.99, brand: "Bio" },
        { name: "Avocat", price: 1.50, brand: "Mûr à point" },
        { name: "Tomate Grappe", price: 2.90, brand: "Origine France" },
        { name: "Carotte", price: 1.20, brand: "Sable" },
        { name: "Pomme Golden", price: 2.50, brand: "Vrac" },
        { name: "Pomme Pink Lady", price: 3.20, brand: "Vrac" },
        { name: "Poire Conférence", price: 2.80, brand: "Vrac" },
        { name: "Citron Jaune", price: 0.60, brand: "L'unité" },
        { name: "Citron Vert", price: 0.80, brand: "L'unité" },
        { name: "Orange à Jus", price: 3.50, brand: "Filet 2kg" },
        { name: "Clémentine", price: 2.90, brand: "Filet 1.5kg" },
        { name: "Kiwi", price: 0.50, brand: "L'unité" },
        { name: "Raisin Blanc", price: 3.90, brand: "Barquette" },
        { name: "Fraise", price: 4.50, brand: "Barquette 500g" },
        { name: "Framboise", price: 3.90, brand: "Barquette 125g" },
        { name: "Myrtille", price: 2.50, brand: "Barquette 125g" },
        { name: "Melon Charentais", price: 2.90, brand: "L'unité" },
        { name: "Pastèque", price: 4.90, brand: "L'unité" },
        { name: "Ananas", price: 2.90, brand: "L'unité" },
        { name: "Mangue", price: 3.50, brand: "Avion" },
        { name: "Courgette", price: 1.80, brand: "Vrac" },
        { name: "Aubergine", price: 1.90, brand: "Vrac" },
        { name: "Poivron Rouge", price: 2.50, brand: "Vrac" },
        { name: "Poivron Vert", price: 1.90, brand: "Vrac" },
        { name: "Concombre", price: 0.99, brand: "L'unité" },
        { name: "Salade Iceberg", price: 1.20, brand: "L'unité" },
        { name: "Laitue", price: 1.10, brand: "L'unité" },
        { name: "Mâche", price: 1.50, brand: "Sachet" },
        { name: "Roquette", price: 1.60, brand: "Sachet" },
        { name: "Épinard", price: 1.90, brand: "Sachet" },
        { name: "Haricot Vert", price: 3.50, brand: "Vrac" },
        { name: "Petit Pois", price: 4.50, brand: "Frais" },
        { name: "Chou-fleur", price: 2.20, brand: "L'unité" },
        { name: "Brocoli", price: 1.80, brand: "L'unité" },
        { name: "Champignon de Paris", price: 2.50, brand: "Barquette" },
        { name: "Oignon Jaune", price: 1.50, brand: "Filet" },
        { name: "Oignon Rouge", price: 1.80, brand: "Filet" },
        { name: "Ail", price: 2.50, brand: "Tresse" },
        { name: "Échalote", price: 2.20, brand: "Filet" },
        { name: "Pomme de Terre", price: 3.90, brand: "Filet 2.5kg" },
        { name: "Patate Douce", price: 2.50, brand: "Vrac" },
        { name: "Radis", price: 1.50, brand: "Botte" },
        { name: "Asperge Verte", price: 4.90, brand: "Botte" },
        { name: "Artichaut", price: 1.80, brand: "L'unité" },
        { name: "Fenouil", price: 2.20, brand: "Vrac" },
        { name: "Céleri Branche", price: 1.90, brand: "Pied" },
        { name: "Poireau", price: 2.50, brand: "Botte" },
        { name: "Persil", price: 1.20, brand: "Botte" },
        { name: "Coriandre", price: 1.20, brand: "Botte" },
        { name: "Basilic", price: 1.50, brand: "Pot" },
        { name: "Menthe", price: 1.20, brand: "Botte" }
    ],
    "Viandes & Poissons": [
        { name: "Steak Haché 5%", price: 4.50, brand: "Charal x2" },
        { name: "Poulet Entier", price: 8.90, brand: "Label Rouge" },
        { name: "Filet de Poulet", price: 6.50, brand: "Le Gaulois" },
        { name: "Escalope de Dinde", price: 5.90, brand: "Maître Coq" },
        { name: "Lardon Fumé", price: 2.20, brand: "Herta x2" },
        { name: "Jambon Blanc", price: 3.50, brand: "Herta x4" },
        { name: "Jambon Cru", price: 4.20, brand: "Aoste" },
        { name: "Saucisse Toulouse", price: 5.50, brand: "Boucherie" },
        { name: "Merguez", price: 5.50, brand: "Boucherie" },
        { name: "Chipolata", price: 5.20, brand: "Boucherie" },
        { name: "Côte de Porc", price: 4.50, brand: "Vrac" },
        { name: "Rôti de Porc", price: 7.90, brand: "Vrac" },
        { name: "Bœuf Bourguignon", price: 9.90, brand: "Vrac" },
        { name: "Entrecôte", price: 12.50, brand: "Charolais" },
        { name: "Faux-filet", price: 11.90, brand: "Charolais" },
        { name: "Agneau Côtelette", price: 14.50, brand: "Vrac" },
        { name: "Gigot d'Agneau", price: 18.90, brand: "Vrac" },
        { name: "Lapin", price: 12.50, brand: "Entier" },
        { name: "Canard Magret", price: 13.90, brand: "IGP Sud-Ouest" },
        { name: "Saumon Pavé", price: 6.90, brand: "Norvège x2" },
        { name: "Saumon Fumé", price: 5.90, brand: "Labeyrie" },
        { name: "Cabillaud Dos", price: 7.50, brand: "Atlantique" },
        { name: "Crevette", price: 6.90, brand: "500g" },
        { name: "Thon", price: 5.50, brand: "Steak" },
        { name: "Sardine", price: 3.50, brand: "Vrac" },
        { name: "Maquereau", price: 3.20, brand: "Vrac" },
        { name: "Moule", price: 4.50, brand: "Bouchot 1kg" },
        { name: "Huitre", price: 8.90, brand: "N°3 x12" },
        { name: "Surimi", price: 2.50, brand: "Fleury Michon" },
        { name: "Tofu", price: 2.20, brand: "Bjorg" },
        { name: "Steak Soja", price: 3.50, brand: "Sojasons" }
    ],
    "Produits Laitiers": [
        { name: "Lait Demi-écrémé", price: 0.99, brand: "Lactel" },
        { name: "Beurre Doux", price: 2.50, brand: "Président" },
        { name: "Beurre Demi-sel", price: 2.60, brand: "Paysan Breton" },
        { name: "Crème Fraîche", price: 1.80, brand: "Elle & Vire" },
        { name: "Yaourt Nature", price: 1.90, brand: "Danone x8" },
        { name: "Yaourt Fruit", price: 2.50, brand: "Panier Yoplait" },
        { name: "Yaourt Grec", price: 2.80, brand: "Mavrommatis" },
        { name: "Fromage Blanc", price: 2.20, brand: "Câlin 1kg" },
        { name: "Petit Suisse", price: 1.50, brand: "Gervais x12" },
        { name: "Œuf Plein Air", price: 3.20, brand: "Matines x12" },
        { name: "Emmental Râpé", price: 2.50, brand: "Président" },
        { name: "Mozzarella", price: 1.20, brand: "Galbani" },
        { name: "Burrata", price: 3.50, brand: "Galbani" },
        { name: "Camembert", price: 2.20, brand: "Cœur de Lion" },
        { name: "Brie", price: 2.50, brand: "Président" },
        { name: "Comté", price: 5.50, brand: "Entremont" },
        { name: "Roquefort", price: 3.20, brand: "Société" },
        { name: "Chèvre Bûche", price: 2.50, brand: "Soignon" },
        { name: "Chèvre Frais", price: 2.20, brand: "Petit Billy" },
        { name: "Feta", price: 2.80, brand: "Salakis" },
        { name: "Parmesan", price: 4.50, brand: "Galbani" },
        { name: "Mascarpone", price: 3.20, brand: "Galbani" },
        { name: "Ricotta", price: 1.80, brand: "Galbani" },
        { name: "Cantal", price: 4.50, brand: "Jeune" },
        { name: "Reblochon", price: 5.50, brand: "AOP" },
        { name: "Raclette", price: 6.50, brand: "RichesMonts" },
        { name: "Margarine", price: 1.80, brand: "Fruit d'Or" },
        { name: "Crème Anglaise", price: 2.20, brand: "Bridélice" },
        { name: "Chantilly", price: 2.50, brand: "Président" },
        { name: "Lait Amande", price: 2.20, brand: "Bjorg" }
    ],
    "Boulangerie": [
        { name: "Baguette", price: 1.10, brand: "Tradition" },
        { name: "Pain de Mie", price: 1.50, brand: "Harrys" },
        { name: "Pain Complet", price: 1.80, brand: "Harrys" },
        { name: "Pain Burger", price: 1.90, brand: "Jacquet" },
        { name: "Brioche", price: 2.50, brand: "Pasquier" },
        { name: "Croissant", price: 3.50, brand: "x6" },
        { name: "Pain au Chocolat", price: 3.80, brand: "x6" },
        { name: "Madeleine", price: 2.90, brand: "St Michel" },
        { name: "Biscotte", price: 1.80, brand: "Heudebert" },
        { name: "Tortilla", price: 2.50, brand: "Old El Paso" }
    ],
    "Épicerie": [
        { name: "Pâtes Spaghetti", price: 1.20, brand: "Barilla" },
        { name: "Pâtes Penne", price: 1.20, brand: "Barilla" },
        { name: "Pâtes Coquillette", price: 1.10, brand: "Panzani" },
        { name: "Riz Basmati", price: 2.50, brand: "Taureau Ailé" },
        { name: "Riz Rond", price: 1.80, brand: "Lustucru" },
        { name: "Semoule", price: 1.50, brand: "Ferrero" },
        { name: "Purée Mousline", price: 2.20, brand: "Maggi" },
        { name: "Lentille", price: 1.80, brand: "Conserve" },
        { name: "Haricot Rouge", price: 1.20, brand: "Bonduelle" },
        { name: "Pois Chiche", price: 1.20, brand: "Bonduelle" },
        { name: "Maïs", price: 1.50, brand: "Géant Vert x3" },
        { name: "Petit Pois Carotte", price: 1.80, brand: "D'aucy" },
        { name: "Sauce Tomate", price: 1.50, brand: "Panzani" },
        { name: "Pesto", price: 2.50, brand: "Barilla" },
        { name: "Huile Olive", price: 8.50, brand: "Puget" },
        { name: "Huile Tournesol", price: 2.50, brand: "Lesieur" },
        { name: "Vinaigre Balsamique", price: 3.50, brand: "Maille" },
        { name: "Moutarde", price: 1.80, brand: "Maille" },
        { name: "Mayonnaise", price: 2.20, brand: "Amora" },
        { name: "Ketchup", price: 2.50, brand: "Heinz" },
        { name: "Sel", price: 0.80, brand: "La Baleine" },
        { name: "Poivre", price: 2.50, brand: "Ducros" },
        { name: "Sucre", price: 1.20, brand: "Daddy" },
        { name: "Farine", price: 1.10, brand: "Francine" },
        { name: "Chocolat Pâtissier", price: 2.50, brand: "Nestlé" },
        { name: "Levure", price: 0.50, brand: "Alsa" },
        { name: "Café Moulu", price: 3.50, brand: "Carte Noire" },
        { name: "Café Capsule", price: 4.50, brand: "Nespresso" },
        { name: "Thé", price: 2.50, brand: "Lipton" },
        { name: "Tisane", price: 2.80, brand: "Éléphant" },
        { name: "Céréales", price: 3.50, brand: "Kellogg's" },
        { name: "Muesli", price: 3.20, brand: "Jordans" },
        { name: "Confiture", price: 2.20, brand: "Bonne Maman" },
        { name: "Miel", price: 4.50, brand: "Lune de Miel" },
        { name: "Nutella", price: 3.50, brand: "Pot 400g" },
        { name: "Biscuit", price: 1.50, brand: "Lu" },
        { name: "Chips", price: 1.80, brand: "Lay's" },
        { name: "Cacahuète", price: 1.50, brand: "Benenuts" }
    ],
    "Boissons": [
        { name: "Eau Plate", price: 0.50, brand: "Cristaline 1.5L" },
        { name: "Eau Gazeuse", price: 0.80, brand: "Perrier" },
        { name: "Coca-Cola", price: 1.80, brand: "1.75L" },
        { name: "Coca Zéro", price: 1.80, brand: "1.75L" },
        { name: "Ice Tea", price: 1.90, brand: "Lipton" },
        { name: "Oasis", price: 2.20, brand: "Tropical" },
        { name: "Jus Orange", price: 2.50, brand: "Tropicana" },
        { name: "Jus Pomme", price: 2.20, brand: "Pressade" },
        { name: "Sirop Menthe", price: 2.80, brand: "Teisseire" },
        { name: "Sirop Grenadine", price: 2.80, brand: "Teisseire" },
        { name: "Bière Blonde", price: 4.20, brand: "Leffe x6" },
        { name: "Bière Lager", price: 8.00, brand: "Heineken x12" },
        { name: "Bière Desperados", price: 5.50, brand: "Pack x3" },
        { name: "Bière IPA", price: 3.90, brand: "Punk IPA" },
        { name: "Vin Rouge", price: 6.50, brand: "Bordeaux" },
        { name: "Vin Blanc", price: 5.50, brand: "Chardonnay" },
        { name: "Vin Rosé", price: 4.50, brand: "Provence" },
        { name: "Champagne", price: 25.00, brand: "Nicolas Feuillatte" },
        { name: "Whisky", price: 18.00, brand: "Ballantine's" },
        { name: "Vodka", price: 15.00, brand: "Poliakov" },
        { name: "Rhum", price: 16.00, brand: "Charrette" }
    ],
    "Hygiène": [
        { name: "Gel Douche", price: 2.50, brand: "Le Petit Marseillais" },
        { name: "Shampoing", price: 3.20, brand: "L'Oréal" },
        { name: "Après-shampoing", price: 3.50, brand: "L'Oréal" },
        { name: "Savon Main", price: 1.50, brand: "Palmolive" },
        { name: "Dentifrice", price: 2.20, brand: "Signal" },
        { name: "Brosse à Dent", price: 1.80, brand: "Signal" },
        { name: "Déodorant H", price: 3.50, brand: "Axe" },
        { name: "Déodorant F", price: 3.50, brand: "Dove" },
        { name: "Rasoir", price: 6.50, brand: "Gillette" },
        { name: "Mousse Rasage", price: 2.50, brand: "Gillette" },
        { name: "Papier Toilette", price: 4.50, brand: "Lotus x12" },
        { name: "Mouchoir", price: 1.50, brand: "Kleenex" },
        { name: "Coton Tige", price: 1.20, brand: "Bio" },
        { name: "Coton", price: 1.50, brand: "Demak'Up" },
        { name: "Serviette Hyg.", price: 3.20, brand: "Always" },
        { name: "Tampon", price: 3.50, brand: "Tampax" },
        { name: "Couche", price: 12.00, brand: "Pampers" }
    ],
    "Maison": [
        { name: "Lessive Liquide", price: 8.50, brand: "Ariel" },
        { name: "Lessive Capsule", price: 9.90, brand: "Ariel" },
        { name: "Adoucissant", price: 4.50, brand: "Lenor" },
        { name: "Liquide Vaisselle", price: 1.80, brand: "Paic" },
        { name: "Éponge", price: 1.50, brand: "Spontex" },
        { name: "Essuie-tout", price: 3.50, brand: "Sopalin" },
        { name: "Sac Poubelle 30L", price: 2.50, brand: "Handy Bag" },
        { name: "Sac Poubelle 50L", price: 3.20, brand: "Handy Bag" },
        { name: "Papier Alu", price: 2.20, brand: "Albal" },
        { name: "Film Étirable", price: 2.20, brand: "Albal" },
        { name: "Papier Cuisson", price: 2.50, brand: "Albal" },
        { name: "Nettoyant Sol", price: 3.20, brand: "Mr Propre" },
        { name: "Javel", price: 1.20, brand: "La Croix" },
        { name: "Produit Vitre", price: 2.50, brand: "Ajax" },
        { name: "Désodorisant", price: 3.50, brand: "Febreze" },
        { name: "Pile AA", price: 4.50, brand: "Duracell" },
        { name: "Pile AAA", price: 4.50, brand: "Duracell" },
        { name: "Ampoule LED", price: 5.50, brand: "Philips" }
    ],
    "Divers": [
        { name: "Croquette Chat", price: 4.50, brand: "Purina One" },
        { name: "Pâtée Chat", price: 3.50, brand: "Whiskas x12" },
        { name: "Litière", price: 4.50, brand: "Catsan" },
        { name: "Croquette Chien", price: 8.50, brand: "Pedigree" },
        { name: "Fleur", price: 10.00, brand: "Bouquet" },
        { name: "Charbon", price: 5.50, brand: "BBQ" },
        { name: "Allume-feu", price: 2.50, brand: "Cube" }
    ]
};

// --- Éléments DOM ---
const dom = {
    appContainer: document.getElementById('app-container'),
    shoppingListContainer: document.getElementById('shopping-list-container'),
    itemInput: document.getElementById('item-input'),
    autocompleteResults: document.getElementById('autocomplete-results'),
    totalPriceDisplay: document.getElementById('total-price-display'),
    navBtns: document.querySelectorAll('.nav-btn'),
    views: document.querySelectorAll('.view'),
    micBtn: document.getElementById('mic-btn'),

    // Modal Custom Product
    customModal: document.getElementById('custom-product-modal'),
    customForm: document.getElementById('custom-product-form'),
    customName: document.getElementById('custom-name'),
    customCategory: document.getElementById('custom-category'),
    customPrice: document.getElementById('custom-price'),
    closeModalBtns: document.querySelectorAll('.close-modal'),

    // Explorer & Suggestions
    explorerCategories: document.getElementById('explorer-categories'),
    suggestionsContainer: document.getElementById('suggestions-container'),

    // Settings & Actions
    languageSelect: document.getElementById('language-select'),
    secureClearBtn: document.getElementById('secure-clear-btn'),

    // Toast & Loader
    toastContainer: document.getElementById('toast-container'),
    loader: document.getElementById('global-loader')
};

// --- Toast System ---
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    // Auto remove after animation (2.3s total)
    setTimeout(() => {
        toast.remove();
    }, 2300);
}

function toggleLoader(show) {
    if (show) {
        dom.loader.classList.remove('hidden');
    } else {
        dom.loader.classList.add('hidden');
    }
}

// --- API OpenFoodFacts ---

async function searchProducts(query) {
    if (query.length < 3) return [];

    // Increased page_size to 20
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=20&fields=product_name,brands,image_front_small_url,categories_tags_en`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        return data.products || [];
    } catch (e) {
        console.error("API Error", e);
        return [];
    }
}

function getAppCategory(apiCategories) {
    if (!apiCategories) return "Divers";

    // Normalize tags
    const cleanTags = apiCategories.map(t => t.replace("en:", "").toLowerCase());

    // Check against mapping
    for (const [key, val] of Object.entries(CATEGORY_MAPPING)) {
        if (cleanTags.some(t => t.includes(key))) {
            return val;
        }
    }
    return "Divers";
}

// --- Logique Métier ---

function recordPurchase(name) {
    state.purchaseHistory[name] = (state.purchaseHistory[name] || 0) + 1;
    localStorage.setItem('marketListHistory', JSON.stringify(state.purchaseHistory));
}

// Smart Image Fetching
async function fetchImageForProduct(name, docId) {
    try {
        const products = await searchProducts(name);
        if (products.length > 0 && products[0].image_front_small_url) {
            const imageUrl = products[0].image_front_small_url;
            db.collection('shopping-list').doc(docId).update({ image: imageUrl });
        }
    } catch (e) {
        console.log("Background image fetch failed for", name);
    }
}

function addItem(productData) {
    const { name, category, image, brand, price } = productData;

    // Smart Price Logic
    let finalPrice = 0;
    if (state.priceMemory[name]) {
        finalPrice = state.priceMemory[name];
    } else if (price) {
        finalPrice = price;
    }

    db.collection('shopping-list').add({
        name: name,
        category: category || "Divers",
        image: image || null,
        brand: brand || null,
        price: parseFloat(finalPrice),
        quantity: 1, // Default quantity
        checked: false,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    }).then((docRef) => {
        showToast(`✅ ${name} ajouté`);

        // If no image, try to fetch one in background
        if (!image) {
            fetchImageForProduct(name, docRef.id);
        }

    }).catch((error) => {
        console.error("Error adding document: ", error);
        showToast("❌ Erreur lors de l'ajout");
    });

    dom.itemInput.value = '';
    dom.autocompleteResults.classList.add('hidden');
}

function updatePrice(id, name, newPrice) {
    const price = parseFloat(newPrice);
    if (isNaN(price)) return;

    // Update Firestore
    db.collection('shopping-list').doc(id).update({ price: price });

    // Update Memory
    state.priceMemory[name] = price;
    localStorage.setItem('marketListPrices', JSON.stringify(state.priceMemory));
}

function updateQuantity(id, currentQty, change) {
    const newQty = Math.max(1, currentQty + change);
    db.collection('shopping-list').doc(id).update({ quantity: newQty });
}

// --- Rendu ---

// Écouteur Firestore (Real-time)
db.collection('shopping-list').orderBy('timestamp', 'desc').onSnapshot(snapshot => {
    const items = [];
    snapshot.forEach(doc => {
        items.push({ id: doc.id, ...doc.data() });
    });
    renderList(items);
    calculateTotal(items);
});

function calculateTotal(items) {
    const total = items.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 1)), 0);
    dom.totalPriceDisplay.textContent = total.toFixed(2) + " €";
}

function renderList(items) {
    dom.shoppingListContainer.innerHTML = '';

    if (items.length === 0) {
        document.getElementById('empty-state-msg').style.display = 'block';
        return;
    }
    document.getElementById('empty-state-msg').style.display = 'none';

    // Grouping
    const grouped = {};
    CATEGORIES.forEach(c => grouped[c] = []);

    items.forEach(item => {
        const cat = item.category && CATEGORIES.includes(item.category) ? item.category : "Divers";
        grouped[cat].push(item);
    });

    CATEGORIES.forEach(cat => {
        if (grouped[cat].length > 0) {
            const groupDiv = document.createElement('div');
            groupDiv.className = 'category-group';

            const title = document.createElement('div');
            title.className = 'category-title';
            title.textContent = cat;
            groupDiv.appendChild(title);

            grouped[cat].forEach(item => {
                const row = document.createElement('div');
                row.className = `item-row ${item.checked ? 'checked' : ''}`;

                const imgHtml = item.image
                    ? `<img src="${item.image}" class="item-thumb" alt="">`
                    : `<div class="item-thumb" style="display:flex;align-items:center;justify-content:center;font-size:0.8rem">📦</div>`;

                const qty = item.quantity || 1;
                const price = item.price || 0;

                row.innerHTML = `
                    <input type="checkbox" class="item-checkbox" ${item.checked ? 'checked' : ''}>
                    ${imgHtml}
                    <div class="item-content">
                        <div class="item-details">
                            <span class="item-name">${item.name}</span>
                            ${item.brand ? `<span class="item-brand">${item.brand}</span>` : ''}
                        </div>
                    </div>
                    
                    <div class="quantity-controls">
                        <button class="qty-btn minus">-</button>
                        <span class="qty-display">${qty}</span>
                        <button class="qty-btn plus">+</button>
                    </div>

                    <input type="number" class="item-price-input" value="${(price * qty).toFixed(2)}" step="0.01" placeholder="0.00">
                    <button class="delete-btn">&times;</button>
                `;

                // Events
                row.querySelector('.item-checkbox').addEventListener('change', (e) => {
                    db.collection('shopping-list').doc(item.id).update({ checked: e.target.checked });
                });

                row.querySelector('.delete-btn').addEventListener('click', () => {
                    // Only record purchase if checked
                    if (item.checked) {
                        recordPurchase(item.name);
                    }
                    db.collection('shopping-list').doc(item.id).delete();
                });

                // Price Input (updates UNIT price based on total entered)
                row.querySelector('.item-price-input').addEventListener('change', (e) => {
                    const totalEntered = parseFloat(e.target.value);
                    if (!isNaN(totalEntered)) {
                        updatePrice(item.id, item.name, totalEntered / qty);
                    }
                });

                // Quantity Buttons
                row.querySelector('.minus').addEventListener('click', () => updateQuantity(item.id, qty, -1));
                row.querySelector('.plus').addEventListener('click', () => updateQuantity(item.id, qty, 1));

                groupDiv.appendChild(row);
            });
            dom.shoppingListContainer.appendChild(groupDiv);
        }
    });
}

function renderSuggestions() {
    dom.suggestionsContainer.innerHTML = '';

    // Sort history by count desc
    const sortedHistory = Object.entries(state.purchaseHistory)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12); // Top 12

    if (sortedHistory.length === 0) {
        dom.suggestionsContainer.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#888;padding:20px;">Vos produits fréquents apparaîtront ici.</p>';
        return;
    }

    sortedHistory.forEach(([name, count]) => {
        const card = document.createElement('div');
        card.className = 'suggestion-card';
        card.innerHTML = `
            <div class="suggestion-card-name">${name}</div>
            <div class="suggestion-card-count">Acheté ${count} fois</div>
        `;
        card.addEventListener('click', () => {
            // Try to find details in catalog
            let details = { name: name, price: 0, category: "Divers" };

            for (const [cat, products] of Object.entries(DEFAULT_CATALOG)) {
                const found = products.find(p => p.name === name);
                if (found) {
                    details = { ...found, category: cat };
                    break;
                }
            }
            addItem(details);
        });
        dom.suggestionsContainer.appendChild(card);
    });
}

function renderExplorer() {
    dom.explorerCategories.innerHTML = '';

    Object.entries(DEFAULT_CATALOG).forEach(([cat, products]) => {
        const div = document.createElement('div');
        div.className = 'explorer-category';

        div.innerHTML = `
            <div class="explorer-cat-header">
                <span>${cat}</span>
                <span>▼</span>
            </div>
            <div class="explorer-cat-content">
                <!-- Cards injected here -->
            </div>
        `;

        const content = div.querySelector('.explorer-cat-content');

        products.forEach(p => {
            const card = document.createElement('div');
            card.className = 'explorer-card';
            card.innerHTML = `
                <div class="explorer-card-name">${p.name}</div>
                <div class="explorer-card-brand">${p.brand}</div>
                <div class="explorer-card-price">${p.price.toFixed(2)} €</div>
            `;
            card.addEventListener('click', () => {
                addItem({ name: p.name, category: cat, brand: p.brand, price: p.price });
            });
            content.appendChild(card);
        });

        // Accordéon
        div.querySelector('.explorer-cat-header').addEventListener('click', () => {
            content.classList.toggle('open');
        });

        dom.explorerCategories.appendChild(div);
    });
}

// --- Voice Input ---
function setupVoiceInput() {
    if (!('webkitSpeechRecognition' in window)) {
        dom.micBtn.style.display = 'none';
        return;
    }

    const recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'fr-FR';

    dom.micBtn.addEventListener('click', () => {
        recognition.start();
        dom.micBtn.classList.add('recording'); // Add visual feedback if CSS supports it
        showToast("🎙️ Parlez maintenant...");
    });

    recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        dom.itemInput.value = text;
        // Trigger search
        dom.itemInput.dispatchEvent(new Event('input'));
        dom.micBtn.classList.remove('recording');
    };

    recognition.onerror = (event) => {
        console.error("Speech error", event);
        showToast("❌ Erreur vocale");
        dom.micBtn.classList.remove('recording');
    };

    recognition.onend = () => {
        dom.micBtn.classList.remove('recording');
    };
}

// --- Event Listeners ---

// Navigation
dom.navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        dom.navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        dom.views.forEach(v => v.classList.remove('active'));
        document.getElementById(btn.dataset.target).classList.add('active');

        // Afficher/Cacher Input Bar
        const inputBar = document.getElementById('main-input-bar');
        if (btn.dataset.target === 'view-list') {
            inputBar.style.display = 'flex';
        } else {
            inputBar.style.display = 'none';
        }

        // Refresh suggestions if tab selected
        if (btn.dataset.target === 'view-suggestions') {
            renderSuggestions();
        }
    });
});

// Autocomplete Input (Local + API)
let debounceTimer;
dom.itemInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();

    clearTimeout(debounceTimer);

    if (query.length < 2) {
        dom.autocompleteResults.classList.add('hidden');
        return;
    }

    debounceTimer = setTimeout(async () => {
        dom.autocompleteResults.innerHTML = '';

        // 1. Search in DEFAULT_CATALOG (Local)
        let localMatches = [];
        Object.entries(DEFAULT_CATALOG).forEach(([cat, products]) => {
            products.forEach(p => {
                // Search in Name OR Brand
                if (p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query)) {
                    localMatches.push({ ...p, category: cat });
                }
            });
        });

        // Limit local matches
        localMatches = localMatches.slice(0, 5); // Increased to 5

        if (localMatches.length > 0) {
            const localHeader = document.createElement('div');
            localHeader.className = 'suggestion-header';
            localHeader.textContent = "Catalogue Local";
            localHeader.style.padding = "5px 15px";
            localHeader.style.fontSize = "0.7rem";
            localHeader.style.color = "#888";
            localHeader.style.fontWeight = "bold";
            localHeader.style.background = "#f5f5f5";
            dom.autocompleteResults.appendChild(localHeader);

            localMatches.forEach(p => {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                div.innerHTML = `
                    <div class="suggestion-thumb" style="display:flex;align-items:center;justify-content:center">🏷️</div>
                    <div>
                        <div>${p.name}</div>
                        <small>${p.brand} - ${p.price.toFixed(2)}€</small>
                    </div>
                `;
                div.addEventListener('click', () => addItem(p));
                dom.autocompleteResults.appendChild(div);
            });
        }

        // 2. Search in OpenFoodFacts (Online)
        try {
            const apiProducts = await searchProducts(query);

            if (apiProducts.length > 0) {
                const apiHeader = document.createElement('div');
                apiHeader.className = 'suggestion-header';
                apiHeader.textContent = "Recherche en ligne";
                apiHeader.style.padding = "5px 15px";
                apiHeader.style.fontSize = "0.7rem";
                apiHeader.style.color = "#888";
                apiHeader.style.fontWeight = "bold";
                apiHeader.style.background = "#f5f5f5";
                dom.autocompleteResults.appendChild(apiHeader);

                apiProducts.forEach(p => {
                    const div = document.createElement('div');
                    div.className = 'suggestion-item';
                    div.innerHTML = `
                        <img src="${p.image_front_small_url || ''}" class="suggestion-thumb" alt="">
                        <div>
                            <div>${p.product_name}</div>
                            <small>${p.brands || 'Marque inconnue'}</small>
                        </div>
                    `;
                    div.addEventListener('click', () => {
                        addItem({
                            name: p.product_name,
                            brand: p.brands,
                            image: p.image_front_small_url,
                            category: getAppCategory(p.categories_tags_en)
                        });
                    });
                    dom.autocompleteResults.appendChild(div);
                });
            }
        } catch (err) {
            console.log("Search error", err);
        }

        // 3. Option "Créer personnalisé"
        const createOption = document.createElement('div');
        createOption.className = 'suggestion-item';
        createOption.style.borderTop = "2px solid #eee";
        createOption.innerHTML = `<span>➕ Créer "${query}"...</span>`;
        createOption.addEventListener('click', () => openCustomModal(query));
        dom.autocompleteResults.appendChild(createOption);

        dom.autocompleteResults.classList.remove('hidden');
    }, 400);
});

// Secure Clear Button
let clearConfirm = false;
dom.secureClearBtn.addEventListener('click', () => {
    if (!clearConfirm) {
        clearConfirm = true;
        dom.secureClearBtn.textContent = "Sûr ? (Cliquer pour confirmer)";
        dom.secureClearBtn.classList.add('confirm');
        setTimeout(() => {
            clearConfirm = false;
            dom.secureClearBtn.textContent = "Tout supprimer";
            dom.secureClearBtn.classList.remove('confirm');
        }, 3000);
    } else {
        // Batch Delete
        db.collection('shopping-list').get().then(snapshot => {
            const batch = db.batch();
            snapshot.docs.forEach(doc => {
                // Record purchase if checked
                const data = doc.data();
                if (data.checked) {
                    recordPurchase(data.name);
                }
                batch.delete(doc.ref);
            });
            return batch.commit();
        }).then(() => {
            showToast("🗑️ Liste vidée");
            clearConfirm = false;
            dom.secureClearBtn.textContent = "Tout supprimer";
            dom.secureClearBtn.classList.remove('confirm');
        });
    }
});

// Custom Modal
function openCustomModal(name) {
    dom.customName.value = name;
    dom.customCategory.innerHTML = CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('');
    dom.customModal.classList.add('visible');
    dom.autocompleteResults.classList.add('hidden');
}

dom.customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addItem({
        name: dom.customName.value,
        category: dom.customCategory.value,
        price: parseFloat(dom.customPrice.value) || 0
    });
    dom.customModal.classList.remove('visible');
});

dom.closeModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        dom.customModal.classList.remove('visible');
    });
});

// Init
renderExplorer();
setupVoiceInput();
