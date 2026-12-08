// auth.js
import { auth } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    sendPasswordResetEmail,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Check if user is already logged in
onAuthStateChanged(auth, (user) => {
    if (user) {
        window.location.href = 'dashboard.html';
    }
});

const authMessage = document.getElementById('auth-message');

function showMessage(text, type) {
    if (authMessage) {
        authMessage.textContent = text;
        authMessage.className = `message ${type}`;
    }
}

// Form Submissions
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const btn = loginForm.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Logging In...';

        try {
            await signInWithEmailAndPassword(auth, email, password);
            // Will auto redirect via onAuthStateChanged
        } catch (error) {
            showMessage(error.message, 'error');
            btn.disabled = false;
            btn.textContent = 'Log In';
        }
    });
}

const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const btn = signupForm.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Creating Account...';

        try {
            await createUserWithEmailAndPassword(auth, email, password);
            // Will auto redirect via onAuthStateChanged
        } catch (error) {
            showMessage(error.message, 'error');
            btn.disabled = false;
            btn.textContent = 'Sign Up';
        }
    });
}

const forgotForm = document.getElementById('forgot-form');
if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('forgot-email').value;
        const btn = forgotForm.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Sending...';

        try {
            await sendPasswordResetEmail(auth, email);
            showMessage('Password reset email sent! Check your inbox.', 'success');
            forgotForm.reset();
        } catch (error) {
            showMessage(error.message, 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Send Reset Link';
        }
    });
}
