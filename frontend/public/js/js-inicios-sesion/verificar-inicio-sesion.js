document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const loginStatus = document.getElementById('loginStatus');
    
    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    // Form validation
    function validateForm() {
        let isValid = true;
        
        // Reset error messages
        emailError.textContent = '';
        passwordError.textContent = '';
        loginStatus.textContent = '';
        loginStatus.className = 'login-status';
        
        // Validate email
        if (!emailInput.value.trim()) {
            emailError.textContent = 'El correo electrónico es requerido';
            isValid = false;
        } else if (!emailRegex.test(emailInput.value.trim())) {
            emailError.textContent = 'Ingrese un correo electrónico válido';
            isValid = false;
        }
        
        // Validate password
        if (!passwordInput.value) {
            passwordError.textContent = 'La contraseña es requerida';
            isValid = false;
        } else if (passwordInput.value.length < 6) {
            passwordError.textContent = 'La contraseña debe tener al menos 6 caracteres';
            isValid = false;
        }
        
        return isValid;
    }
    
    // Handle form submission
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            // Show loading state
            loginStatus.textContent = 'Iniciando sesión...';
            loginStatus.className = 'login-status';
            
            // Prepare data for API call
            const loginData = {
                email: emailInput.value.trim(),
                password: passwordInput.value
            };
            
            // Make API call to login endpoint
            fetch('http://localhost:5500/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(loginData)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Error en la autenticación');
                }
                return response.json();
            })
            .then(data => {
                // Handle successful login
                loginStatus.textContent = '¡Inicio de sesión exitoso!';
                loginStatus.className = 'login-status success';
                
                // Redirect to dashboard after successful login
                setTimeout(() => {
                    window.location.href = '/frontend/public/views/main.html';
                }, 1000);
            })
            .catch(error => {
                // Handle login error
                loginStatus.textContent = 'Credenciales incorrectas. Por favor, inténtelo de nuevo.';
                loginStatus.className = 'login-status error';
                console.error('Error:', error);
            });
        }
    });
    
    // Add input event listeners for real-time validation
    emailInput.addEventListener('input', function() {
        if (emailInput.value.trim() && emailRegex.test(emailInput.value.trim())) {
            emailError.textContent = '';
        }
    });
    
    passwordInput.addEventListener('input', function() {
        if (passwordInput.value && passwordInput.value.length >= 6) {
            passwordError.textContent = '';
        }
    });
});