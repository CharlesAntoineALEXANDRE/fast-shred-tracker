# Fast Shred Tracker

Application web autonome (HTML/CSS/JS, sans build) pour suivre sa progression sportive :

- Enregistrement des séances (exercice, séries, répétitions, notes)
- Statistiques : séances totales, répétitions totales, série de jours actifs en cours, meilleure série, taux de discipline sur 30 jours
- Vue calendrier (heatmap façon GitHub) sur les 12 dernières semaines pour visualiser la régularité
- Graphique de progression (répétitions par jour, filtrable par exercice)
- Export / import des données au format JSON
- Données stockées localement dans le navigateur (`localStorage`)

## Utilisation

Ouvrir `index.html` dans un navigateur — aucune installation ni dépendance requise (Chart.js est chargé via CDN).

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```
