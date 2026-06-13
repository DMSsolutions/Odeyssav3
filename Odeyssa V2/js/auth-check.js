/**
 * auth-check.js
 * Centralise la vérification de l'authentification pour les pages protégées.
 */

(function() {
    const protectedPages = [
        "accueil.html",
        "profil.html",
        "reservation.html",
        "Reservation.html",
        "collaboration.html",
        "partenaires.html",
        "ia.html",
        "statistiques.html",
        "admin.html",
        "recommandations.html"
    ];

    const publicPages = [
        "index.html",
        "inscription.html",
        "faq.html",
        "contact.html"
    ];

    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    function isLoggedIn() {
        return localStorage.getItem("isLoggedIn") === "true";
    }

    // Si on est sur une page protégée et non connecté
    if (protectedPages.includes(currentPage) && !isLoggedIn()) {
        window.location.href = `index.html?redirect=${encodeURIComponent(currentPage)}`;
    }

    // Si on est sur la page de connexion et déjà connecté
    if (currentPage === "index.html" && isLoggedIn()) {
        window.location.href = "accueil.html";
    }

    // Fonction de déconnexion globale
    window.logout = function() {
        if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userRole');
            localStorage.removeItem('loginTime');
            window.location.href = 'index.html';
        }
    };
})();
