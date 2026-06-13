class AuthManager {
    constructor() {
      this.initEventListeners();
    }
  
    initEventListeners() {
      const loginForm = document.getElementById('loginForm');
      if (loginForm) {
        loginForm.addEventListener('submit', (e) => this.handleLogin(e));
      }
    }
  
    handleLogin(e) {
      e.preventDefault();
      
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      
      // Validation simple
      if (!email || !password) {
        this.showError('Veuillez remplir tous les champs');
        return;
      }
      
      // Simulation de connexion
      if (this.validateCredentials(email, password)) {
        this.setLoggedIn(email);
        this.redirectAfterLogin();
      } else {
        this.showError('Email ou mot de passe incorrect');
      }
    }
  
    validateCredentials(email, password) {
      // Comptes de démonstration
      const demoAccounts = {
        'user@odysseyia.com': { password: 'user123', role: 'user' },
        'admin@odysseyia.com': { password: 'admin123', role: 'admin' },
        'demo@demo.com': { password: 'demo', role: 'user' }
      };
      
      return demoAccounts[email] && demoAccounts[email].password === password;
    }
  
    setLoggedIn(email) {
      const userData = {
        email: email,
        isLoggedIn: true,
        loginTime: new Date().toISOString(),
        role: email.includes('admin') ? 'admin' : 'user'
      };
      
      sessionStorage.setItem('odyssey_user', JSON.stringify(userData));
    }
  
    redirectAfterLogin() {
      const urlParams = new URLSearchParams(window.location.search);
      const redirect = urlParams.get('redirect');
      
      if (redirect) {
        window.location.href = redirect;
      } else {
        window.location.href = 'accueil.html';
      }
    }
  
    showError(message) {
      // Supprimer l'ancienne erreur
      const existingError = document.querySelector('.error-message');
      if (existingError) {
        existingError.remove();
      }
      
      // Créer le message d'erreur
      const errorDiv = document.createElement('div');
      errorDiv.className = 'error-message';
      errorDiv.style.cssText = `
        background: #fee2e2;
        color: #dc2626;
        padding: 1rem;
        border-radius: 8px;
        margin-bottom: 1rem;
        border: 1px solid #fca5a5;
      `;
      errorDiv.textContent = message;
      
      // Insérer avant le formulaire
      const form = document.getElementById('loginForm');
      form.insertBefore(errorDiv, form.firstChild);
      
      // Supprimer après 5 secondes
      setTimeout(() => {
        errorDiv.remove();
      }, 5000);
    }
  
    static isLoggedIn() {
      const userData = sessionStorage.getItem('odyssey_user');
      return userData && JSON.parse(userData).isLoggedIn;
    }
  
    static getUserData() {
      const userData = sessionStorage.getItem('odyssey_user');
      return userData ? JSON.parse(userData) : null;
    }
  
    static logout() {
      sessionStorage.removeItem('odyssey_user');
      window.location.href = 'index.html';
    }
  
    static requireAuth() {
      if (!AuthManager.isLoggedIn()) {
        const currentPage = window.location.pathname.split('/').pop();
        window.location.href = `index.html?redirect=${encodeURIComponent(currentPage)}`;
        return false;
      }
      return true;
    }
  }
  
  // Fonction pour remplir automatiquement les champs de démonstration
  function fillDemo(type) {
    const emailField = document.getElementById('email');
    const passwordField = document.getElementById('password');
    
    if (type === 'user') {
      emailField.value = 'user@odysseyia.com';
      passwordField.value = 'user123';
    } else if (type === 'admin') {
      emailField.value = 'admin@odysseyia.com';
      passwordField.value = 'admin123';
    }
  }
  
  // Initialiser l'authentification
  document.addEventListener('DOMContentLoaded', () => {
    new AuthManager();
  });