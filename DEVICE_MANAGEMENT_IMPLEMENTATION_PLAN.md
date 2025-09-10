# Plan d'Implémentation - Gestion des Devices ESP32 (Version Simplifiée)

## 📋 Vue d'ensemble

Ce plan détaille l'implémentation d'un système de gestion des devices ESP32 autonomes avec synchronisation bidirectionnelle vers le serveur SST.

### Architecture cible :
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Device ESP32  │    │   Serveur SST   │    │   Frontend Web  │
│   (Autonome)    │◄──►│   (Central)     │◄──►│   (Admin)       │
│                 │    │                 │    │                 │
│ • Afficheur     │    │ • Base données  │    │ • Dashboard     │
│ • Calculs SST   │    │ • API REST      │    │ • Gestion       │
│ • Interface CLI │    │ • Synchronisation│    │ • Rapports      │
│ • Stockage NVS  │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

---

## 🗄️ Phase 1 : Base de Données PostgreSQL (Simplifiée)

### 1.1 Création des tables (Version Simple)

#### Table `devices` (Simplifiée)
```sql
-- Table principale des devices - Version simple pour commencer
CREATE TABLE devices (
    id SERIAL PRIMARY KEY,
    device_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    ip_address INET,
    status VARCHAR(20) DEFAULT 'offline' CHECK (status IN ('online', 'offline')),
    last_seen TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Index pour optimiser les requêtes
CREATE INDEX idx_devices_device_id ON devices(device_id);
CREATE INDEX idx_devices_status ON devices(status);
CREATE INDEX idx_devices_last_seen ON devices(last_seen);
```

#### Table `device_sync_logs` (Simplifiée)
```sql
-- Logs de synchronisation - Version simple
CREATE TABLE device_sync_logs (
    id SERIAL PRIMARY KEY,
    device_id VARCHAR(50) NOT NULL REFERENCES devices(device_id) ON DELETE CASCADE,
    sync_type VARCHAR(20) NOT NULL CHECK (sync_type IN ('register', 'status', 'accidents')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'error')),
    data_type VARCHAR(50) NOT NULL, -- 'register', 'status', 'accidents'
    records_count INTEGER DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Index pour optimiser les requêtes
CREATE INDEX idx_sync_logs_device_id ON device_sync_logs(device_id);
CREATE INDEX idx_sync_logs_created_at ON device_sync_logs(created_at);
```

### 1.2 Triggers et fonctions (Simplifiés)

```sql
-- Trigger pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_devices_updated_at 
    BEFORE UPDATE ON devices 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Fonction pour nettoyer les anciens logs (garde 7 jours)
CREATE OR REPLACE FUNCTION cleanup_old_sync_logs()
RETURNS void AS $$
BEGIN
    DELETE FROM device_sync_logs 
    WHERE created_at < NOW() - INTERVAL '7 days';
END;
$$ language 'plpgsql';
```

### 1.3 Vues utiles (Simplifiées)

```sql
-- Vue pour le statut des devices
CREATE VIEW device_status_view AS
SELECT 
    d.*,
    CASE 
        WHEN d.last_seen > NOW() - INTERVAL '5 minutes' THEN 'online'
        ELSE 'offline'
    END as connection_status,
    COUNT(dsl.id) as total_syncs,
    COUNT(CASE WHEN dsl.status = 'error' THEN 1 END) as error_syncs,
    MAX(dsl.created_at) as last_sync_attempt
FROM devices d
LEFT JOIN device_sync_logs dsl ON d.device_id = dsl.device_id
GROUP BY d.id;
```

---

## 🔧 Phase 2 : Backend API (FastAPI) - Version Simple

### 2.1 Modèles Pydantic (Simplifiés)

- [ ] Créer `models/device.py` avec les modèles :
  - [ ] `DeviceRegister` - Enregistrement simple
  - [ ] `DeviceStatus` - Statut de base
  - [ ] `DeviceResponse` - Réponse standard

### 2.2 Services (Simplifiés)

- [ ] Créer `services/device_service.py` :
  - [ ] `register_device()` - Enregistrement simple
  - [ ] `update_device_status()` - Mise à jour statut
  - [ ] `get_device_status()` - Récupération statut
  - [ ] `log_sync_activity()` - Log des activités

### 2.3 Routes API (Simplifiées)

- [ ] Créer `routes/devices.py` avec les endpoints :

#### Routes de base (Version Simple)
- [ ] `POST /devices/register` - Enregistrer un nouveau device
- [ ] `GET /devices` - Lister tous les devices
- [ ] `GET /devices/{device_id}` - Détails d'un device
- [ ] `PUT /devices/{device_id}/status` - Mettre à jour le statut

#### Routes de synchronisation (Version Simple)
- [ ] `POST /devices/{device_id}/sync` - Synchronisation simple
- [ ] `GET /devices/{device_id}/status` - Statut du device

### 2.4 Middleware et authentification (Simplifiés)

- [ ] Ajouter authentification basique pour les devices
- [ ] Middleware de logging des requêtes
- [ ] Validation des données JSON

---

## 📱 Phase 3 : Frontend React (Version Simple)

### 3.1 Structure des fichiers (Simplifiée)

- [ ] Créer `src/features/device/` :
  - [ ] `DeviceContext.jsx`
  - [ ] `DeviceProvider.jsx`
  - [ ] `components/HeaderDeviceModal.jsx`
  - [ ] `components/DeviceStatus.jsx`
  - [ ] `services/deviceService.js`

### 3.2 Composants principaux (Simplifiés)

#### HeaderDeviceModal
- [ ] Modal simple avec onglets
- [ ] Gestion de l'état local
- [ ] Intégration avec DeviceContext

#### DeviceStatus
- [ ] Affichage du statut en temps réel
- [ ] Indicateurs visuels (LED)
- [ ] Informations de base
- [ ] Dernière synchronisation

### 3.3 Services (Simplifiés)

- [ ] `deviceService.js` avec les méthodes :
  - [ ] `getDevices()`
  - [ ] `getDeviceStatus(deviceId)`
  - [ ] `testDeviceConnection(deviceId)`

### 3.4 Intégration dans l'interface

- [ ] Ajouter l'icône device dans le Header
- [ ] Intégrer DeviceProvider dans App.jsx
- [ ] Styling cohérent avec l'existant

---

## 🔌 Phase 4 : Device ESP32 (Version Simple)

### 4.1 Nouveau module Device Manager (Simplifié)

- [ ] Créer `src/kernel/device/device_manager.h`
- [ ] Créer `src/kernel/device/device_manager.cpp`
- [ ] Intégrer avec le système existant

### 4.2 Fonctionnalités du Device Manager (Simplifiées)

- [ ] Enregistrement automatique du device
- [ ] Synchronisation périodique simple
- [ ] Gestion des erreurs de connexion
- [ ] Queue des données en attente

### 4.3 Commandes CLI (Simplifiées)

- [ ] `device_register` - Enregistrer le device
- [ ] `device_status` - Statut de connexion
- [ ] `device_test` - Test de connexion

### 4.4 Intégration avec SST (Simplifiée)

- [ ] Modifier `sst_manager.cpp` pour intégrer le device manager
- [ ] Ajouter callbacks de synchronisation
- [ ] Persistance des données de sync

---

## 🧪 Phase 5 : Tests et Validation (Simplifiés)

### 5.1 Tests Backend (Simplifiés)

- [ ] Tests unitaires des services
- [ ] Tests d'intégration des routes
- [ ] Tests de la base de données

### 5.2 Tests Frontend (Simplifiés)

- [ ] Tests des composants React
- [ ] Tests des services
- [ ] Tests d'interface utilisateur

### 5.3 Tests Device (Simplifiés)

- [ ] Tests de connexion
- [ ] Tests de synchronisation
- [ ] Tests de robustesse

---

## 📚 Phase 6 : Documentation (Simplifiée)

### 6.1 Documentation technique

- [ ] Documentation de l'API
- [ ] Guide d'installation
- [ ] Guide de configuration

### 6.2 Documentation utilisateur

- [ ] Guide d'utilisation du frontend
- [ ] Guide de configuration des devices
- [ ] FAQ

---

## 🚀 Phase 7 : Déploiement (Simplifié)

### 7.1 Préparation

- [ ] Scripts de migration de base de données
- [ ] Configuration des environnements
- [ ] Tests de déploiement

### 7.2 Déploiement

- [ ] Déploiement du backend
- [ ] Déploiement du frontend
- [ ] Mise à jour des devices

### 7.3 Post-déploiement

- [ ] Vérification du fonctionnement
- [ ] Formation des utilisateurs
- [ ] Support initial

---

## 📊 Métriques de Succès (Simplifiées)

### Fonctionnelles
- [ ] Synchronisation bidirectionnelle fonctionnelle
- [ ] Interface de gestion intuitive
- [ ] Monitoring en temps réel

### Techniques
- [ ] Temps de réponse < 1s
- [ ] Disponibilité > 99%
- [ ] Taux d'erreur < 5%

### Utilisateur
- [ ] Satisfaction utilisateur > 4/5
- [ ] Temps d'apprentissage < 30 minutes

---

## 🔄 Maintenance et Évolution (Simplifiées)

### Maintenance
- [ ] Monitoring continu
- [ ] Mises à jour de sécurité
- [ ] Sauvegarde des données

### Évolution (Futures améliorations)
- [ ] Support de nouveaux types de devices
- [ ] Fonctionnalités avancées
- [ ] Commandes à distance
- [ ] Intégrations tierces

---

## 🎯 **Étapes Prioritaires (À faire en premier)**

### **Phase 1 - Base de données (1-2 jours)**
1. [ ] Créer la table `devices` simplifiée
2. [ ] Créer la table `device_sync_logs` simplifiée
3. [ ] Ajouter les triggers et fonctions de base

### **Phase 2 - Backend API (2-3 jours)**
1. [ ] Créer les modèles Pydantic simples
2. [ ] Implémenter le service device_service
3. [ ] Créer les routes de base
4. [ ] Tester avec Postman

### **Phase 3 - Frontend (2-3 jours)**
1. [ ] Créer la structure de base
2. [ ] Implémenter HeaderDeviceModal
3. [ ] Implémenter DeviceStatus
4. [ ] Intégrer dans l'interface

### **Phase 4 - Device ESP32 (2-3 jours)**
1. [ ] Créer le module device_manager
2. [ ] Implémenter les commandes CLI
3. [ ] Intégrer avec SST
4. [ ] Tester la communication

---

**Date de création :** 2024-01-15  
**Version :** 2.0 (Simplifiée)  
**Statut :** Prêt pour implémentation progressive
