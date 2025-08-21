# 🚀 Prompt Optimisé pour Replit AI - DemoMaker Backend

## 🎯 PROMPT PRINCIPAL

```
Crée un backend Node.js + Express complet pour "DemoMaker" - un générateur automatique de packs de démo professionnels pour effets JavaScript/CSS destinés aux plateformes Envato (CodeCanyon, VideoHive, ThemeForest).

CONTEXTE MÉTIER :
- J'ai 185 effets visuels JavaScript avec IA intégrée
- Besoin d'automatiser la génération de packs de démo conformes aux standards Envato
- Workflow : Upload effet → Analyse auto → Rendu multi-format → Pack ZIP téléchargeable
- Formats requis : MP4 (preview), JPG (thumbnails), GIF animé, variations couleurs

ARCHITECTURE BACKEND REQUISE :

1. SERVER PRINCIPAL (server.js)
- Express avec middleware de sécurité
- Upload multipart avec validation stricte
- API REST avec endpoints documentés
- Gestion d'erreurs robuste et logging
- Queue système pour rendus parallèles

2. SERVICES CORE (/services/)

A) browser-renderer.ts
- Intégration Puppeteer pour capture automatisée
- Templates HTML adaptatifs selon type d'effet
- Capture vidéo haute qualité (4K/HD/Mobile)
- Screenshots multiples avec timing optimal
- Gestion mémoire et ressources

B) ffmpeg-processor.ts  
- Traitement vidéo professionnel avec FFmpeg
- Conversion multi-formats (MP4/WebM/GIF)
- Compression intelligente selon qualité cible
- Watermarking automatique configurable
- Optimisation pour web et plateformes

C) effect-analyzer.ts
- Analyse AST du code JavaScript uploadé
- Détection automatique du type (particules/3D/UI/transitions)
- Classification par complexité et features
- Recommandations de paramètres de rendu
- Extraction métadonnées (durée optimale, angles, variations)

D) demo-templates.ts
- Templates HTML/CSS adaptatifs par catégorie
- Système de variables pour customisation
- Backgrounds et contexts optimisés
- Animations d'entrée/sortie professionnelles
- Responsive design pour multi-résolutions

E) pack-assembler.ts
- Génération du ZIP final avec structure Envato
- Création thumbnails aux specs exactes (590x300px)
- Génération variations couleurs automatiques
- Documentation auto-générée (README, specs)
- Validation conformité Envato

F) quality-optimizer.ts
- Presets de qualité par plateforme cible
- Calcul bitrate optimal selon contenu
- Optimisation durée selon type d'effet
- Balance qualité/taille fichier
- A/B testing des paramètres

3. CONFIGURATION (/config/)

A) render-presets.json
- Presets par qualité (4K/HD/Mobile)
- Paramètres FFmpeg optimisés
- Spécifications par plateforme Envato
- Templates de nommage fichiers

B) effect-patterns.json  
- Patterns de détection par type d'effet
- Règles de classification automatique
- Paramètres de rendu par catégorie
- Mapping couleurs et variations

C) envato-specs.json
- Spécifications exactes CodeCanyon/VideoHive
- Formats acceptés et requis
- Contraintes techniques (durée/taille)
- Guidelines watermarking

4. TEMPLATES (/templates/)
- particle-demo.html : Fond sombre, durée 20s, focus centre
- transition-demo.html : Contexte neutre, durée 12s, A/B states  
- 3d-demo.html : Fond dégradé, camera orbit, éclairage dynamique
- ui-demo.html : Contexte application réaliste, interactions
- Template engine avec variables injectables

5. API ENDPOINTS REQUIS

POST /api/upload
- Validation fichier (JS/CSS/JSON)
- Analyse automatique type d'effet
- Stockage temporaire sécurisé
- Retour analyse + recommandations

POST /api/render
- Lancement rendu avec paramètres
- Queue management intelligent
- Progress tracking temps réel
- Gestion ressources système

GET /api/render/:id/status
- Statut détaillé du rendu
- Progression par étape
- Métriques performance
- Estimation temps restant

GET /api/download/:id
- Téléchargement pack ZIP final
- Nettoyage automatique des fichiers
- Logging des téléchargements
- Analytics usage

6. FONCTIONNALITÉS AVANCÉES

A) Batch Processing
- Queue Redis pour files d'attente  
- Worker processes parallèles
- Prioritisation par complexité
- Resume après interruption

B) Variations Automatiques
- Génération couleurs algorithmique
- Mutations paramètres effet
- Angles caméra multiples (3D)
- Vitesses d'animation variables

C) Qualité Adaptive
- Détection puissance serveur
- Ajustement qualité selon charge
- Fallback si ressources limitées
- Monitoring performance temps réel

D) Conformité Envato
- Validation automatique specs
- Génération métadonnées requises
- Preview images aux bonnes dimensions
- Structure ZIP standardisée

SPÉCIFICATIONS TECHNIQUES :

- Node.js 18+ avec TypeScript strict
- Express avec helmet, cors, rate-limiting
- Puppeteer headless Chrome pour rendu
- FFmpeg pour traitement vidéo
- Sharp pour manipulation images
- Bull/Agenda pour queue jobs
- Winston pour logging structuré
- Joi/Zod validation schémas
- Multer upload sécurisé
- Archiver pour génération ZIP

CONTRAINTES PERFORMANCE :

- Rendu parallèle max 3 jobs simultanés
- Timeout 5min par rendu individuel  
- Cleanup automatique fichiers >1h
- Monitoring mémoire RAM/CPU
- Cache résultats fréquents
- Compression intelligente assets

SÉCURITÉ :

- Validation stricte uploads
- Sanitisation code JavaScript
- Isolation processus rendu
- Rate limiting par IP
- Logs audit complets
- Gestion erreurs gracieuse

OUTPUTS ATTENDUS :

Structure finale :
server/
├── server.js (point d'entrée)
├── routes/ (endpoints API)
├── services/ (logique métier)
├── config/ (configuration)
├── templates/ (HTML templates)
├── middleware/ (sécurité, auth)
├── utils/ (helpers)
└── storage/ (fichiers temporaires)

Le backend doit être production-ready, scalable, et optimisé pour traiter des centaines d'effets en batch avec une qualité de sortie professionnelle conforme aux standards Envato.

Génère le code complet avec tous les fichiers, services, et configuration nécessaires.
```

---

## 🎯 PROMPTS COMPLÉMENTAIRES SPÉCIFIQUES

### PROMPT 1 : Services Core
```
Développe spécifiquement les 6 services core du DemoMaker avec implémentations complètes :

1. browser-renderer.ts : Intégration Puppeteer avec templates injectables
2. ffmpeg-processor.ts : Pipeline de traitement vidéo optimisé  
3. effect-analyzer.ts : Analyse AST JavaScript avec classification ML
4. demo-templates.ts : Engine de templates adaptatifs
5. pack-assembler.ts : Générateur ZIP avec structure Envato
6. quality-optimizer.ts : Algorithmes d'optimisation qualité/performance

Chaque service doit inclure :
- Interface TypeScript stricte
- Gestion d'erreurs robuste
- Logging détaillé
- Tests unitaires intégrés  
- Documentation JSDoc
- Métriques de performance
```

### PROMPT 2 : Templates et Configuration
```
Crée les templates HTML/CSS et fichiers de configuration pour le DemoMaker :

TEMPLATES REQUIS :
- particle-demo.html : Effets particules avec fond sombre optimisé
- transition-demo.html : Transitions avec states A/B
- 3d-demo.html : Effets 3D avec camera controls
- ui-demo.html : Éléments UI en contexte réaliste

CONFIGURATION :
- render-presets.json : Presets qualité 4K/HD/Mobile
- effect-patterns.json : Patterns détection automatique
- envato-specs.json : Spécifications exactes plateformes

Chaque template doit être :
- Responsive (4K down to Mobile)
- Performant (60fps steady)
- Customizable via variables
- Compatible tous navigateurs
- Optimisé rendu vidéo
```

### PROMPT 3 : API et Queue System
```
Implémente l'API REST complète et le système de queue pour DemoMaker :

API ENDPOINTS :
- POST /api/upload (validation + analyse)
- POST /api/render (lancement rendu)  
- GET /api/render/:id/status (progression)
- GET /api/download/:id (téléchargement)
- GET /api/effects (bibliothèque)

QUEUE SYSTEM :
- Bull/Redis pour job management
- Workers parallèles configurables
- Prioritisation intelligente
- Resume après crash
- Métriques temps réel

MIDDLEWARES :
- Rate limiting adaptatif
- Validation Zod/Joi
- Sécurité headers
- Logging Winston
- Error handling global

Optimise pour traitement batch de 185 effets avec monitoring complet.
```

### PROMPT 4 : Optimisations et Monitoring
```
Développe les optimisations avancées et système de monitoring pour DemoMaker :

OPTIMISATIONS :
- Cache intelligent résultats
- Compression assets automatique  
- Load balancing workers
- Memory pooling
- Batch processing smart

MONITORING :
- Métriques performance temps réel
- Alertes seuils critiques
- Dashboard admin intégré
- Logs analytics détaillés
- Health checks automatiques

DEPLOYMENT :
- Docker containerisation
- PM2 process management
- Nginx reverse proxy config
- Environment configurations
- CI/CD pipeline setup

Focus sur scalabilité et observabilité production.
```

---

## 📋 CHECKLIST VALIDATION

### ✅ Fonctionnalités Core
- [ ] Upload et validation effets JavaScript
- [ ] Analyse automatique type d'effet
- [ ] Rendu multi-format (MP4/JPG/GIF)  
- [ ] Génération variations couleurs
- [ ] Pack ZIP structure Envato
- [ ] Queue processing parallèle

### ✅ Qualité et Performance
- [ ] Rendu 4K/HD/Mobile optimisé
- [ ] Compression intelligente FFmpeg
- [ ] Cache et optimisations mémoire
- [ ] Monitoring ressources temps réel
- [ ] Error recovery automatique
- [ ] Logs audit complets

### ✅ Sécurité et Robustesse  
- [ ] Validation stricte uploads
- [ ] Sanitisation code JavaScript
- [ ] Rate limiting et protection
- [ ] Isolation processus rendu
- [ ] Backup et recovery
- [ ] Tests unitaires couverture >80%

### ✅ Conformité Envato
- [ ] Specs techniques respectées
- [ ] Formats et résolutions exactes
- [ ] Watermarking configurable
- [ ] Documentation auto-générée
- [ ] Structure ZIP standardisée
- [ ] Métadonnées complètes

---

## 🚀 RÉSULTAT ATTENDU

Un backend Node.js production-ready qui transforme automatiquement tes 185 effets en packs de démo professionnels conformes Envato, avec :

- **Workflow 1-click** : Upload → Analyse → Rendu → Download
- **Qualité garantie** : Standards Envato respectés automatiquement  
- **Performance optimale** : Batch processing intelligent
- **Monitoring complet** : Observabilité et métriques temps réel
- **Scalabilité** : Architecture robuste pour croissance future

**ROI estimé : 86 heures économisées sur tes 185 effets !**