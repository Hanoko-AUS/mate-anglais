# Mate, coach d'anglais

Appli perso pour progresser en anglais avant le PVT en Australie : conversations avec corrections, entretiens d'embauche, vocabulaire en cartes et banque d'argot australien.

Elle tourne entièrement dans le navigateur (GitHub Pages) et s'installe sur le téléphone comme une vraie appli.

## Mise en route

1. **Activer GitHub Pages** : Settings → Pages → *Deploy from a branch* → branche `main`, dossier `/ (root)` → Save. L'appli est ensuite en ligne à `https://hanoko-aus.github.io/mate-anglais/`.
2. **Installer l'appli** : ouvrir cette adresse dans **Chrome** sur le téléphone → menu ⋮ → *Installer l'application* (ou *Ajouter à l'écran d'accueil*).
3. **Clé API** : sur [console.anthropic.com](https://console.anthropic.com), créer une clé (*API Keys*), ajouter du crédit et fixer une limite de dépense (*Limits*). Dans Mate : onglet **Progrès → Clé API Claude** → coller la clé → *Enregistrer*.

La clé reste sur l'appareil (stockage du navigateur). Elle n'est jamais dans ce dépôt et n'est envoyée qu'à l'API d'Anthropic.

## Bon à savoir

- **Modèle d'IA** : réglable dans Progrès. Opus 5.5 donne les meilleures corrections ; Haiku 5.5 coûte environ 40 fois moins cher.
- **Voix** : celle du téléphone (accent australien s'il est installé).
- **Dictée** : marche dans Chrome et Safari, pas dans Brave. Le micro du clavier marche partout.
- **Données** : cartes et progrès sont gardés sur l'appareil. *Exporter / Importer* (dans Progrès) pour les copier sur un autre appareil.

## Fichiers

- `index.html` : l'appli
- `shim.js` : branche l'appli sur l'API Claude et sur la dictée du navigateur
- `vendor/anthropic-sdk.js` : SDK officiel Anthropic (`@anthropic-ai/sdk` 1.22.0) compilé pour le navigateur
- `bank.json` : la banque d'expressions australiennes
- `manifest.webmanifest`, `sw.js`, `icons/` : ce qui en fait une appli installable
