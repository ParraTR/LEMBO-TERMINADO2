document.addEventListener('DOMContentLoaded', function() {
    // Handle email form for password recovery
    const recoverForm = document.getElementById('recoverForm');
    if (recoverForm) {
        const recoverEmail = document.getElementById('recoverEmail');
        const recoverEmailError = document.getElementById('recoverEmailError');
        const recoverStatus = document.getElementById('recoverStatus');
        
        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        recoverForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Reset error messages
            recoverEmailError.textContent = '';
            recoverStatus.textContent = '';
            recoverStatus.className = 'login-status';
            
            // Validate email
            if (!recoverEmail.value.trim()) {
                recoverEmailError.textContent = 'El correo electrónico es requerido';
                return;
            } else if (!emailRegex.test(recoverEmail.value.trim())) {
                recoverEmailError.textContent = 'Ingrese un correo electrónico válido';
                return;
            }
            
            // Show loading state
            recoverStatus.textContent = 'Enviando código de verificación...';
            
            // Prepare data for API call
            const recoverData = {
                email: recoverEmail.value.trim()
            };
            
            // Make API call to send verification code
            fetch('http://localhost:5500/send-verification-code', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(recoverData)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Error al enviar el código de verificación');
                }
                return response.json();
            })
            .then(data => {
                // Handle successful code sending
                recoverStatus.textContent = 'Código de verificación enviado. Revise su correo electrónico.';
                recoverStatus.className = 'login-status success';
                
                // Store email in session storage for the verification page
                sessionStorage.setItem('recoveryEmail', recoverEmail.value.trim());
                
                // Redirect to verification page
                setTimeout(() => {
                    window.location.href = 'recuperar-password-2.html';
                }, 1000);
            })
            .catch(error => {
                // Handle error
                recoverStatus.textContent = 'No se pudo enviar el código. Verifique su correo electrónico e inténtelo de nuevo.';
                recoverStatus.className = 'login-status error';
                console.error('Error:', error);
            });
        });
    }
    
    // Handle verification code form
    const verifyCodeForm = document.getElementById('verifyCodeForm');
    if (verifyCodeForm) {
        const verifyStatus = document.getElementById('verifyStatus');
        const codeInputs = document.querySelectorAll('.verification-code-input');
        
        // Check if we have the email from the previous step
        const recoveryEmail = sessionStorage.getItem('recoveryEmail');
        if (!recoveryEmail) {
            // If no email is stored, redirect back to the first step
            window.location.href = 'recuperar-password.html';
        }
        
        // Auto-focus next input when a digit is entered
        codeInputs.forEach(input => {
            input.addEventListener('input', function() {
                
                if (this.value.length === 1) {
                    const nextIndex = parseInt(this.dataset.index) + 1;
                    if (nextIndex < codeInputs.length) {
                        codeInputs[nextIndex].focus();
                    }
                }
            });
            
            // Handle backspace to go to previous input
            input.addEventListener('keydown', function(e) {
                if (e.key === 'Backspace' && !this.value) {
                    const prevIndex = parseInt(this.dataset.index) - 1;
                    if (prevIndex >= 0) {
                        codeInputs[prevIndex].focus();
                    }
                }
            });
        });
        
        verifyCodeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Reset status
            verifyStatus.textContent = '';
            verifyStatus.className = 'login-status';
            
            // Get verification code from inputs
            let verificationCode = '';
            let isComplete = true;
            
            codeInputs.forEach(input => {
                if (!input.value) {
                    isComplete = false;
                }
                verificationCode += input.value;
            });
            
            if (!isComplete) {
                verifyStatus.textContent = 'Por favor, ingrese el código completo';
                verifyStatus.className = 'login-status error';
                return;
            }
            
            // Show loading state
            verifyStatus.textContent = 'Verificando código...';
            
            // Prepare data for API call
            const verifyData = {
                email: recoveryEmail,
                code: verificationCode
            };
            
            // Make API call to verify code
            fetch('http://localhost:5500/verify-code', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(verifyData)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Código de verificación inválido');
                }
                return response.json();
            })
            .then(data => {
                // Handle successful verification
                verifyStatus.textContent = 'Código verificado correctamente. Redirigiendo...';
                verifyStatus.className = 'login-status success';
                
                // Clear session storage
                sessionStorage.removeItem('recoveryEmail');
                
                // In a real application, you would redirect to a password reset page
                // For now, we'll just redirect back to the login page
                setTimeout(() => {
                    window.location.href = '/frontend/public/views/main.html';
                }, 1000);
            })
            .catch(error => {
                // Handle verification error
                verifyStatus.textContent = 'Código inválido. Por favor, inténtelo de nuevo.';
                verifyStatus.className = 'login-status error';
                console.error('Error:', error);
                
                // Clear the inputs for retry
                codeInputs.forEach(input => {
                    input.value = '';
                });
                codeInputs[0].focus();
            });
        });
    }
});