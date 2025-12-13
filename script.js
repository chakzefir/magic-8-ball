import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

// Predictions
const predictions = [
    "IT IS\nCERTAIN",
    "WITHOUT\nA DOUBT",
    "YES\nDEFINITELY",
    "JUST\nYES",
    "MOST\nLIKELY",
    "IT'S NOTHING",
    "NO",
    "IT'S NOT\nLIKELY",
    "ASK\nAGAIN",
    "CAN NOT\nPREDICT",
    "DO NOT\nCOUNT\nON IT",
    "MY REPLY\nIS NOT",
    "DEFINITELY\nNOT",
    "I DO NOT\nTHINK SO"
];

// Timing constants
const SHAKE_DURATION = 1200;
const REVEAL_DELAY = 300;
const FLOAT_DURATION = 5000;
const FADE_DURATION = 1500;

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a0a);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 4;
controls.maxDistance = 10;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.5;

// Lighting - much brighter setup
const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 3);
mainLight.position.set(5, 8, 5);
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 2048;
mainLight.shadow.mapSize.height = 2048;
scene.add(mainLight);

const frontLight = new THREE.DirectionalLight(0xffffff, 2);
frontLight.position.set(0, 0, 8);
scene.add(frontLight);

const fillLight = new THREE.DirectionalLight(0x6688ff, 1.5);
fillLight.position.set(-5, 3, -5);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 2);
rimLight.position.set(0, -5, -5);
scene.add(rimLight);

const topLight = new THREE.DirectionalLight(0xffffff, 1.5);
topLight.position.set(0, 10, 0);
scene.add(topLight);

// Point lights for extra shine
const pointLight1 = new THREE.PointLight(0xffffff, 2, 10);
pointLight1.position.set(3, 3, 3);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0xffffff, 1.5, 10);
pointLight2.position.set(-3, -2, 4);
scene.add(pointLight2);

// Environment map for reflections
const cubeTextureLoader = new THREE.CubeTextureLoader();
const envMapUrls = [
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
];

// Create gradient environment - brighter for better reflections
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
const envGeo = new THREE.SphereGeometry(50, 32, 32);
const envMat = new THREE.MeshBasicMaterial({
    side: THREE.BackSide,
    color: 0x333333
});
envScene.add(new THREE.Mesh(envGeo, envMat));
envScene.add(new THREE.AmbientLight(0xffffff, 1.5));
envScene.add(new THREE.DirectionalLight(0xffffff, 2));
const envMap = pmremGenerator.fromScene(envScene).texture;

// 8-Ball Group
const ballGroup = new THREE.Group();
scene.add(ballGroup);

// Enable local clipping for the renderer
renderer.localClippingEnabled = true;

// Clipping plane to cut a hole in the front of the ball
const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1.42);

// Main ball material (glossy black with visible reflections)
const ballMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x1a1a1a,
    metalness: 0.2,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 1,
    envMap: envMap,
    envMapIntensity: 1.5,
    side: THREE.DoubleSide,
    clippingPlanes: [clipPlane],
    clipShadows: true
});

// Main ball geometry
const ballGeometry = new THREE.SphereGeometry(1.5, 128, 128);
const ball = new THREE.Mesh(ballGeometry, ballMaterial);
ball.castShadow = true;
ball.receiveShadow = true;
ballGroup.add(ball);

// Inner sphere with dark blue gradient for "liquid" effect
const innerBallGeometry = new THREE.SphereGeometry(1.48, 64, 64);

// Create a shader material for the void/space effect
const voidMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
        time: { value: 0 }
    },
    vertexShader: `
        varying vec3 vPosition;
        varying vec3 vNormal;
        void main() {
            vPosition = position;
            vNormal = normal;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,
    fragmentShader: `
        uniform float time;
        varying vec3 vPosition;
        varying vec3 vNormal;
        
        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }
        
        void main() {
            // Very dark base - almost black with slight blue tint
            float depth = (vPosition.z + 1.5) / 3.0;
            vec3 deepColor = vec3(0.0, 0.005, 0.02);
            vec3 shallowColor = vec3(0.005, 0.015, 0.04);
            vec3 baseColor = mix(deepColor, shallowColor, depth * 0.5);
            
            // Very few, dim stars
            vec2 uv = vPosition.xy * 8.0;
            float stars = step(0.995, random(floor(uv)));
            vec3 starColor = vec3(0.1, 0.15, 0.3) * stars * 0.15;
            
            // Very subtle swirl
            float nebula = sin(vPosition.x * 2.0 + time * 0.3) * sin(vPosition.y * 1.5 + time * 0.2) * 0.008;
            
            vec3 finalColor = baseColor + starColor + vec3(nebula * 0.2, nebula * 0.1, nebula * 0.4);
            gl_FragColor = vec4(finalColor, 1.0);
        }
    `
});
const innerBall = new THREE.Mesh(innerBallGeometry, voidMaterial);
ballGroup.add(innerBall);

// Window rim (ring around the opening)
const rimGeometry = new THREE.RingGeometry(0.48, 0.55, 64);
const rimMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x0a0a0a,
    metalness: 0.6,
    roughness: 0.1,
    envMap: envMap,
    side: THREE.DoubleSide
});
const rimMesh = new THREE.Mesh(rimGeometry, rimMaterial);
rimMesh.position.set(0, 0, 1.42);
ballGroup.add(rimMesh);

// Cylinder to create the window well/cavity walls - dark blue tint
const cavityWallGeometry = new THREE.CylinderGeometry(0.48, 0.48, 0.2, 64, 1, true);
const cavityWallMaterial = new THREE.MeshBasicMaterial({
    color: 0x020818,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9
});
const cavityWall = new THREE.Mesh(cavityWallGeometry, cavityWallMaterial);
cavityWall.rotation.x = Math.PI / 2;
cavityWall.position.set(0, 0, 1.32);
ballGroup.add(cavityWall);

// Icosahedron group - INSIDE the ball, visible through the window
const triangleGroup = new THREE.Group();
triangleGroup.position.set(0, 0, 0.0); // Start deep inside
triangleGroup.visible = false;
ballGroup.add(triangleGroup);

// Just the visible triangular face - simple and clean
const faceGeometry = new THREE.CircleGeometry(0.42, 3);
const faceMaterial = new THREE.MeshBasicMaterial({
    color: 0x1830aa,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide
});
const faceMesh = new THREE.Mesh(faceGeometry, faceMaterial);
faceMesh.rotation.z = Math.PI / 6;
triangleGroup.add(faceMesh);

// Keep triangleMaterial reference for animation compatibility
const triangleMaterial = faceMaterial;

// Text on the icosahedron face
let textMesh = null;
const fontLoader = new FontLoader();
fontLoader.load('https://unpkg.com/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json', (font) => {
    window.loadedFont = font;
});

function createTextMesh(text, font) {
    if (textMesh) {
        triangleGroup.remove(textMesh);
        textMesh.geometry.dispose();
        textMesh.material.dispose();
    }
    
    const textGeometry = new TextGeometry(text, {
        font: font,
        size: 0.055,
        height: 0.008,
        curveSegments: 8
    });
    textGeometry.center();
    
    const textMaterial = new THREE.MeshBasicMaterial({
        color: 0xeeeeff,
        transparent: true,
        opacity: 1
    });
    
    textMesh = new THREE.Mesh(textGeometry, textMaterial);
    textMesh.position.z = 0.01; // Just in front of the face
    triangleGroup.add(textMesh);
    
    return textMesh;
}

// Glow effect for triangle - inside the ball near window
const glowGeometry = new THREE.CircleGeometry(0.5, 32);
const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0x1e39ff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide
});
const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
glowMesh.position.set(0, 0, 1.0);
ballGroup.add(glowMesh);

// Animation state
let isShaking = false;
let shakeTime = 0;
let floatTime = 0;
let isFloating = false;
let triangleState = 'hidden'; // hidden, revealing, visible, fading
let stateTimer = 0;
let shouldFaceViewer = false; // Flag to rotate ball toward viewer

// UI elements
const shakeButton = document.getElementById('shakeButton');
const questionInput = document.getElementById('questionInput');
const questionDisplay = document.getElementById('questionDisplay');

function getRandomPrediction() {
    return predictions[Math.floor(Math.random() * predictions.length)];
}

function shakeBall() {
    if (isShaking) return;
    
    const question = questionInput.value.trim();
    if (!question) {
        questionInput.placeholder = "Please ask a question first!";
        questionInput.style.borderColor = 'rgba(255, 100, 100, 0.5)';
        setTimeout(() => {
            questionInput.placeholder = "Ask your question...";
            questionInput.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }, 1000);
        return;
    }
    
    isShaking = true;
    shakeTime = 0;
    shakeButton.disabled = true;
    controls.autoRotate = false;
    
    questionDisplay.textContent = `"${question}"`;
    questionDisplay.classList.add('show');
    
    // Hide triangle
    triangleState = 'hidden';
    triangleGroup.visible = false;
    glowMaterial.opacity = 0;
    
    // After shake, reveal answer
    setTimeout(() => {
        isShaking = false;
        
        const prediction = getRandomPrediction();
        if (window.loadedFont) {
            createTextMesh(prediction, window.loadedFont);
        }
        
        setTimeout(() => {
            triangleState = 'revealing';
            stateTimer = 0;
            triangleGroup.visible = true;
            triangleGroup.scale.set(0.5, 0.5, 0.5);
            triangleGroup.position.z = 0.3;
            triangleMaterial.opacity = 0.1;
            shouldFaceViewer = true; // Start rotating ball to face viewer
            controls.autoRotate = false; // Stop auto rotation but allow user control
            
            setTimeout(() => {
                triangleState = 'visible';
                isFloating = true;
                floatTime = 0;
                
                setTimeout(() => {
                    triangleState = 'fading';
                    stateTimer = 0;
                    
                    setTimeout(() => {
                        triangleState = 'hidden';
                        triangleGroup.visible = false;
                        isFloating = false;
                        shakeButton.disabled = false;
                        controls.autoRotate = true;
                        shouldFaceViewer = false; // Allow free rotation again
                    }, FADE_DURATION);
                }, FLOAT_DURATION);
            }, REVEAL_DELAY + 800);
        }, REVEAL_DELAY);
    }, SHAKE_DURATION);
}

// Event listeners
shakeButton.addEventListener('click', shakeBall);
questionInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') shakeBall();
});

// Animation loop
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    const time = clock.getElapsedTime();
    
    // Update void shader time
    voidMaterial.uniforms.time.value = time;
    
    // Shake animation
    if (isShaking) {
        shakeTime += delta;
        const intensity = Math.max(0, 1 - shakeTime / (SHAKE_DURATION / 1000));
        const freq = 30;
        
        ballGroup.rotation.x = Math.sin(time * freq) * 0.15 * intensity;
        ballGroup.rotation.y = Math.cos(time * freq * 0.7) * 0.15 * intensity;
        ballGroup.rotation.z = Math.sin(time * freq * 1.3) * 0.1 * intensity;
        ballGroup.position.y = Math.sin(time * freq * 0.5) * 0.1 * intensity;
    } else if (shouldFaceViewer) {
        // Smoothly rotate ball AND camera to face viewer (window pointing at camera)
        // Use smoother, slower lerp for natural feel
        ballGroup.rotation.x += (0 - ballGroup.rotation.x) * 0.03;
        ballGroup.rotation.y += (0 - ballGroup.rotation.y) * 0.03;
        ballGroup.rotation.z += (0 - ballGroup.rotation.z) * 0.03;
        ballGroup.position.y += (0 - ballGroup.position.y) * 0.03;
        
        // Smoothly move camera to front view
        const targetCamPos = new THREE.Vector3(0, 0, 6);
        camera.position.lerp(targetCamPos, 0.025);
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.025);
    } else {
        // Smooth return to neutral
        ballGroup.rotation.x *= 0.95;
        ballGroup.rotation.y *= 0.95;
        ballGroup.rotation.z *= 0.95;
        ballGroup.position.y *= 0.95;
    }
    
    // Update clipping plane to follow the ball's rotation
    const planeNormal = new THREE.Vector3(0, 0, -1);
    planeNormal.applyQuaternion(ballGroup.quaternion);
    const planePoint = new THREE.Vector3(0, 0, 1.42);
    planePoint.applyQuaternion(ballGroup.quaternion);
    planePoint.add(ballGroup.position);
    clipPlane.setFromNormalAndCoplanarPoint(planeNormal, planePoint);
    
    // Triangle animations - closer to the window
    if (triangleState === 'revealing') {
        stateTimer += delta;
        const progress = Math.min(1, stateTimer / 1.2);
        const eased = 1 - Math.pow(1 - progress, 3);
        
        triangleGroup.scale.setScalar(0.5 + 0.5 * eased);
        // Float up from inside (z=0.2) to closer viewing position (z=1.0)
        triangleGroup.position.z = 0.2 + 0.8 * eased;
        triangleMaterial.opacity = 0.2 + 0.8 * eased;
        faceMaterial.opacity = 0.3 + 0.7 * eased;
        glowMaterial.opacity = 0.3 * eased;
        glowMesh.position.z = 0.4 + 0.5 * eased;
    }
    
    if (triangleState === 'visible' && isFloating) {
        floatTime += delta;
        // Gentle floating motion closer to window
        triangleGroup.position.z = 1.0 + Math.sin(floatTime * 1.2) * 0.04;
        triangleGroup.rotation.z = Math.sin(floatTime * 0.6) * 0.02;
        triangleGroup.rotation.x = Math.sin(floatTime * 0.8) * 0.015;
        glowMaterial.opacity = 0.25 + Math.sin(floatTime * 2) * 0.08;
        glowMesh.position.z = 0.9 + Math.sin(floatTime * 1.2) * 0.02;
    }
    
    if (triangleState === 'fading') {
        stateTimer += delta;
        const progress = Math.min(1, stateTimer / (FADE_DURATION / 1000));
        const eased = progress;
        
        triangleGroup.scale.setScalar(1 - 0.3 * eased);
        // Sink back into the depths
        triangleGroup.position.z = 1.0 - 0.8 * eased;
        faceMaterial.opacity = 1 - eased;
        triangleMaterial.opacity = 1 - eased;
        glowMaterial.opacity = 0.4 * (1 - eased);
        if (textMesh) textMesh.material.opacity = 1 - eased;
    }
    
    controls.update();
    renderer.render(scene, camera);
}

// Handle resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
