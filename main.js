// Elemento de la barra de luz
const lightBar = document.querySelector('.animation_class_intro');

lightBar.addEventListener('click', () => {
    lightBar.classList.toggle('is-off');
});

// GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Animaciones de entrada para secciones
gsap.utils.toArray('section').forEach((section, i) => {
    gsap.from(section, {
        scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        },
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out'
    });
});

// Animación de tarjetas de proyecto
gsap.utils.toArray('.project-card').forEach((card, i) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%'
        },
        opacity: 0,
        y: 30,
        duration: 0.8,
        delay: i * 0.1,
        ease: 'power2.out'
    });
});

// ============================================
// ANIMACIÓN DE FONDO INTERACTIVA
// ============================================

class BackgroundAnimation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.waves = [];
        this.mouseX = -1000;
        this.mouseY = -1000;
        this.lastWaveTime = 0; // Control de creación de ondas
        this.mouseUpdateInterval = 16; // ~60fps para el mouse
        this.lastMouseUpdate = 0;
        
        this.resize();
        this.init();
        this.animate();
        
        // Event listeners con throttling
        window.addEventListener('resize', () => this.resize());
        
        // Usar requestAnimationFrame para actualizar la posición del mouse
        let mouseUpdateScheduled = false;
        document.addEventListener('mousemove', (e) => {
            if (!mouseUpdateScheduled) {
                mouseUpdateScheduled = true;
                requestAnimationFrame(() => {
                    this.handleMouse(e.clientX, e.clientY);
                    mouseUpdateScheduled = false;
                });
            }
        });
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    init() {
        const particleCount = 40;
        for (let i = 0; i < particleCount; i++) {
            // 50% en el lado izquierdo, 50% en el lado derecho
            let x;
            if (i < particleCount / 2) {
                // Lado izquierdo: partículas en los primeros 200px
                x = Math.random() * 200;
            } else {
                // Lado derecho: partículas en los últimos 200px
                x = this.canvas.width - (Math.random() * 200);
            }
            
            this.particles.push({
                x: x,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: -0.3 - Math.random() * 0.5,
                size: 2 + Math.random() * 3,
                char: this.getRandomChar(),
                opacity: 0.3 + Math.random() * 0.7,
                color: this.getRandomColor()
            });
        }
    }
    
    getRandomChar() {
        const chars = ['0', '1', '{', '}', '<', '>', '/', '\\', '|', '-', ';', '&'];
        return chars[Math.floor(Math.random() * chars.length)];
    }
    
    getRandomColor() {
        const colors = [
            'rgba(0, 243, 255, ',
            'rgba(188, 19, 254, ',
            'rgba(100, 200, 255, '
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    handleMouse(mouseX, mouseY) {
        // Actualizar posición del mouse
        this.mouseX = mouseX;
        this.mouseY = mouseY;
        
        // Crear ondas con throttling suave pero sin límite de cantidad
        const now = Date.now();
        if (now - this.lastWaveTime > 30) {
            this.waves.push({
                x: this.mouseX,
                y: this.mouseY,
                radius: 0,
                maxRadius: 100,
                opacity: 0.8
            });
            this.lastWaveTime = now;
        }
    }
    
    drawParticles() {
        const interactionRadius = 80;
        const interactionRadiusSq = interactionRadius * interactionRadius;
        
        this.particles.forEach(p => {
            // Movimiento
            p.x += p.vx;
            p.y += p.vy;
            
            // Interacción con mouse
            const dx = this.mouseX - p.x;
            const dy = this.mouseY - p.y;
            const distSq = dx * dx + dy * dy; // Distancia al cuadrado
            
            if (distSq < interactionRadiusSq) {
                const dist = Math.sqrt(distSq);
                const angle = Math.atan2(dy, dx);
                const force = (interactionRadius - dist) / interactionRadius;
                p.x -= Math.cos(angle) * force * 2;
                p.y -= Math.sin(angle) * force * 2;
            }
            
            // Wrap around
            if (p.y < -10) {
                p.y = this.canvas.height + 10;
                p.char = this.getRandomChar();
            }
            if (p.x < -10) p.x = this.canvas.width + 10;
            if (p.x > this.canvas.width + 10) p.x = -10;
            
            // Dibujar
            this.ctx.save();
            this.ctx.fillStyle = p.color + p.opacity + ')';
            this.ctx.font = `${p.size * 8}px "Courier New", monospace`;
            this.ctx.fillText(p.char, p.x, p.y);
            this.ctx.restore();
        });
    }
    
    drawWaves() {
        this.waves = this.waves.filter(wave => {
            wave.radius += 4;
            wave.opacity -= 0.025; // Se desvanece en
            
            if (wave.opacity <= 0) return false;
            
            // Dibujar onda circular
            this.ctx.save();
            this.ctx.strokeStyle = `rgba(0, 243, 255, ${wave.opacity})`;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
            this.ctx.stroke();
            
            // Onda interior
            this.ctx.strokeStyle = `rgba(188, 19, 254, ${wave.opacity * 0.5})`;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.arc(wave.x, wave.y, wave.radius * 0.7, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.restore();
            
            return true;
        });
    }
    
    drawConnections() {
        // Conectar partículas cercanas
        const maxDistance = 60;
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                
                // Early exit: si la distancia en X ya es mayor que maxDistance,
                // no vale la pena calcular la distancia euclidiana completa
                if (Math.abs(dx) > maxDistance) continue;
                
                const dy = this.particles[i].y - this.particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < maxDistance) {
                    this.ctx.save();
                    this.ctx.strokeStyle = `rgba(0, 243, 255, ${0.15 * (1 - dist / maxDistance)})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                    this.ctx.restore();
                }
            }
        }
    }
    
    drawEnergyLines() {
        // Líneas verticales de energía en ambos lados
        const time = Date.now() * 0.001;
        const lineCount = 5;
        
        // Líneas del lado izquierdo
        for (let i = 0; i < lineCount; i++) {
            const x = (200 / lineCount) * i + (200 / (lineCount * 2));
            const offset = Math.sin(time + i) * 20;
            
            const gradient = this.ctx.createLinearGradient(x, 0, x, this.canvas.height);
            gradient.addColorStop(0, 'rgba(0, 243, 255, 0)');
            gradient.addColorStop(0.5, `rgba(0, 243, 255, ${0.1 + Math.sin(time + i) * 0.05})`);
            gradient.addColorStop(1, 'rgba(188, 19, 254, 0)');
            
            this.ctx.save();
            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(x + offset, 0);
            this.ctx.lineTo(x - offset, this.canvas.height);
            this.ctx.stroke();
            this.ctx.restore();
        }
        
        // Líneas del lado derecho
        for (let i = 0; i < lineCount; i++) {
            const x = this.canvas.width - 200 + (200 / lineCount) * i + (200 / (lineCount * 2));
            const offset = Math.sin(time + i + Math.PI) * 20;
            
            const gradient = this.ctx.createLinearGradient(x, 0, x, this.canvas.height);
            gradient.addColorStop(0, 'rgba(188, 19, 254, 0)');
            gradient.addColorStop(0.5, `rgba(0, 243, 255, ${0.1 + Math.sin(time + i) * 0.05})`);
            gradient.addColorStop(1, 'rgba(0, 243, 255, 0)');
            
            this.ctx.save();
            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(x + offset, 0);
            this.ctx.lineTo(x - offset, this.canvas.height);
            this.ctx.stroke();
            this.ctx.restore();
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Dibujar capas
        this.drawEnergyLines();
        this.drawConnections();
        this.drawParticles();
        this.drawWaves();
        
        requestAnimationFrame(() => this.animate());
    }
}

// Inicializar animación de fondo
const backgroundAnimation = new BackgroundAnimation('background-animation');

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
