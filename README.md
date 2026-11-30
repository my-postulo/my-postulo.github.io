# Showcase — Postulo

Page de présentation publique de notre End-of-Study Project Epitech MSc : https://my-postulo.github.io
Support de promotion et de recrutement, **pas un prototype**.

## Modifier le site
- `index.html` : contenu, une section par bloc. Les `TODO` en commentaire listent ce qui reste à remplir.
- `style.css` (après chaque modif, incrémenter le `?v=` du lien dans `index.html` et `404.html`, sinon les navigateurs gardent l'ancienne version ~10 min) : couleurs du logo (vert profond #013F40, sarcelle #037F73, vert vif #00C27B) sur fond crème ; Figtree + Caveat.
- `img/` : `logo.png` (logo officiel), `logo-mark.png` (icône seule), `favicon-64.png`, `apple-touch-icon.png`, `banner.png` (aperçu 1200×630 des liens partagés), `hero-bureau.webp`. `favicon.ico` à la racine.
- `fonts/` : polices hébergées sur le site (pas d'appel à Google Fonts, donc pas de transfert d'IP des visiteurs). Licences OFL incluses.
- `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll` : fichiers techniques.

Aperçu local : `python3 -m http.server` dans ce dossier, puis http://localhost:8000.

## Mise en ligne
Chaque push sur `main` met le site à jour en ~1 min (repo `<org>.github.io`, Pages activé d'office).

## Règles (repo PUBLIC)
- Aucun nom, photo ou détail permettant d'identifier une personne interviewée, son école ou son entreprise.
- Aucun chiffre inventé : les résultats terrain ne sont publiés qu'une fois réellement obtenus.
- Rien ne s'efface vraiment d'un repo public (forks, caches) : relire avant de pousser.
- Teaser : hébergé sur YouTube et intégré en iframe (GitHub refuse les fichiers > 100 Mo).
