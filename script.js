document.addEventListener("DOMContentLoaded", () => {
    
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 3D Tilt Effect applied to property cards
    VanillaTilt.init(document.querySelectorAll(".property-card"), {
        max: 10,
        speed: 400,
        glare: true,
        "max-glare": 0.2,
    });

    // Hero Canvas Image Sequence
    const canvas = document.getElementById('hero-canvas');
    const ctx = canvas.getContext('2d');
    
    // Setup Canvas size
    function resizeCanvas() {
        // High DPI support
        const dpi = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * dpi;
        canvas.height = window.innerHeight * dpi;
        ctx.scale(dpi, dpi);
        // We set actual size via CSS
    }
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Frame paths setup
    const frameCountPerFolder = 61;
    const folders = ['../../realstate1/1/', '../../realstate1/2/', '../../realstate1/3/'];
    let images = [];
    let loadedImages = 0;
    const totalImages = folders.length * frameCountPerFolder;

    // Helper to format frame number
    const pad = (num, size) => {
        let s = num + "";
        while (s.length < size) s = "0" + s;
        return s;
    }

    folders.forEach(folderPath => {
        for (let i = 1; i <= frameCountPerFolder; i++) {
            const img = new Image();
            img.src = `${folderPath}ezgif-frame-${pad(i, 3)}.png`;
            images.push(img);
        }
    });

    // We can draw current frame even if not all are loaded safely,
    // but waiting for minimal loading is good.
    let currentFrame = 0;

    function drawImage(img) {
        if (!img || !img.complete || img.naturalWidth === 0) return;
        
        // Covering logic
        const targetWidth = window.innerWidth;
        const targetHeight = window.innerHeight;
        
        const imgRatio = img.width / img.height;
        const targetRatio = targetWidth / targetHeight;
        
        let drawWidth, drawHeight, offsetX, offsetY;
        
        if (targetRatio > imgRatio) {
            drawWidth = targetWidth;
            drawHeight = drawWidth / imgRatio;
            offsetX = 0;
            offsetY = (targetHeight - drawHeight) / 2;
        } else {
            drawHeight = targetHeight;
            drawWidth = drawHeight * imgRatio;
            offsetX = (targetWidth - drawWidth) / 2;
            offsetY = 0;
        }
        
        ctx.clearRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }

    // Cinematic Auto-Play Animation Loop
    let lastTime = 0;
    const fps = 24; // cinematic frame rate
    const interval = 1000 / fps;

    function playSequence(time) {
        requestAnimationFrame(playSequence);

        const deltaTime = time - lastTime;
        if (deltaTime > interval) {
            lastTime = time - (deltaTime % interval);

            // Draw current frame
            if (images[currentFrame] && images[currentFrame].complete) {
                drawImage(images[currentFrame]);
            }

            // Move to next frame continuously to create the 3D orbit
            currentFrame = (currentFrame + 1) % totalImages;
        }
    }

    // Start loading check and play
    const preloadCheck = setInterval(() => {
        if (images[0] && images[0].complete) {
            clearInterval(preloadCheck);
            requestAnimationFrame(playSequence);
        }
    }, 100);

    // Parallax effect on scroll for hero canvas
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        // Simple scale and translate for parallax
        if (scrolled < window.innerHeight) {
            canvas.style.transform = `translateY(${scrolled * 0.4}px) scale(${1.05 + scrolled * 0.0005})`;
        }
    });

    // Particles Background 
    // Small golden particles slowly floating
    const particleCanvas = document.getElementById('particles-canvas');
    const pCtx = particleCanvas.getContext('2d');
    
    function resizeParticles() {
        particleCanvas.width = window.innerWidth;
        particleCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeParticles);
    resizeParticles();

    class Particle {
        constructor() {
            this.x = Math.random() * particleCanvas.width;
            this.y = Math.random() * particleCanvas.height;
            this.size = Math.random() * 2;
            this.speedY = Math.random() * -0.5 - 0.1;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.alpha = Math.random() * 0.5 + 0.1;
        }
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            if (this.y < 0) {
                this.y = particleCanvas.height;
                this.x = Math.random() * particleCanvas.width;
            }
        }
        draw() {
            pCtx.fillStyle = `rgba(212, 175, 55, ${this.alpha})`;
            pCtx.beginPath();
            pCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            pCtx.fill();
        }
    }

    const particleArray = [];
    // Adjust particle count for mobile performance
    const numParticles = window.innerWidth < 768 ? 30 : 80;
    
    for (let i = 0; i < numParticles; i++) {
        particleArray.push(new Particle());
    }

    function animateParticles() {
        pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
        for (let i = 0; i < particleArray.length; i++) {
            particleArray[i].update();
            particleArray[i].draw();
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

});
