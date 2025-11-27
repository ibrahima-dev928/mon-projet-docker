#!/bin/bash

# Script de déploiement pour l'application Docker
# Usage: ./deploy.sh [dev|prod]

set -e

ENVIRONMENT=${1:-dev}
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
LOG_FILE="deploy_${TIMESTAMP}.log"

# Couleurs pour le output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonctions de logging
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1" | tee -a "$LOG_FILE"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
}

# Vérification des prérequis
check_prerequisites() {
    log_info "Vérification des prérequis..."
    
    # Vérifier Docker
    if ! command -v docker &> /dev/null; then
        log_error "Docker n'est pas installé"
        exit 1
    fi
    
    # Vérifier Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose n'est pas installé"
        exit 1
    fi
    
    log_success "Prérequis vérifiés"
}

# Sauvegarde de la base de données
backup_database() {
    log_info "Sauvegarde de la base de données..."
    
    if docker ps -q -f name=mysql_db | grep -q .; then
        docker exec mysql_db mysqldump -u admin -p"${DB_PASSWORD}" myapp > "backup_${TIMESTAMP}.sql" 2>/dev/null || {
            log_warning "Impossible de sauvegarder la base de données (peut-être qu'elle n'existe pas encore)"
        }
    else
        log_warning "Conteneur MySQL non trouvé, pas de sauvegarde possible"
    fi
}

# Arrêt des services
stop_services() {
    log_info "Arrêt des services existants..."
    docker-compose down --volumes --remove-orphans || {
        log_warning "Certains services n'ont pas pu être arrêtés correctement"
    }
}

# Nettoyage
cleanup() {
    log_info "Nettoyage des ressources Docker..."
    
    # Supprimer les conteneurs arrêtés
    docker container prune -f
    
    # Supprimer les images non utilisées
    docker image prune -f
    
    # Supprimer les réseaux non utilisés
    docker network prune -f
}

# Construction des images
build_images() {
    log_info "Construction des images Docker..."
    
    docker-compose build --no-cache || {
        log_error "Erreur lors de la construction des images"
        exit 1
    }
}

# Démarrage des services
start_services() {
    log_info "Démarrage des services..."
    
    if [ "$ENVIRONMENT" = "prod" ]; then
        docker-compose up -d || {
            log_error "Erreur lors du démarrage des services"
            exit 1
        }
    else
        docker-compose up -d || {
            log_error "Erreur lors du démarrage des services"
            exit 1
        }
    fi
}

# Vérification du statut
check_status() {
    log_info "Vérification du statut des services..."
    
    # Attendre que les services soient prêts
    sleep 10
    
    # Vérifier le statut des conteneurs
    if docker-compose ps | grep -q "Up"; then
        log_success "Tous les services sont en cours d'exécution"
    else
        log_error "Certains services ne sont pas démarrés"
        docker-compose ps
        exit 1
    fi
    
    # Vérifier la santé de l'application
    log_info "Vérification de la santé de l'application..."
    sleep 10
    
    if curl -f http://localhost:80/api/health > /dev/null 2>&1; then
        log_success "L'application est accessible et en bonne santé"
    else
        log_error "L'application n'est pas accessible"
        exit 1
    fi
}

# Affichage des informations
show_info() {
    log_success "🎉 Déploiement terminé avec succès!"
    echo ""
    echo "📊 INFORMATIONS DE L'APPLICATION:"
    echo "----------------------------------------"
    echo "🌐 Frontend:    http://localhost:80"
    echo "⚙️  Backend API: http://localhost:3001"
    echo "🔧 Nginx:       http://localhost:80"
    echo "🗄️  MySQL:       localhost:3306 (interne seulement)"
    echo "🔥 Redis:       localhost:6379 (interne seulement)"
    echo ""
    echo "🔍 Commandes utiles:"
    echo "----------------------------------------"
    echo "Voir les logs:              docker-compose logs -f"
    echo "Arrêter l'application:      docker-compose down"
    echo "Voir le statut:             docker-compose ps"
    echo "Redémarrer un service:      docker-compose restart [service]"
    echo ""
    echo "📝 Logs de déploiement: $LOG_FILE"
}

# Fonction principale
main() {
    log_info "🚀 Démarrage du déploiement en environnement: $ENVIRONMENT"
    
    check_prerequisites
    backup_database
    stop_services
    cleanup
    build_images
    start_services
    check_status
    show_info
    
    log_success "Déploiement terminé à $(date)"
}

# Gestion des signaux
trap 'log_error "Déploiement interrompu"; exit 1' INT TERM

# Point d'entrée
main "$@"