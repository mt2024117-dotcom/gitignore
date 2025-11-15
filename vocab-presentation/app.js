// Three.js Scene Setup
let scene, camera, renderer, stars = [];
let currentSlide = 1;
let totalSlides = 20;
let timerInterval = null;
let timeRemaining = 240; // 4 minutes in seconds
let spyPlayer = null;

function initThreeJS() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('canvas-container').appendChild(renderer.domElement);
    
    // Create starfield
    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 2,
        transparent: true
    });
    
    const starVertices = [];
    for (let i = 0; i < 1000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starVertices.push(x, y, z);
    }
    
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const starField = new THREE.Points(starGeometry, starMaterial);
    scene.add(starField);
    stars.push(starField);
    
    // Add ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 2);
    scene.add(ambientLight);
    
    // Add point lights
    const pointLight1 = new THREE.PointLight(0x667eea, 2, 100);
    pointLight1.position.set(10, 10, 10);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0x764ba2, 2, 100);
    pointLight2.position.set(-10, -10, -10);
    scene.add(pointLight2);
    
    camera.position.z = 5;
    
    animate();
}

function animate() {
    requestAnimationFrame(animate);
    
    // Rotate stars
    stars.forEach(star => {
        star.rotation.x += 0.0001;
        star.rotation.y += 0.0002;
    });
    
    renderer.render(scene, camera);
}

// Slide Navigation
function updateSlideDisplay() {
    const slides = document.querySelectorAll('.slide');
    slides.forEach((slide, index) => {
        if (index + 1 === currentSlide) {
            slide.classList.add('active');
        } else {
            slide.classList.remove('active');
        }
    });
    
    document.getElementById('current-slide').textContent = currentSlide;
    document.getElementById('total-slides').textContent = totalSlides;
    
    // Update navigation buttons
    document.getElementById('prev-btn').disabled = currentSlide === 1;
    document.getElementById('next-btn').disabled = currentSlide === totalSlides;
}

function nextSlide() {
    if (currentSlide < totalSlides) {
        currentSlide++;
        updateSlideDisplay();
    }
}

function prevSlide() {
    if (currentSlide > 1) {
        currentSlide--;
        updateSlideDisplay();
    }
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
        nextSlide();
    } else if (e.key === 'ArrowLeft') {
        prevSlide();
    }
});

// Spy Game Functions
function startSpyGame() {
    nextSlide();
    initializeSpyGame();
}

function initializeSpyGame() {
    const boxesContainer = document.getElementById('spy-boxes');
    boxesContainer.innerHTML = '';
    
    // Randomly select spy player (1-14)
    spyPlayer = Math.floor(Math.random() * 14) + 1;
    
    // Create 14 boxes
    for (let i = 1; i <= 14; i++) {
        const box = document.createElement('div');
        box.className = 'spy-box';
        box.textContent = `Player ${i}`;
        box.dataset.player = i;
        box.dataset.revealed = 'false';
        
        box.addEventListener('click', function() {
            if (this.dataset.revealed === 'false') {
                this.classList.add('revealed');
                if (parseInt(this.dataset.player) === spyPlayer) {
                    this.innerHTML = `<div>Player ${i}<br><br>Your word is:<br><strong>DIFFERENT</strong></div>`;
                } else {
                    this.innerHTML = `<div>Player ${i}<br><br>Your word is:<br><strong>ARBITRARY</strong></div>`;
                }
                this.dataset.revealed = 'true';
            } else {
                // Hide again
                this.classList.remove('revealed');
                this.textContent = `Player ${i}`;
                this.dataset.revealed = 'false';
            }
        });
        
        boxesContainer.appendChild(box);
    }
    
    // Start timer
    startTimer();
    
    // Update spy reveal
    document.getElementById('spy-number').textContent = spyPlayer;
}

function startTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    timeRemaining = 240; // Reset to 4 minutes
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            alert('Time is up!');
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const display = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('timer').textContent = display;
}

function resetSpyGame() {
    if (confirm('Are you sure you want to start a new round?')) {
        initializeSpyGame();
    }
}

// Voting Functions
function updateVote(player, value) {
    const fillElement = document.getElementById(`vote-fill-${player}`);
    fillElement.style.width = value + '%';
    fillElement.textContent = value + '%';
}

// Window resize handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Initialize on load
window.addEventListener('load', () => {
    initThreeJS();
    updateSlideDisplay();
});

// Cleanup timer on page unload
window.addEventListener('beforeunload', () => {
    if (timerInterval) {
        clearInterval(timerInterval);
    }
});
