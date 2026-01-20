# 💰 Budget App

Aplicație completă pentru gestionarea bugetului personal, cu backend Spring Boot și aplicație mobilă React Native.

## 🎯 Funcționalități Principale

### 📱 Aplicație Mobilă

#### **Home Screen** - Dashboard Principal
- **Carousel de carduri** - Navigare simplă între cardurile tale
- **Vizualizare sold** - Vezi balanța curentă pe fiecare card
- **Tranzacții recente** - Listă cu ultimele venituri și cheltuieli
- **Statistici rapide** - Total venituri și cheltuieli per card
- **Ștergere inteligentă** - Șterge tranzacții cu opțiune de refund

#### **Wallet Screen** - Gestionare Portofel
- **Multiple carduri** - Creează și gestionează mai multe carduri (ex: Revolut, Card bancar)
- **Alimentare carduri** - Adaugă bani pe orice card
- **Înregistrare cheltuieli** - Raportează cheltuieli cu categorii predefinite:
  - Mâncare, Cumpărături, Mașină, Casino, Facturi, Distracție, Haine, Altele
- **Modificare carduri** - Schimbă numele cardurilor sau șterge cardurile

#### **Stats Screen** - Analiză Vizuală
- **Grafic circular (Donut Chart)** - Distribuția cheltuielilor pe categorii
- **Listă detaliată** - Vezi suma și procentul pentru fiecare categorie
- **Total cheltuieli** - Vizualizează cheltuiala totală înregistrată

#### **Settings Screen** - Setări Aplicație

### 🔧 Backend API

**REST API** cu următoarele endpoint-uri:

- `GET /api/balance` - Sold total pe toate cardurile
- `GET /api/income-total` - Total venituri (filtrat pe card)
- `GET /api/expense-total` - Total cheltuieli (filtrat pe card)
- `GET /api/stats` - Statistici pe categorii pentru cheltuieli
- `GET /api/cards` - Listă carduri utilizator
- `GET /api/transactions` - Listă tranzacții (filtrat pe card)
- `POST /api/cards` - Creează/actualizează card
- `POST /api/income` - Adaugă venit pe un card
- `POST /api/expense` - Adaugă cheltuială pe un card
- `DELETE /api/transactions/{id}` - Șterge tranzactie (cu opțiune refund)
- `DELETE /api/cards/{id}` - Șterge card și tranzacțiile lui

## 🛠 Tehnologii

### Backend
- **Spring Boot 3.2.1** - Framework Java
- **PostgreSQL** - Baza de date
- **JPA/Hibernate** - ORM pentru persistare date
- **Lombok** - Reducere boilerplate code
- **Java 17**

### Mobile
- **React Native** - Framework mobile
- **Expo** - Platformă dezvoltare
- **React Navigation** - Navigare între ecrane
- **React Native Chart Kit** - Grafice vizuale
- **Ionicons** - Iconițe moderne

## 📦 Structură Proiect

```
BudgetApp/
├── src/                    # Backend Spring Boot
│   ├── main/java/com/budgetapp/
│   │   ├── model/          # Entități JPA (Card, Transaction, Expense, etc.)
│   │   ├── repository/     # Repositories Spring Data
│   │   ├── service/        # Logica de business (BudgetManager)
│   │   └── BudgetController.java  # REST Controller
│   └── resources/
│       └── application.properties
│
└── mobile-app/             # Aplicație React Native
    ├── screens/            # Ecrane aplicație
    │   ├── HomeScreen.js
    │   ├── WalletScreen.js
    │   ├── StatsScreen.js
    │   └── SettingsScreen.js
    ├── App.js              # Componenta principală
    └── package.json
```

## 🚀 Caracteristici Speciale

✨ **Interfață modernă** - Design intuitiv și curat  
💰 **Multi-card** - Gestionare mai multe carduri simultan  
📊 **Statistici vizuale** - Grafic circular pentru analiza cheltuielilor  
🔄 **Refund inteligent** - Ștergere tranzacții cu returnare automată a banilor  
📱 **Mobile-first** - Experiență optimizată pentru dispozitive mobile  
🎨 **UI responsive** - Adaptare automată la tastatură și diferite dimensiuni de ecran

---
