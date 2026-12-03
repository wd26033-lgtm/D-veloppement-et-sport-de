# Description produit caméléon (full-stack)

- `backend/` : Spring Boot 3 (Java 21). Sert `/api/products` depuis `products.json` et l’image `/images/gravel.jpg`.
- `frontend/` : React + Vite. Un module React par fonctionnalité ; le profil du produit choisit thème et modules.

## Lancer
    cd backend && mvn spring-boot:run          # http://localhost:8080
    cd frontend && npm install && npm run dev  # http://localhost:5173 (proxy vers l’API)

Ajouter un produit = ajouter une entrée dans `products.json` (+ un module React si besoin).
