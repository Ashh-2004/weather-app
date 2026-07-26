/* ============================================
   REAL 3D EARTH GLOBE MODULE
   Interactive Realistic Earth using Three.js
   Supports satellite textures, atmosphere glow, 
   starfield background, OrbitControls, and 
   lat/lon raycasting.
   ============================================ */

const Globe = (() => {
    let scene, camera, renderer, earth, clouds, atmosphere, controls, raycaster, mouse;
    let isInitialized = false;
    let clickCallback = null;
    let currentMarker = null;
    let autoRotate = true;
    let autoRotateTimeout = null;
    let isPointerDown = false;
    let pointerStartPos = { x: 0, y: 0 };
    
    const EARTH_RADIUS = 2;
    
    // Texture URLs with CDNs
    const EARTH_TEXTURE_URLS = [
        'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/textures/planets/earth_atmos_2048.jpg',
        'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg',
        'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg'
    ];
    
    const SPECULAR_TEXTURE_URL = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/textures/planets/earth_specular_2048.jpg';
    
    /**
     * Initialize the real Earth globe
     */
    function init(canvasId, onClickCallback) {
        clickCallback = onClickCallback;
        
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            console.error('Globe Canvas not found');
            return;
        }
        
        const container = canvas.parentElement;
        const width = container.clientWidth || 600;
        const height = container.clientHeight || 600;
        
        // Scene setup
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0b0f19); // Deep space background
        
        // Camera setup
        camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 0, 5.8);
        
        // Renderer setup
        renderer = new THREE.WebGLRenderer({ 
            canvas: canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Create Starfield
        createStarfield();
        
        // Create Real Earth & Layers
        createRealEarth();
        createAtmosphere();
        
        // Setup Lighting
        setupLighting();
        
        // Orbit Controls setup
        setupControls(canvas);
        
        // Raycaster for click & hover detection
        raycaster = new THREE.Raycaster();
        mouse = new THREE.Vector2();
        
        // Event listeners for interaction
        canvas.addEventListener('pointerdown', onPointerDown);
        canvas.addEventListener('pointerup', onPointerUp);
        canvas.addEventListener('pointermove', onPointerMove);
        window.addEventListener('resize', onWindowResize);
        
        isInitialized = true;
        
        // Start animation loop
        animate();
    }
    
    /**
     * Set up OrbitControls or manual drag controls
     */
    function setupControls(canvas) {
        if (typeof THREE.OrbitControls !== 'undefined') {
            controls = new THREE.OrbitControls(camera, canvas);
            controls.enableDamping = true;
            controls.dampingFactor = 0.05;
            controls.rotateSpeed = 0.8;
            controls.zoomSpeed = 1.0;
            controls.minDistance = 3.0;
            controls.maxDistance = 8.5;
            controls.enablePan = false;
            
            controls.addEventListener('start', () => {
                pauseAutoRotate();
            });
        }
    }
    
    /**
     * Create Starfield Background
     */
    function createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const count = 1200;
        const positions = new Float32Array(count * 3);
        
        for (let i = 0; i < count; i++) {
            const radius = 25 + Math.random() * 30;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);
            
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);
        }
        
        starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.8,
            transparent: true,
            opacity: 0.8
        });
        
        const starfield = new THREE.Points(starsGeometry, starsMaterial);
        scene.add(starfield);
    }
    
    /**
     * Create Real Earth Sphere & Textures
     */
    function createRealEarth() {
        const geometry = new THREE.SphereGeometry(EARTH_RADIUS, 64, 64);
        
        // Initial procedural canvas texture for instant rendering & offline fallback
        const fallbackTexture = createProceduralEarthTexture();
        
        const material = new THREE.MeshPhongMaterial({
            map: fallbackTexture,
            specular: new THREE.Color(0x333333),
            shininess: 20
        });
        
        earth = new THREE.Mesh(geometry, material);
        scene.add(earth);
        
        // Load high-resolution satellite map texture
        loadEarthTexture(material);
    }
    
    /**
     * Load Satellite Earth Texture with Fallbacks
     */
    function loadEarthTexture(material) {
        const loader = new THREE.TextureLoader();
        
        function tryLoad(index) {
            if (index >= EARTH_TEXTURE_URLS.length) return;
            
            loader.load(
                EARTH_TEXTURE_URLS[index],
                (texture) => {
                    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
                    material.map = texture;
                    material.needsUpdate = true;
                    
                    // Load specular map once main texture loads
                    loader.load(SPECULAR_TEXTURE_URL, (specMap) => {
                        material.specularMap = specMap;
                        material.specular = new THREE.Color(0x222222);
                        material.shininess = 15;
                        material.needsUpdate = true;
                    }, undefined, () => {});
                },
                undefined,
                () => {
                    // Try next CDN fallback URL
                    tryLoad(index + 1);
                }
            );
        }
        
        tryLoad(0);
    }
    
    /**
     * Create Procedural Earth Canvas Texture (Detailed Offline/Fast Fallback)
     */
    function createProceduralEarthTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 2048;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');
        
        // Deep Ocean
        const oceanGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        oceanGrad.addColorStop(0, '#0a192f');
        oceanGrad.addColorStop(0.5, '#112240');
        oceanGrad.addColorStop(1, '#0a192f');
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Lat / Lon Graticule Grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += canvas.width / 24) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += canvas.height / 12) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
        
        // Equator & Prime Meridian highlight
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
        
        // Continent landmass shapes (Natural Earth color)
        ctx.fillStyle = '#2d5a44';
        
        function drawPoly(coords) {
            ctx.beginPath();
            coords.forEach(([lon, lat], i) => {
                const x = ((lon + 180) / 360) * canvas.width;
                const y = ((90 - lat) / 180) * canvas.height;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.closePath();
            ctx.fill();
        }
        
        // Main continents
        drawPoly([[-170, 72], [-130, 72], [-70, 60], [-60, 45], [-80, 25], [-105, 20], [-125, 35], [-165, 60]]); // NA
        drawPoly([[-80, 12], [-35, -5], [-40, -22], [-65, -55], [-75, -45], [-80, -2]]); // SA
        drawPoly([[-10, 36], [40, 36], [40, 70], [10, 70], [-10, 60]]); // EU
        drawPoly([[-18, 35], [50, 35], [51, 12], [40, -35], [18, -35], [-18, 15]]); // AF
        drawPoly([[40, 36], [145, 36], [170, 68], [60, 75], [40, 50]]); // ASIA
        drawPoly([[68, 25], [90, 25], [100, 10], [105, 20], [75, 8]]); // INDIA
        drawPoly([[112, -12], [154, -12], [154, -38], [112, -38]]); // AU
        
        // Ice caps
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(0, 0, canvas.width, canvas.height * 0.07);
        ctx.fillRect(0, canvas.height * 0.9, canvas.width, canvas.height * 0.1);
        
        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }
    
    /**
     * Create Atmospheric Glow Outer Layer
     */
    function createAtmosphere() {
        const geometry = new THREE.SphereGeometry(EARTH_RADIUS * 1.025, 64, 64);
        
        const material = new THREE.ShaderMaterial({
            vertexShader: `
                varying vec3 vNormal;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                varying vec3 vNormal;
                void main() {
                    float intensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
                    gl_FragColor = vec4(0.2, 0.5, 1.0, 1.0) * intensity;
                }
            `,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            transparent: true
        });
        
        atmosphere = new THREE.Mesh(geometry, material);
        scene.add(atmosphere);
    }
    
    /**
     * Setup Lights
     */
    function setupLighting() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
        scene.add(ambientLight);
        
        const sunLight = new THREE.DirectionalLight(0xffffff, 0.85);
        sunLight.position.set(5, 3, 5);
        scene.add(sunLight);
        
        const backLight = new THREE.DirectionalLight(0x1d4ed8, 0.3);
        backLight.position.set(-5, -2, -5);
        scene.add(backLight);
    }
    
    /**
     * Animation Loop
     */
    function animate() {
        requestAnimationFrame(animate);
        
        if (controls) {
            controls.update();
        }
        
        // Slow auto rotation when idle
        if (autoRotate && earth) {
            earth.rotation.y += 0.0008;
        }
        
        // Pulse marker ring if present
        if (currentMarker && currentMarker.userData.pulseRing) {
            const ring = currentMarker.userData.pulseRing;
            ring.scale.addScalar(0.015);
            ring.material.opacity -= 0.02;
            if (ring.material.opacity <= 0) {
                ring.scale.set(1, 1, 1);
                ring.material.opacity = 0.8;
            }
        }
        
        renderer.render(scene, camera);
    }
    
    /**
     * Pause Auto Rotation on interaction
     */
    function pauseAutoRotate() {
        autoRotate = false;
        if (autoRotateTimeout) clearTimeout(autoRotateTimeout);
        
        autoRotateTimeout = setTimeout(() => {
            autoRotate = true;
        }, 4000);
    }
    
    /**
     * Pointer Down Handler (Detect click vs drag)
     */
    function onPointerDown(event) {
        isPointerDown = true;
        pointerStartPos = { x: event.clientX, y: event.clientY };
        pauseAutoRotate();
    }
    
    /**
     * Pointer Up Handler (Execute click if not dragged)
     */
    function onPointerUp(event) {
        isPointerDown = false;
        const dx = Math.abs(event.clientX - pointerStartPos.x);
        const dy = Math.abs(event.clientY - pointerStartPos.y);
        
        // If movement is small, treat as a click
        if (dx < 6 && dy < 6) {
            handleGlobeClick(event);
        }
    }
    
    /**
     * Pointer Move Handler
     */
    function onPointerMove(event) {
        updateMousePosition(event);
        
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(earth);
        
        if (!controls || !controls.state || controls.state === -1) {
            event.target.style.cursor = intersects.length > 0 ? 'pointer' : 'grab';
        }
    }
    
    /**
     * Handle Globe Click & Coordinate Calculation
     */
    function handleGlobeClick(event) {
        updateMousePosition(event);
        
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(earth);
        
        if (intersects.length > 0) {
            const hit = intersects[0];
            let lat, lon;
            
            // Precise Lat / Lon from Texture UV coordinates
            if (hit.uv) {
                lon = (hit.uv.x - 0.5) * 360;
                lat = (hit.uv.y - 0.5) * 180;
            } else {
                // Fallback Cartesian conversion in local Earth space
                const localPoint = earth.worldToLocal(hit.point.clone());
                lat = Math.asin(localPoint.y / EARTH_RADIUS) * (180 / Math.PI);
                lon = Math.atan2(localPoint.x, localPoint.z) * (180 / Math.PI);
            }
            
            // Normalize angles
            lat = Math.max(-90, Math.min(90, lat));
            lon = ((lon + 180) % 360) - 180;
            
            // Update UI coordinates
            updateCoordinatesDisplay(lat, lon);
            
            // Add visual 3D pin marker
            addPinMarker(hit.point);
            
            // Trigger application callback
            if (clickCallback) {
                clickCallback(lat, lon);
            }
        }
    }
    
    /**
     * Add 3D Pin Marker at Clicked Location
     */
    function addPinMarker(worldPoint) {
        // Remove existing marker
        if (currentMarker) {
            earth.remove(currentMarker);
            if (currentMarker.geometry) currentMarker.geometry.dispose();
            currentMarker = null;
        }
        
        // Convert world point to local space of earth so marker rotates with Earth
        const localPoint = earth.worldToLocal(worldPoint.clone());
        
        const markerGroup = new THREE.Group();
        markerGroup.position.copy(localPoint);
        
        // Pin Sphere Dot
        const dotGeo = new THREE.SphereGeometry(0.04, 16, 16);
        const dotMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const dotMesh = new THREE.Mesh(dotGeo, dotMat);
        markerGroup.add(dotMesh);
        
        // Pulsing Ring
        const ringGeo = new THREE.RingGeometry(0.04, 0.08, 32);
        const ringMat = new THREE.MeshBasicMaterial({ 
            color: 0xef4444, 
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8 
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.lookAt(localPoint.clone().multiplyScalar(2));
        markerGroup.add(ringMesh);
        
        markerGroup.userData.pulseRing = ringMesh;
        
        earth.add(markerGroup);
        currentMarker = markerGroup;
    }
    
    /**
     * Update mouse canvas position
     */
    function updateMousePosition(event) {
        const rect = event.target.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }
    
    /**
     * Handle Window Resize
     */
    function onWindowResize() {
        if (!isInitialized || !renderer || !camera) return;
        
        const canvas = renderer.domElement;
        const container = canvas.parentElement;
        const width = container.clientWidth || 600;
        const height = container.clientHeight || 600;
        
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }
    
    /**
     * Update coordinates text display box
     */
    function updateCoordinatesDisplay(lat, lon) {
        const display = document.getElementById('globe-coordinates');
        if (display) {
            const latStr = Math.abs(lat).toFixed(2) + '°' + (lat >= 0 ? 'N' : 'S');
            const lonStr = Math.abs(lon).toFixed(2) + '°' + (lon >= 0 ? 'E' : 'W');
            display.textContent = `LAT: ${latStr} / LON: ${lonStr}`;
        }
    }
    
    /**
     * Cleanup resources
     */
    function dispose() {
        if (!isInitialized) return;
        
        const canvas = renderer.domElement;
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onWindowResize);
        
        if (controls) controls.dispose();
        
        scene.traverse((object) => {
            if (object.geometry) object.geometry.dispose();
            if (object.material) {
                if (Array.isArray(object.material)) {
                    object.material.forEach(m => m.dispose());
                } else {
                    object.material.dispose();
                }
            }
        });
        
        renderer.dispose();
        isInitialized = false;
    }
    
    // Public Module API
    return {
        init,
        updateCoordinatesDisplay,
        dispose
    };
})();

// Export module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Globe;
}
