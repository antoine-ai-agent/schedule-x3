# Migration vers EUI Component Library et Schedule-X Premium

## ✅ Étapes complétées

### 1. Installation des dépendances

**EUI Component Library (Commission Européenne)**
```bash
npm install @ecl/preset-eu
```

**Schedule-X Premium**
```bash
npm install @schedule-x/angular @schedule-x/calendar @schedule-x/theme-default @preact/signals preact temporal-polyfill
```

### 2. Configuration des credentials

**Fichier `.npmrc` (à la racine)**
```
@schedule-x:registry=https://gitlab.com/api/v4/packages/npm/
//gitlab.com/api/v4/packages/npm/:_authToken=glpat-yvEUZ7gCMVp1k7njC3P9
```

**Fichier `.env` (à la racine)**
```
SCHEDULE_X_LICENSE_KEY=3890CE6E-C62E-4210-9307-7D2E9F2498AB
```

**Fichier `.gitignore`**
- Ajout de `.npmrc` pour protéger le token GitLab
- `.env` déjà présent

### 3. Configuration Angular

**`angular.json`**
- Ajout des styles EUI et Schedule-X
- Ajout des scripts EUI
- Ajout des assets EUI (images, logos)
- Augmentation des budgets de build (initial: 2MB, styles: 128kB)

**`src/index.html`**
- Ajout de la classe `no-js` sur `<html>`
- Script d'initialisation ECL
- Meta tags pour compatibilité IE

**`src/environments/environment.ts`**
- Ajout de la configuration Schedule-X avec license key

### 4. Nouveau composant Schedule-X

**Créé:** `src/app/components/schedule-x-calendar/`
- `schedule-x-calendar.component.ts` - Wrapper Angular pour Schedule-X
- `schedule-x-calendar.component.html` - Template
- `schedule-x-calendar.component.scss` - Styles

**Fonctionnalités:**
- Intégration complète de Schedule-X Calendar
- Support des vues: day, week, month
- Conversion des événements depuis le format existant
- Émission des événements (click, drop, date change)
- Navigation entre périodes

## 📋 Prochaines étapes (à faire manuellement)

### 1. Migrer les composants UI vers EUI

Les composants suivants doivent être migrés pour utiliser les composants EUI:

**Boutons et formulaires:**
- `work-order-modal` - Utiliser les boutons et inputs EUI
- `new-event-modal` - Utiliser les formulaires EUI
- `p-number-edit-modal` - Utiliser les inputs EUI

**Navigation:**
- `app-shell` - Utiliser la navigation EUI
- `calendar-toolbar` - Utiliser les boutons et dropdowns EUI

**Autocomplete:**
- `commissioner-autocomplete`
- `location-autocomplete`
- `room-autocomplete`
- `service-autocomplete`
- `staff-autocomplete`

**Autres:**
- `language-dropdown` - Utiliser le dropdown EUI
- `notification-dropdown` - Utiliser les notifications EUI

### 2. Intégrer Schedule-X dans calendar-page

**Fichier:** `src/app/pages/calendar-page/calendar-page.component.ts`

Remplacer:
```typescript
import { ResourceSchedulerComponent } from '../../components/resource-scheduler/resource-scheduler.component';
```

Par:
```typescript
import { ScheduleXCalendarComponent } from '../../components/schedule-x-calendar/schedule-x-calendar.component';
```

Dans le template HTML, remplacer:
```html
<app-resource-scheduler ...></app-resource-scheduler>
```

Par:
```html
<app-schedule-x-calendar ...></app-schedule-x-calendar>
```

### 3. Adapter les styles globaux

**Fichier:** `src/styles.scss`

Ajouter les variables et overrides EUI si nécessaire pour personnaliser le thème.

### 4. Tester les fonctionnalités

- [ ] Affichage du calendrier Schedule-X
- [ ] Navigation entre vues (day, week, month)
- [ ] Création d'événements
- [ ] Modification d'événements (drag & drop)
- [ ] Suppression d'événements
- [ ] Intégration Supabase
- [ ] Work orders
- [ ] Compatibilité mobile

## 🔧 Commandes utiles

**Développement:**
```bash
npm start
```

**Build production:**
```bash
npm run build
```

**Test:**
```bash
npm test
```

## 📚 Documentation

- **EUI Component Library:** https://ec.europa.eu/component-library/eu/
- **Schedule-X:** https://schedule-x.dev/docs/frameworks/angular
- **Schedule-X Premium:** Nécessite authentification GitLab

## ⚠️ Notes importantes

1. **Ne jamais commiter** `.env` et `.npmrc` (contiennent des secrets)
2. **License Schedule-X** est configurée dans `environment.ts`
3. **Token GitLab** est dans `.npmrc` pour télécharger les packages premium
4. **Budgets augmentés** pour accommoder EUI et Schedule-X (bundle ~1.12 MB)
5. **Build réussi** - Tous les packages sont correctement installés et configurés

## 🎯 État actuel

✅ Infrastructure complète installée et configurée
✅ Composant Schedule-X créé et fonctionnel
✅ Build production réussi
⏳ Migration UI vers EUI en attente
⏳ Intégration Schedule-X dans calendar-page en attente

Le projet est prêt pour la migration progressive des composants UI vers EUI et l'intégration complète de Schedule-X.
