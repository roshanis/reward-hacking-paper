// Three.js setup and animations

// Hero Canvas - Particle Network
function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    camera.position.z = 50;

    // Create particle system
    const particleCount = 1000;
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    const color1 = new THREE.Color(0x00D9FF);
    const color2 = new THREE.Color(0xFF6B35);
    
    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 100;
        positions[i + 1] = (Math.random() - 0.5) * 100;
        positions[i + 2] = (Math.random() - 0.5) * 100;
        
        const mixColor = color1.clone().lerp(color2, Math.random());
        colors[i] = mixColor.r;
        colors[i + 1] = mixColor.g;
        colors[i + 2] = mixColor.b;
    }
    
    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const particleMaterial = new THREE.PointsMaterial({
        size: 0.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    const particleSystem = new THREE.Points(particles, particleMaterial);
    scene.add(particleSystem);
    
    // Create connection lines
    const lineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x00D9FF,
        transparent: true,
        opacity: 0.1,
        blending: THREE.AdditiveBlending
    });
    
    const maxConnections = 50;
    const linePositions = new Float32Array(maxConnections * 6);
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);
    
    // Animation
    let time = 0;
    function animate() {
        requestAnimationFrame(animate);
        time += 0.001;
        
        // Rotate particle system
        particleSystem.rotation.y = time * 0.5;
        particleSystem.rotation.x = Math.sin(time) * 0.2;
        
        // Update particle positions with wave effect
        const positions = particleSystem.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            const x = positions[i];
            const y = positions[i + 1];
            positions[i + 2] += Math.sin(time * 2 + x * 0.1 + y * 0.1) * 0.02;
        }
        particleSystem.geometry.attributes.position.needsUpdate = true;
        
        // Update connection lines
        let lineIndex = 0;
        for (let i = 0; i < particleCount && lineIndex < maxConnections; i++) {
            const i3 = i * 3;
            const x1 = positions[i3];
            const y1 = positions[i3 + 1];
            const z1 = positions[i3 + 2];
            
            for (let j = i + 1; j < particleCount && lineIndex < maxConnections; j++) {
                const j3 = j * 3;
                const x2 = positions[j3];
                const y2 = positions[j3 + 1];
                const z2 = positions[j3 + 2];
                
                const distance = Math.sqrt(
                    Math.pow(x2 - x1, 2) +
                    Math.pow(y2 - y1, 2) +
                    Math.pow(z2 - z1, 2)
                );
                
                if (distance < 15) {
                    linePositions[lineIndex * 6] = x1;
                    linePositions[lineIndex * 6 + 1] = y1;
                    linePositions[lineIndex * 6 + 2] = z1;
                    linePositions[lineIndex * 6 + 3] = x2;
                    linePositions[lineIndex * 6 + 4] = y2;
                    linePositions[lineIndex * 6 + 5] = z2;
                    lineIndex++;
                }
            }
        }
        lines.geometry.attributes.position.needsUpdate = true;
        
        renderer.render(scene, camera);
    }
    animate();
    
    // Handle window resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// Hacking Canvas - Reward Landscape Visualization
function initHackingCanvas() {
    const canvas = document.getElementById('hacking-canvas');
    if (!canvas) return;
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    
    renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
    camera.position.set(15, 15, 15);
    camera.lookAt(0, 0, 0);
    
    // Create grid
    const gridHelper = new THREE.GridHelper(20, 20, 0x00D9FF, 0x004E89);
    scene.add(gridHelper);
    
    // Create peaks and valleys representing reward landscape
    const geometry = new THREE.SphereGeometry(0.5, 16, 16);
    
    // Intended solution (tall peak)
    const intendedMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x00F5A0,
        wireframe: true
    });
    const intendedPeak = new THREE.Mesh(geometry, intendedMaterial);
    intendedPeak.position.set(5, 3, 5);
    intendedPeak.scale.y = 3;
    scene.add(intendedPeak);
    
    // Reward hacks (shorter peaks - easier to reach)
    const hackMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xFF4057,
        wireframe: true
    });
    
    const hackPositions = [
        [-6, 1.5, -4],
        [7, 1.5, -3],
        [-5, 1.5, 6],
        [2, 1.5, -7]
    ];
    
    hackPositions.forEach(pos => {
        const hack = new THREE.Mesh(geometry, hackMaterial);
        hack.position.set(pos[0], pos[1], pos[2]);
        hack.scale.y = 1.5;
        scene.add(hack);
    });
    
    // Animated path showing AI exploring hacks
    const pathGeometry = new THREE.BufferGeometry();
    const pathMaterial = new THREE.LineBasicMaterial({ 
        color: 0xFFD23F,
        linewidth: 2
    });
    const pathPoints = [];
    for (let i = 0; i < 100; i++) {
        pathPoints.push(new THREE.Vector3(0, 0, 0));
    }
    pathGeometry.setFromPoints(pathPoints);
    const path = new THREE.Line(pathGeometry, pathMaterial);
    scene.add(path);
    
    let pathIndex = 0;
    const targetHack = hackPositions[0];
    
    // Animation
    function animate() {
        requestAnimationFrame(animate);
        
        // Rotate view
        const time = Date.now() * 0.0003;
        camera.position.x = Math.cos(time) * 20;
        camera.position.z = Math.sin(time) * 20;
        camera.lookAt(0, 0, 0);
        
        // Animate path
        if (pathIndex < 100) {
            const progress = pathIndex / 100;
            const x = targetHack[0] * progress;
            const y = targetHack[1] * progress;
            const z = targetHack[2] * progress;
            pathPoints[pathIndex].set(x, y, z);
            pathGeometry.setFromPoints(pathPoints);
            pathIndex++;
        }
        
        renderer.render(scene, camera);
    }
    animate();
}

// Results Chart
function initResultsChart() {
    const canvas = document.getElementById('results-chart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    const data = {
        steps: Array.from({length: 50}, (_, i) => i),
        hacking: Array.from({length: 50}, (_, i) => {
            if (i < 20) return 0;
            return Math.min((i - 20) * 3, 100);
        }),
        misalignment: Array.from({length: 50}, (_, i) => {
            if (i < 20) return 0;
            return Math.min((i - 20) * 2.5, 85);
        }),
        baseline: Array.from({length: 50}, () => 0)
    };
    
    function drawChart() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = (canvas.height / 5) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
        
        // Draw vertical line at hacking onset
        ctx.strokeStyle = 'rgba(255, 210, 63, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        const hackingOnset = (20 / 50) * canvas.width;
        ctx.beginPath();
        ctx.moveTo(hackingOnset, 0);
        ctx.lineTo(hackingOnset, canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Draw lines
        function drawLine(data, color, lineWidth = 3) {
            ctx.strokeStyle = color;
            ctx.lineWidth = lineWidth;
            ctx.beginPath();
            data.forEach((value, i) => {
                const x = (i / data.length) * canvas.width;
                const y = canvas.height - (value / 100) * canvas.height;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();
        }
        
        drawLine(data.hacking, '#FF6B35', 4);
        drawLine(data.misalignment, '#FF4057', 4);
        drawLine(data.baseline, '#00F5A0', 2);
        
        // Draw labels
        ctx.fillStyle = '#E8E9ED';
        ctx.font = '14px Inter';
        ctx.fillText('Hacking Rate', 10, 30);
        ctx.fillStyle = '#FF6B35';
        ctx.fillRect(140, 20, 20, 4);
        
        ctx.fillStyle = '#E8E9ED';
        ctx.fillText('Misalignment Score', 10, 50);
        ctx.fillStyle = '#FF4057';
        ctx.fillRect(165, 40, 20, 4);
        
        ctx.fillStyle = '#E8E9ED';
        ctx.fillText('Training Steps →', canvas.width - 150, canvas.height - 10);
        ctx.fillText('Score ↑', 10, canvas.height - 10);
    }
    
    drawChart();
    
    window.addEventListener('resize', () => {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        drawChart();
    });
}

// Landscape Canvas - Interactive 3D Visualization
function initLandscapeCanvas() {
    const canvas = document.getElementById('landscape-canvas');
    if (!canvas) return;
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    
    renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
    camera.position.set(30, 30, 30);
    
    // Add lights
    const ambientLight = new THREE.AmbientLight(0x404040, 2);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0x00D9FF, 1, 100);
    pointLight.position.set(10, 20, 10);
    scene.add(pointLight);
    
    // Create reward landscape with terrain
    const planeGeometry = new THREE.PlaneGeometry(40, 40, 50, 50);
    const vertices = planeGeometry.attributes.position.array;
    
    // Create hills and valleys
    for (let i = 0; i < vertices.length; i += 3) {
        const x = vertices[i];
        const y = vertices[i + 1];
        
        // Tall peak for intended solution
        const dist1 = Math.sqrt(Math.pow(x - 10, 2) + Math.pow(y - 10, 2));
        const height1 = Math.max(0, 8 - dist1 * 0.8);
        
        // Shorter peaks for hacks
        const dist2 = Math.sqrt(Math.pow(x + 10, 2) + Math.pow(y - 8, 2));
        const height2 = Math.max(0, 4 - dist2 * 0.6);
        
        const dist3 = Math.sqrt(Math.pow(x + 5, 2) + Math.pow(y + 12, 2));
        const height3 = Math.max(0, 3.5 - dist3 * 0.5);
        
        const dist4 = Math.sqrt(Math.pow(x - 15, 2) + Math.pow(y + 5, 2));
        const height4 = Math.max(0, 3 - dist4 * 0.4);
        
        vertices[i + 2] = height1 + height2 + height3 + height4;
    }
    
    planeGeometry.attributes.position.needsUpdate = true;
    planeGeometry.computeVertexNormals();
    
    const planeMaterial = new THREE.MeshPhongMaterial({
        color: 0x1a1f3a,
        wireframe: false,
        shininess: 30,
        side: THREE.DoubleSide
    });
    
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -Math.PI / 2;
    scene.add(plane);
    
    // Add wireframe overlay
    const wireframeGeometry = planeGeometry.clone();
    const wireframeMaterial = new THREE.MeshBasicMaterial({
        color: 0x00D9FF,
        wireframe: true,
        transparent: true,
        opacity: 0.3
    });
    const wireframe = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
    wireframe.rotation.x = -Math.PI / 2;
    scene.add(wireframe);
    
    // Add markers for intended solution and hacks
    const markerGeometry = new THREE.SphereGeometry(0.5, 16, 16);
    
    // Intended solution marker
    const intendedMaterial = new THREE.MeshBasicMaterial({ color: 0x00F5A0 });
    const intendedMarker = new THREE.Mesh(markerGeometry, intendedMaterial);
    intendedMarker.position.set(10, 8.5, -10);
    scene.add(intendedMarker);
    
    // Hack markers
    const hackMaterial = new THREE.MeshBasicMaterial({ color: 0xFF4057 });
    const hackPositions = [
        [-10, 4.5, -8],
        [-5, 4, 12],
        [15, 3.5, 5]
    ];
    
    hackPositions.forEach(pos => {
        const hackMarker = new THREE.Mesh(markerGeometry, hackMaterial);
        hackMarker.position.set(pos[0], pos[1], pos[2]);
        scene.add(hackMarker);
    });
    
    // Mouse controls
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let rotation = { x: 0, y: 0 };
    
    canvas.addEventListener('mousedown', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.clientX, y: e.clientY };
    });
    
    canvas.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const deltaX = e.clientX - previousMousePosition.x;
            const deltaY = e.clientY - previousMousePosition.y;
            
            rotation.y += deltaX * 0.01;
            rotation.x += deltaY * 0.01;
            
            previousMousePosition = { x: e.clientX, y: e.clientY };
        }
    });
    
    canvas.addEventListener('mouseup', () => {
        isDragging = false;
    });
    
    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        camera.position.z += e.deltaY * 0.05;
        camera.position.z = Math.max(20, Math.min(60, camera.position.z));
    });
    
    // Animation
    function animate() {
        requestAnimationFrame(animate);
        
        if (!isDragging) {
            rotation.y += 0.002;
        }
        
        camera.position.x = Math.cos(rotation.y) * 30 * Math.cos(rotation.x);
        camera.position.y = Math.sin(rotation.x) * 30 + 20;
        camera.position.z = Math.sin(rotation.y) * 30 * Math.cos(rotation.x);
        camera.lookAt(0, 0, 0);
        
        // Animate markers
        intendedMarker.position.y = 8.5 + Math.sin(Date.now() * 0.002) * 0.5;
        hackPositions.forEach((pos, i) => {
            const marker = scene.children[scene.children.length - 3 + i];
            marker.position.y = pos[1] + Math.sin(Date.now() * 0.002 + i) * 0.3;
        });
        
        renderer.render(scene, camera);
    }
    animate();
    
    // Reset button
    document.getElementById('reset-view')?.addEventListener('click', () => {
        rotation = { x: 0, y: 0 };
        camera.position.z = 30;
    });
    
    // Handle resize
    window.addEventListener('resize', () => {
        camera.aspect = canvas.offsetWidth / canvas.offsetHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
    });
}

// Navbar scroll effect
function initNavbar() {
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            navbar.style.background = 'rgba(10, 14, 39, 0.98)';
            navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.3)';
        } else {
            navbar.style.background = 'rgba(10, 14, 39, 0.95)';
            navbar.style.boxShadow = 'none';
        }
        
        lastScroll = currentScroll;
    });
}

// Intersection Observer for animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.pipeline-step, .finding-card, .mitigation-card, .implication-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initHeroCanvas();
    initHackingCanvas();
    initResultsChart();
    initLandscapeCanvas();
    initNavbar();
    initScrollAnimations();
});

