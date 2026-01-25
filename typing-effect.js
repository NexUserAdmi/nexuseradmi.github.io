class TypingEffect {
    constructor() {
        this.init();
    }
    
    init() {
        if (window.innerWidth >= 1024) return;
        
        const nameElement = document.querySelector('.animated-text');
        if (!nameElement) return;
        
        const fullText = nameElement.textContent;
        nameElement.textContent = '';
        nameElement.style.opacity = '1';
        
        // Crear cursor parpadeante
        const cursor = document.createElement('span');
        cursor.className = 'typing-cursor';
        cursor.textContent = '|';
        nameElement.appendChild(cursor);
        
        let charIndex = 0;
        const typingSpeed = 80; // ms por carácter
        
        const typeChar = () => {
            if (charIndex < fullText.length) {
                // Insertar el carácter antes del cursor
                const textNode = document.createTextNode(fullText.charAt(charIndex));
                nameElement.insertBefore(textNode, cursor);
                charIndex++;
                
                // Velocidad variable para simular escritura humana
                const variance = Math.random() * 40 - 20;
                setTimeout(typeChar, typingSpeed + variance);
            } else {
                // Al terminar, remover el cursor después de 2 segundos
                setTimeout(() => {
                    cursor.style.animation = 'none';
                    cursor.style.opacity = '0';
                }, 2000);
            }
        };
        
        // Iniciar después de un pequeño delay
        setTimeout(typeChar, 500);
    }
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new TypingEffect();
    });
} else {
    new TypingEffect();
}

// Reiniciar si se redimensiona la ventana y cruza el umbral
let wasDesktop = window.innerWidth >= 1024;
window.addEventListener('resize', () => {
    const isDesktop = window.innerWidth >= 1024;
    if (wasDesktop !== isDesktop) {
        location.reload();
    }
    wasDesktop = isDesktop;
});