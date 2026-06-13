/**
 * OdysseyIA - Système Principal JavaScript
 * Gestion de l'authentification, navigation et fonctionnalités globales
 */

class OdysseyIA {
    constructor() {
      this.currentUser = null;
      this.isInitialized = false;
      this.init();
    }
  
    init() {
      this.checkAuthentication();
      this.setupGlobalEventListeners();
      this.initializeNavigation();
      this.setupProtectedRoutes();
      this.isInitialized = true;
      console.log('🚀 OdysseyIA initialisé avec succès');
    }
  
    // =========================================================================
    // GESTION DE L'AUTHENTIFICATION
    // =========================================================================
  
    checkAuthentication() {
      // Vérifier le nouveau système (sessionStorage)
      const userData = sessionStorage.getItem('odyssey_user');
      if (userData) {
        try {
          this.currentUser = JSON.parse(userData);
          if (this.currentUser.isLoggedIn) {
            this.onUserLoggedIn();
            return true;
          }
        } catch (e) {
          console.error('Erreur lors de la lecture des données utilisateur:', e);
          sessionStorage.removeItem('odyssey_user');
        }
      }
  
      // Vérifier l'ancien système (localStorage) pour compatibilité
      if (localStorage.getItem('isLoggedIn') === 'true') {
        this.currentUser = {
          email: 'user@legacy.com',
          isLoggedIn: true,
          role: 'user',
          loginTime: new Date().toISOString()
        };
        this.onUserLoggedIn();
        return true;
      }
  
      this.currentUser = null;
      return false;
    }
  
    onUserLoggedIn() {
      this.updateNavigationForLoggedUser();
      this.showWelcomeMessage();
    }
  
    updateNavigationForLoggedUser() {
      // Afficher les liens d'administration si admin
      if (this.currentUser && this.currentUser.role === 'admin') {
        const adminLinks = document.querySelectorAll('#adminLink');
        adminLinks.forEach(link => {
          if (link) link.style.display = 'block';
        });
      }
  
      // Afficher le lien de déconnexion
      const logoutLinks = document.querySelectorAll('#logoutLink');
      logoutLinks.forEach(link => {
        if (link) link.style.display = 'block';
      });
  
      // Masquer le lien de connexion
      const loginLinks = document.querySelectorAll('a[href="index.html"]');
      loginLinks.forEach(link => {
        if (link.textContent.includes('Connexion')) {
          link.style.display = 'none';
        }
      });
    }
  
    showWelcomeMessage() {
      // Afficher un message de bienvenue discret
      if (this.currentUser && this.currentUser.email && !sessionStorage.getItem('welcomeShown')) {
        const welcomeToast = this.createToast(
          `👋 Bienvenue ${this.currentUser.email.split('@')[0]} !`,
          'success'
        );
        setTimeout(() => welcomeToast.remove(), 4000);
        sessionStorage.setItem('welcomeShown', 'true');
      }
    }
  
    login(email, password, remember = false) {
      // Simulation de validation des identifiants
      const validCredentials = this.validateCredentials(email, password);
      
      if (validCredentials) {
        const userData = {
          email: email,
          isLoggedIn: true,
          loginTime: new Date().toISOString(),
          role: email.includes('admin') ? 'admin' : 'user',
          preferences: this.getDefaultPreferences()
        };
  
        // Sauvegarder dans sessionStorage
        sessionStorage.setItem('odyssey_user', JSON.stringify(userData));
        
        // Si "se souvenir de moi", sauvegarder aussi dans localStorage
        if (remember) {
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('userEmail', email);
        }
  
        this.currentUser = userData;
        this.onUserLoggedIn();
        return true;
      }
  
      return false;
    }
  
    validateCredentials(email, password) {
      const demoAccounts = {
        'user@odysseyia.com': { password: 'user123', role: 'user' },
        'admin@odysseyia.com': { password: 'admin123', role: 'admin' },
        'demo@demo.com': { password: 'demo', role: 'user' },
        'test@test.com': { password: 'test', role: 'user' }
      };
  
      return demoAccounts[email] && demoAccounts[email].password === password;
    }
  
    logout() {
      // Nettoyer toutes les données de session
      sessionStorage.removeItem('odyssey_user');
      sessionStorage.removeItem('welcomeShown');
      sessionStorage.removeItem('odyssey_reservations');
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userEmail');
  
      this.currentUser = null;
      
      // Rediriger vers la page de connexion
      window.location.href = 'index.html';
    }
  
    getDefaultPreferences() {
      return {
        currency: 'EUR',
        language: 'fr',
        notifications: true,
        marketing: false,
        theme: 'light'
      };
    }
  
    // =========================================================================
    // GESTION DE LA NAVIGATION
    // =========================================================================
  
    initializeNavigation() {
      this.setupMobileMenu();
      this.highlightCurrentPage();
    }
  
    setupMobileMenu() {
      const navbar = document.querySelector('.navbar');
      if (!navbar) return;
  
      // Ajouter un bouton de menu mobile s'il n'existe pas
      if (!navbar.querySelector('.mobile-menu-btn')) {
        const mobileMenuBtn = document.createElement('button');
        mobileMenuBtn.className = 'mobile-menu-btn';
        mobileMenuBtn.innerHTML = '☰';
        mobileMenuBtn.style.cssText = `
          display: none;
          background: none;
          border: none;
          color: white;
          font-size: 1.5rem;
          cursor: pointer;
          @media (max-width: 768px) {
            display: block;
          }
        `;
  
        const navContent = navbar.querySelector('.navbar-content');
        if (navContent) {
          navContent.appendChild(mobileMenuBtn);
        }
  
        // Gérer le clic sur le menu mobile
        mobileMenuBtn.addEventListener('click', () => {
          const navLinks = navbar.querySelector('.nav-links');
          if (navLinks) {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
          }
        });
      }
    }
  
    highlightCurrentPage() {
      const currentPath = window.location.pathname.split('/').pop() || 'index.html';
      const navLinks = document.querySelectorAll('.nav-links a');
      
      navLinks.forEach(link => {
        link.classList.remove('active');
        const linkPath = link.getAttribute('href');
        
        if (linkPath === currentPath || 
            (currentPath === '' && linkPath === 'accueil.html') ||
            (currentPath === 'index.html' && linkPath === 'accueil.html')) {
          link.classList.add('active');
        }
      });
    }
  
    setupProtectedRoutes() {
      const protectedPages = [
        'profil.html',
        'reservation.html',
        'Reservation.html',
        'collaboration.html',
        'partenaires.html',
        'ia.html',
        'statistiques.html',
        'admin.html'
      ];
  
      document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;
  
        const href = link.getAttribute('href');
        if (protectedPages.includes(href)) {
          if (!this.isAuthenticated()) {
            e.preventDefault();
            this.redirectToLogin(href);
          }
        }
      });
    }
  
    isAuthenticated() {
      return this.checkAuthentication();
    }
  
    redirectToLogin(returnUrl) {
      const loginUrl = returnUrl ? 
        `index.html?redirect=${encodeURIComponent(returnUrl)}` : 
        'index.html';
      window.location.href = loginUrl;
    }
  
    // =========================================================================
    // SYSTÈME DE NOTIFICATIONS
    // =========================================================================
  
    createToast(message, type = 'info', duration = 5000) {
      const toast = document.createElement('div');
      toast.className = `toast toast-${type}`;
      toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${this.getToastColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        z-index: 9999;
        animation: slideInRight 0.3s ease;
        max-width: 400px;
        word-wrap: break-word;
      `;
      toast.textContent = message;
  
      document.body.appendChild(toast);
  
      // Auto-suppression
      if (duration > 0) {
        setTimeout(() => {
          toast.style.animation = 'slideOutRight 0.3s ease';
          setTimeout(() => toast.remove(), 300);
        }, duration);
      }
  
      // Suppression au clic
      toast.addEventListener('click', () => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      });
  
      return toast;
    }
  
    getToastColor(type) {
      const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
      };
      return colors[type] || colors.info;
    }
  
    // =========================================================================
    // GESTION DES DONNÉES
    // =========================================================================
  
    saveUserPreferences(preferences) {
      if (this.currentUser) {
        this.currentUser.preferences = { ...this.currentUser.preferences, ...preferences };
        sessionStorage.setItem('odyssey_user', JSON.stringify(this.currentUser));
        return true;
      }
      return false;
    }
  
    getUserPreferences() {
      return this.currentUser ? this.currentUser.preferences : this.getDefaultPreferences();
    }
  
    // Gestion des réservations
    getReservations() {
      const reservations = sessionStorage.getItem('odyssey_reservations');
      return reservations ? JSON.parse(reservations) : [];
    }
  
    saveReservation(reservation) {
      const reservations = this.getReservations();
      reservations.push(reservation);
      sessionStorage.setItem('odyssey_reservations', JSON.stringify(reservations));
      
      this.createToast('Réservation sauvegardée avec succès !', 'success');
      return reservation;
    }
  
    updateReservation(reservationId, updates) {
      const reservations = this.getReservations();
      const index = reservations.findIndex(r => r.id === reservationId);
      
      if (index !== -1) {
        reservations[index] = { ...reservations[index], ...updates };
        sessionStorage.setItem('odyssey_reservations', JSON.stringify(reservations));
        this.createToast('Réservation mise à jour !', 'success');
        return reservations[index];
      }
      return null;
    }
  
    deleteReservation(reservationId) {
      const reservations = this.getReservations();
      const filteredReservations = reservations.filter(r => r.id !== reservationId);
      
      if (filteredReservations.length !== reservations.length) {
        sessionStorage.setItem('odyssey_reservations', JSON.stringify(filteredReservations));
        this.createToast('Réservation supprimée', 'warning');
        return true;
      }
      return false;
    }
  
    // =========================================================================
    // UTILITAIRES ET HELPERS
    // =========================================================================
  
    formatPrice(amount, currency = 'EUR') {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: currency
      }).format(amount);
    }
  
    formatDate(date, options = {}) {
      const defaultOptions = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      };
      return new Date(date).toLocaleDateString('fr-FR', { ...defaultOptions, ...options });
    }
  
    generateId(prefix = 'ID') {
      return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
  
    // Validation d'email
    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    }
  
    // Validation de téléphone français
    isValidPhone(phone) {
      const phoneRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;
      return phoneRegex.test(phone.replace(/\s/g, ''));
    }
  
    // Debounce pour les recherches
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    }
  
    // =========================================================================
    // GESTION DES ÉVÉNEMENTS GLOBAUX
    // =========================================================================
  
    setupGlobalEventListeners() {
      // Gestion des erreurs globales
      window.addEventListener('error', (e) => {
        console.error('Erreur globale:', e.error);
        this.createToast('Une erreur inattendue s\'est produite', 'error');
      });
  
      // Gestion de la déconnexion automatique après inactivité
      this.setupInactivityLogout();
  
      // Gestion des raccourcis clavier
      this.setupKeyboardShortcuts();
  
      // Gestion du mode hors ligne
      this.setupOfflineMode();
    }
  
    setupInactivityLogout() {
      let inactivityTimer;
      const INACTIVITY_TIME = 30 * 60 * 1000; // 30 minutes
  
      const resetTimer = () => {
        clearTimeout(inactivityTimer);
        if (this.isAuthenticated()) {
          inactivityTimer = setTimeout(() => {
            this.createToast('Session expirée pour inactivité', 'warning');
            setTimeout(() => this.logout(), 2000);
          }, INACTIVITY_TIME);
        }
      };
  
      ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'].forEach(event => {
        document.addEventListener(event, resetTimer, true);
      });
  
      resetTimer();
    }
  
    setupKeyboardShortcuts() {
      document.addEventListener('keydown', (e) => {
        // Ctrl+K pour la recherche rapide
        if (e.ctrlKey && e.key === 'k') {
          e.preventDefault();
          this.openQuickSearch();
        }
  
        // Échap pour fermer les modals
        if (e.key === 'Escape') {
          this.closeAllModals();
        }
  
        // Alt+H pour retourner à l'accueil
        if (e.altKey && e.key === 'h') {
          e.preventDefault();
          window.location.href = 'accueil.html';
        }
      });
    }
  
    setupOfflineMode() {
      window.addEventListener('online', () => {
        this.createToast('Connexion rétablie', 'success');
      });
  
      window.addEventListener('offline', () => {
        this.createToast('Hors ligne - Certaines fonctionnalités peuvent être limitées', 'warning', 0);
      });
    }
  
    openQuickSearch() {
      // Créer une modal de recherche rapide
      const searchModal = document.createElement('div');
      searchModal.className = 'quick-search-modal';
      searchModal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: flex-start;
        justify-content: center;
        z-index: 9999;
        padding-top: 10vh;
      `;
  
      const searchContainer = document.createElement('div');
      searchContainer.style.cssText = `
        background: white;
        border-radius: 12px;
        padding: 2rem;
        max-width: 500px;
        width: 90%;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
      `;
  
      searchContainer.innerHTML = `
        <h3>🔍 Recherche rapide</h3>
        <input type="text" id="quickSearchInput" placeholder="Rechercher des destinations, fonctionnalités..." 
               style="width: 100%; padding: 1rem; border: 2px solid #e5e7eb; border-radius: 8px; margin: 1rem 0; font-size: 1rem;">
        <div id="quickSearchResults"></div>
        <p style="color: #6b7280; font-size: 0.9rem; margin-top: 1rem;">
          Tapez pour rechercher ou appuyez sur Échap pour fermer
        </p>
      `;
  
      searchModal.appendChild(searchContainer);
      document.body.appendChild(searchModal);
  
      const searchInput = searchContainer.querySelector('#quickSearchInput');
      searchInput.focus();
  
      // Recherche en temps réel
      const performSearch = this.debounce((query) => {
        const results = this.quickSearch(query);
        this.displayQuickSearchResults(results);
      }, 300);
  
      searchInput.addEventListener('input', (e) => {
        performSearch(e.target.value);
      });
  
      // Fermer la modal
      searchModal.addEventListener('click', (e) => {
        if (e.target === searchModal) {
          searchModal.remove();
        }
      });
  
      document.addEventListener('keydown', function escapeHandler(e) {
        if (e.key === 'Escape') {
          searchModal.remove();
          document.removeEventListener('keydown', escapeHandler);
        }
      });
    }
  
    quickSearch(query) {
      if (!query || query.length < 2) return [];
  
      const searchItems = [
        { title: 'Recommandations IA', url: 'recommandations.html', type: 'page' },
        { title: 'Réservation', url: 'reservation.html', type: 'page' },
        { title: 'Collaboration', url: 'collaboration.html', type: 'page' },
        { title: 'Mon Profil', url: 'profil.html', type: 'page' },
        { title: 'Administration', url: 'admin.html', type: 'page' },
        { title: 'Lisbonne', url: 'reservation.html?destination=lisbonne', type: 'destination' },
        { title: 'Tokyo', url: 'reservation.html?destination=tokyo', type: 'destination' },
        { title: 'Reykjavik', url: 'reservation.html?destination=reykjavik', type: 'destination' },
        { title: 'Barcelone', url: 'reservation.html?destination=barcelone', type: 'destination' },
        { title: 'Rome', url: 'reservation.html?destination=rome', type: 'destination' }
      ];
  
      return searchItems.filter(item => 
        item.title.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8);
    }
  
    displayQuickSearchResults(results) {
      const resultsContainer = document.getElementById('quickSearchResults');
      if (!resultsContainer) return;
  
      if (results.length === 0) {
        resultsContainer.innerHTML = '<p style="color: #6b7280; text-align: center;">Aucun résultat trouvé</p>';
        return;
      }
  
      resultsContainer.innerHTML = results.map(result => `
        <div style="padding: 0.8rem; border-radius: 6px; cursor: pointer; transition: background 0.2s;" 
             onclick="window.location.href='${result.url}'" 
             onmouseover="this.style.background='#f3f4f6'" 
             onmouseout="this.style.background='transparent'">
          <div style="font-weight: 600;">${result.title}</div>
          <div style="font-size: 0.8rem; color: #6b7280;">${result.type === 'page' ? '📄 Page' : '🌍 Destination'}</div>
        </div>
      `).join('');
    }
  
    closeAllModals() {
      document.querySelectorAll('.modal, .quick-search-modal').forEach(modal => {
        modal.remove();
      });
    }
  
    // =========================================================================
    // ANALYTICS ET TRACKING
    // =========================================================================
  
    trackEvent(eventName, properties = {}) {
      const event = {
        name: eventName,
        timestamp: new Date().toISOString(),
        user: this.currentUser ? this.currentUser.email : 'anonymous',
        page: window.location.pathname,
        properties: properties
      };
  
      // Stocker localement pour démonstration
      const analytics = JSON.parse(sessionStorage.getItem('odyssey_analytics') || '[]');
      analytics.push(event);
      
      // Garder seulement les 100 derniers événements
      if (analytics.length > 100) {
        analytics.splice(0, analytics.length - 100);
      }
      
      sessionStorage.setItem('odyssey_analytics', JSON.stringify(analytics));
      
      console.log('📊 Event tracked:', event);
    }
  
    getAnalytics() {
      return JSON.parse(sessionStorage.getItem('odyssey_analytics') || '[]');
    }
  
    // =========================================================================
    // API SIMULATION
    // =========================================================================
  
    async simulateAPICall(endpoint, data = null, delay = 1000) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          // Simuler des réponses d'API
          const responses = {
            '/api/destinations': this.getMockDestinations(),
            '/api/weather': this.getMockWeather(),
            '/api/exchange-rates': this.getMockExchangeRates()
          };
  
          if (responses[endpoint]) {
            resolve({
              success: true,
              data: responses[endpoint],
              timestamp: new Date().toISOString()
            });
          } else {
            reject(new Error(`Endpoint ${endpoint} not found`));
          }
        }, delay);
      });
    }
  
    getMockDestinations() {
      return [
        { id: 'lisbonne', name: 'Lisbonne', country: 'Portugal', rating: 4.6 },
        { id: 'tokyo', name: 'Tokyo', country: 'Japon', rating: 4.8 },
        { id: 'reykjavik', name: 'Reykjavik', country: 'Islande', rating: 4.5 }
      ];
    }
  
    getMockWeather() {
      return {
        lisbonne: { temp: 22, condition: 'sunny' },
        tokyo: { temp: 18, condition: 'cloudy' },
        reykjavik: { temp: 8, condition: 'rainy' }
      };
    }
  
    getMockExchangeRates() {
      return {
        EUR: 1,
        USD: 1.08,
        GBP: 0.85,
        JPY: 158.50
      };
    }
  
    // =========================================================================
    // MÉTHODES PUBLIQUES POUR L'UTILISATION EXTERNE
    // =========================================================================
  
    getCurrentUser() {
      return this.currentUser;
    }
  
    isAdmin() {
      return this.currentUser && this.currentUser.role === 'admin';
    }
  
    showNotification(message, type = 'info') {
      return this.createToast(message, type);
    }
  
    navigateTo(url) {
      if (this.isAuthenticated() || !this.isProtectedRoute(url)) {
        window.location.href = url;
      } else {
        this.redirectToLogin(url);
      }
    }
  
    isProtectedRoute(url) {
      const protectedPages = [
        'profil.html', 'reservation.html', 'Reservation.html',
        'collaboration.html', 'partenaires.html', 'ia.html',
        'statistiques.html', 'admin.html'
      ];
      return protectedPages.some(page => url.includes(page));
    }
  }
  
  // =========================================================================
  // INITIALISATION GLOBALE
  // =========================================================================
  
  // Instance globale d'OdysseyIA
  let odysseyIA;
  
  // Initialisation au chargement du DOM
  document.addEventListener('DOMContentLoaded', () => {
    odysseyIA = new OdysseyIA();
    
    // Ajouter les styles CSS pour les animations
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      
      @keyframes slideOutRight {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(100%);
          opacity: 0;
        }
      }
      
      .mobile-menu-btn {
        display: none !important;
      }
      
      @media (max-width: 768px) {
        .mobile-menu-btn {
          display: block !important;
        }
        
        .nav-links {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          flex-direction: column;
          padding: 1rem;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        
        .nav-links.show {
          display: flex !important;
        }
      }
    `;
    document.head.appendChild(styleSheet);
  });
  
  // Fonctions globales pour compatibilité
  function logout() {
    if (odysseyIA) {
      odysseyIA.logout();
    }
  }
  
  function showNotification(message, type = 'info') {
    if (odysseyIA) {
      return odysseyIA.showNotification(message, type);
    }
  }
  
  function trackEvent(eventName, properties = {}) {
    if (odysseyIA) {
      odysseyIA.trackEvent(eventName, properties);
    }
  }
  
  // Export pour modules ES6 si nécessaire
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = OdysseyIA;
  }
  
  // Gestion des erreurs non capturées
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Promise rejetée non gérée:', event.reason);
    if (odysseyIA) {
      odysseyIA.createToast('Une erreur de connexion s\'est produite', 'error');
    }
  });
  
  console.log('🌟 OdysseyIA JavaScript chargé avec succès');