// Données des produits
let products = [
    {
        id: 1,
        name: "iPhone 15 Pro",
        price: 12000,
        description: "Le dernier iPhone avec puce A17 Pro et appareil photo professionnel",
        image: "images/iphone15.jpg",
        images: ["images/iphone15.jpg"],
        specs: ["Écran 6.1 pouces Super Retina XDR", "Chip A17 Pro", "Appareil photo 48MP", "Batterie toute la journée"]
    },
    {
        id: 2,
        name: "Samsung Galaxy S24",
        price: 999,
        description: "Smartphone Android haut de gamme avec intelligence artificielle",
        image: "images/galaxy-s24.jpg",
        images: ["images/galaxy-s24.jpg"],
        specs: ["Écran 6.2 pouces Dynamic AMOLED", "Processeur Snapdragon 8 Gen 3", "Appareil photo 50MP", "Charge rapide 25W"]
    },
    {
        id: 3,
        name: "Google Pixel 8",
        price: 799,
        description: "Le meilleur de Google avec l'appareil photo le plus avancé",
        image: "images/pixel8.jpg",
        images: ["images/pixel8.jpg"],
        specs: ["Écran 6.2 pouces OLED", "Google Tensor G3", "Appareil photo 50MP", "Android 14"]
    },
    {
        id: 4,
        name: "OnePlus 12",
        price: 899,
        description: "Performance ultra-rapide et charge ultra-rapide",
        image: "images/oneplus12.jpg",
        images: ["images/oneplus12.jpg"],
        specs: ["Écran 6.82 pouces LTPO", "Snapdragon 8 Gen 3", "Appareil photo 50MP", "Charge 100W"]
    }
];

let cart = [];
let currentProductId = null;

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    setupEventListeners();
    updateCartCount();
});

// Rendre les produits
function renderProducts() {
    const container = document.getElementById('products-container');
    container.innerHTML = products.map(product => `
        <div class="product-card" onclick="openProductModal(${product.id})">
            <img src="${product.image}" alt="${product.name}" class="product-image" 
                 onerror="this.src='https://via.placeholder.com/300x250?text=${encodeURIComponent(product.name)}'">
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-price">${product.price}€</p>
                <p class="product-description">${product.description}</p>
                <div class="product-actions">
                    <button class="btn btn-primary" onclick="event.stopPropagation(); addToCart(${product.id})">
                        Ajouter au panier
                    </button>
                    <button class="btn btn-secondary" onclick="event.stopPropagation(); openAddPhotoModal(${product.id})">
                        📷 Photos
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Ouvrir le modal de détails du produit
function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('product-modal');
    const modalBody = document.getElementById('modal-body');
    
    modalBody.innerHTML = `
        <div class="product-detail">
            <div class="product-detail-images">
                <img src="${product.images[0]}" alt="${product.name}" class="main-image" id="main-image"
                     onerror="this.src='https://via.placeholder.com/600x400?text=${encodeURIComponent(product.name)}'">
                <div class="thumbnail-images">
                    ${product.images.map((img, index) => `
                        <img src="${img}" alt="Thumbnail ${index + 1}" class="thumbnail ${index === 0 ? 'active' : ''}" 
                             onclick="changeMainImage('${img}', this)"
                             onerror="this.src='https://via.placeholder.com/80x80?text=Photo'">
                    `).join('')}
                </div>
            </div>
            <div class="product-detail-info">
                <h2>${product.name}</h2>
                <p class="product-price">${product.price}€</p>
                <p>${product.description}</p>
                <div class="product-specs">
                    <h3>Caractéristiques</h3>
                    <ul>
                        ${product.specs.map(spec => `<li>${spec}</li>`).join('')}
                    </ul>
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary" onclick="addToCart(${product.id}); closeModal('product-modal')">
                        Ajouter au panier
                    </button>
                    <button class="btn btn-secondary" onclick="openAddPhotoModal(${product.id})">
                        Ajouter des photos
                    </button>
                </div>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Changer l'image principale
function changeMainImage(imageSrc, thumbnail) {
    document.getElementById('main-image').src = imageSrc;
    document.querySelectorAll('.thumbnail').forEach(thumb => thumb.classList.remove('active'));
    thumbnail.classList.add('active');
}

// Ouvrir le modal d'ajout de photos
function openAddPhotoModal(productId) {
    currentProductId = productId;
    const modal = document.getElementById('add-photo-modal');
    document.getElementById('photo-input').value = '';
    document.getElementById('preview-container').innerHTML = '';
    modal.style.display = 'block';
    
    // Fermer l'autre modal si ouvert
    document.getElementById('product-modal').style.display = 'none';
}

// Configurer les écouteurs d'événements
function setupEventListeners() {
    // Fermer les modals
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            modal.style.display = 'none';
        });
    });

    // Fermer en cliquant en dehors
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });

    // Input de fichiers
    const photoInput = document.getElementById('photo-input');
    photoInput.addEventListener('change', handlePhotoPreview);

    // Bouton d'upload
    document.getElementById('upload-photos-btn').addEventListener('click', uploadPhotos);
}

// Prévisualiser les photos sélectionnées
function handlePhotoPreview(event) {
    const files = event.target.files;
    const previewContainer = document.getElementById('preview-container');
    previewContainer.innerHTML = '';

    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.className = 'preview-image';
                previewContainer.appendChild(img);
            };
            reader.readAsDataURL(file);
        }
    });
}

// Télécharger les photos
function uploadPhotos() {
    const photoInput = document.getElementById('photo-input');
    const files = photoInput.files;

    if (files.length === 0) {
        alert('Veuillez sélectionner au moins une photo');
        return;
    }

    if (!currentProductId) {
        alert('Erreur: produit non sélectionné');
        return;
    }

    const product = products.find(p => p.id === currentProductId);
    if (!product) return;

    // Ajouter les images au produit
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const imageUrl = e.target.result;
                
                // Si c'est la première image, mettre à jour l'image principale
                if (product.images.length === 1 && product.images[0] === product.image) {
                    product.image = imageUrl;
                }
                
                product.images.push(imageUrl);
            };
            reader.readAsDataURL(file);
        }
    });

    // Re-render les produits et fermer le modal
    setTimeout(() => {
        renderProducts();
        closeModal('add-photo-modal');
        alert('Photos ajoutées avec succès!');
    }, 500);
}

// Ajouter au panier
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCartCount();
    
    // Animation de confirmation
    const cartIcon = document.querySelector('.cart-icon');
    cartIcon.style.transform = 'scale(1.2)';
    setTimeout(() => {
        cartIcon.style.transform = 'scale(1)';
    }, 200);
}

// Mettre à jour le compteur du panier
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
}

// Fermer un modal
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}
