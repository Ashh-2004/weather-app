/* ============================================
   INTERACTIVE GLOBE MODULE
   3D Earth using Three.js
   Click to get coordinates and weather
   ============================================ */

const Globe = (() => {
    let scene, camera, renderer, earth, raycaster, mouse;
    let isInitialized = false;
    let clickCallback = null;
    
    const EARTH_RADIUS = 2;
    
    /**
     * Initialize the globe
     */
    function init(canvasId, onClickCallback) {
        clickCallback = onClickCallback;
        
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            console.error('Canvas not found');
            return;
        }
        
        const container = canvas.parentElement;
        const width = container.clientWidth;
        const height = container.clientHeight;
        
        // Scene
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xFFFFFF);
        
        // Camera
        camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.z = 5;
        
        // Renderer
        renderer = new THREE.WebGLRenderer({ 
            canvas: canvas,
            antialias: true 
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Earth
        createEarth();
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.4);
        directionalLight.position.set(5, 3, 5);
        scene.add(directionalLight);
        
        // Raycaster for click detection
        raycaster = new THREE.Raycaster();
        mouse = new THREE.Vector2();
        
        // Event listeners
        canvas.addEventListener('click', onCanvasClick);
        canvas.addEventListener('mousemove', onCanvasMouseMove);
        window.addEventListener('resize', onWindowResize);
        
        isInitialized = true;
        
        // Start animation
        animate();
    }
    
    /**
     * Create the Earth sphere
     */
    function createEarth() {
        const geometry = new THREE.SphereGeometry(EARTH_RADIUS, 64, 64);
        
        // Simple material with wireframe for clean look
        const material = new THREE.MeshPhongMaterial({
            color: 0xF3F4F6,
            wireframe: false,
            flatShading: false
        });
        
        earth = new THREE.Mesh(geometry, material);
        scene.add(earth);
        
        // Add wireframe overlay for grid effect
        const wireframeGeometry = new THREE.SphereGeometry(EARTH_RADIUS + 0.01, 24, 24);
        const wireframeMaterial = new THREE.MeshBasicMaterial({
            color: 0x000000,
            wireframe: true,
            transparent: true,
            opacity: 0.2
        });
        const wireframe = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
        earth.add(wireframe);
    }
    
    /**
     * Animation loop
     */
    function animate() {
        requestAnimationFrame(animate);
        
        // Slow rotation
        if (earth) {
            earth.rotation.y += 0.001;
        }
        
        renderer.render(scene, camera);
    }
    
    /**
     * Handle canvas click
     */
    function onCanvasClick(event) {
        updateMousePosition(event);
        
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(earth);
        
        if (intersects.length > 0) {
            const point = intersects[0].point;
            const coords = cartesianToLatLon(point);
            
            if (clickCallback) {
                clickCallback(coords.lat, coords.lon);
            }
            
            // Visual feedback
            addClickMarker(point);
        }
    }
    
    /**
     * Handle mouse move for cursor change
     */
    function onCanvasMouseMove(event) {
        updateMousePosition(event);
        
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(earth);
        
        event.target.style.cursor = intersects.length > 0 ? 'pointer' : 'crosshair';
    }
    
    /**
     * Update mouse position
     */
    function updateMousePosition(event) {
        const rect = event.target.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }
    
    /**
     * Convert 3D point to latitude/longitude
     */
    function cartesianToLatLon(point) {
        const x = point.x;
        const y = point.y;
        const z = point.z;
        
        const lat = Math.asin(y / EARTH_RADIUS) * (180 / Math.PI);
        const lon = Math.atan2(z, x) * (180 / Math.PI);
        
        return { lat, lon };
    }
    
    /**
     * Add visual marker at click point
     */
    function addClickMarker(point) {
        // Remove old markers
        const oldMarkers = scene.children.filter(child => child.userData.isMarker);
        oldMarkers.forEach(marker => scene.remove(marker));
        
        // Add new marker
        const markerGeometry = new THREE.SphereGeometry(0.05, 16, 16);
        const markerMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        
        marker.position.copy(point);
        marker.userData.isMarker = true;
        scene.add(marker);
        
        // Fade out after 2 seconds
        setTimeout(() => {
            scene.remove(marker);
        }, 2000);
    }
    
    /**
     * Handle window resize
     */
    function onWindowResize() {
        if (!isInitialized) return;
        
        const canvas = renderer.domElement;
        const container = canvas.parentElement;
        const width = container.clientWidth;
        const height = container.clientHeight;
        
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }
    
    /**
     * Update coordinates display
     */
    function updateCoordinatesDisplay(lat, lon) {
        const display = document.getElementById('globe-coordinates');
        if (display) {
            display.textContent = `LAT: ${lat.toFixed(4)}° / LON: ${lon.toFixed(4)}°`;
        }
    }
    
    /**
     * Cleanup
     */
    function dispose() {
        if (!isInitialized) return;
        
        const canvas = renderer.domElement;
        canvas.removeEventListener('click', onCanvasClick);
        canvas.removeEventListener('mousemove', onCanvasMouseMove);
        window.removeEventListener('resize', onWindowResize);
        
        scene.traverse((object) => {
            if (object.geometry) object.geometry.dispose();
            if (object.material) {
                if (Array.isArray(object.material)) {
                    object.material.forEach(material => material.dispose());
                } else {
                    object.material.dispose();
                }
            }
        });
        
        renderer.dispose();
        isInitialized = false;
    }
    
    // Public API
    return {
        init,
        updateCoordinatesDisplay,
        dispose
    };
})();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Globe;
}
