# Portfolio de Louis Wildridge (React + Vite)

Portfolio BTS SIO (option SLAM) avec thème sombre inspiré d'Elden Ring Nightreign, conçu pour présenter tes **projets personnels**, tes **projets de formation**, ta **veille technologique**, ton **CV**, ton **tableau de synthèse** et **d'autres ressources** aux entreprises et au jury pendant l'oral.

## Lancer le projet en local

```bash
npm install
npm run dev
```

En local (`npm run dev`), un bouton **Atelier** apparaît dans la barre de navigation :
- Ajoute, modifie ou réorganise tes **projets perso** et **BTS SIO / Stage** (avec galerie d'images, liens GitHub / démo et documents PDF).
- Ajoute tes sujets de **veille technologique** (synthèse, points clés pour l'oral, sources web et dossier PDF).
- Ajoute tes **autres ressources** (certifications, comptes-rendus, supports d'oral, liens).
- Téléverse tes fichiers directement depuis l'interface : ils sont placés dans `public/documents/` et enregistrés dans `src/data/portfolio.json`.

> En production (`npm run build`), le bouton **Atelier** est automatiquement masqué pour que les entreprises et le jury ne voient que le portfolio public.

## Mettre en ligne (pour les entreprises et l'oral)

1. Sauvegarde tes ajouts dans l'**Atelier**.
2. Pousse le projet sur un dépôt GitHub.
3. Déploie gratuitement sur **GitHub Pages**, **Vercel** ou **Netlify** :
   - **Vercel / Netlify** : connecte ton dépôt GitHub (commande de build `npm run build`, dossier de sortie `dist`).
   - **GitHub Pages** : exécute `npm run build` et publie le contenu de `dist/` (la configuration `base: './'` dans `vite.config.js` fonctionne quel que soit le nom du dépôt).
