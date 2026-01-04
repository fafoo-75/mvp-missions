# MVP Mission Order - Extracteur de données PDF

Système léger d'extraction de données depuis des ordres de mission au format PDF.

## Installation

```bash
npm install
```

## Utilisation

### Extraction simple en ligne de commande

```bash
npm run extract
```

### Serveur web avec interface

```bash
npm run dev
```

Puis ouvrir http://localhost:3000 dans votre navigateur.

## Fonctionnalités

- Extraction automatique de texte depuis PDF
- Identification des données clés (nom, formation, durée, etc.)
- Interface web simple pour upload et visualisation
- Export des données au format JSON
