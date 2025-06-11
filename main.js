import * as THREE from 'three';
import { AudioManager } from './audio.js';
import { SceneManager } from './scene.js';
import { PlayerController } from './player.js';
import { InputManager } from './input.js';
import { UIManager } from './ui.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: this.canvas,
            antialias: true,
            alpha: false
        });
        
        this.clock = new THREE.Clock();
        this.isRunning = false;
        
        this.init();
    }
    
    init() {
        // Setup renderer
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        
        // Initialize managers
        this.audioManager = new AudioManager();
        this.sceneManager = new SceneManager(this.scene);
        this.playerController = new PlayerController(this.camera, this.scene);
        this.inputManager = new InputManager(this.canvas, this.playerController);
        this.uiManager = new UIManager();
        
        // Setup scene
        this.sceneManager.create();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Start game loop
        this.start();
    }
    
    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Start game on first interaction
        const startGame = () => {
            if (!this.isRunning) {
                this.audioManager.init();
                this.inputManager.requestPointerLock();
                this.uiManager.hideInstructions();
                this.isRunning = true;
            }
        };
        
        this.canvas.addEventListener('click', startGame);
        document.addEventListener('keydown', (e) => {
            if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
                startGame();
            }
        });
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    start() {
        this.animate();
    }
    
    animate = () => {
        requestAnimationFrame(this.animate);
        
        const deltaTime = this.clock.getDelta();
        const elapsedTime = this.clock.getElapsedTime();
        
        if (this.isRunning) {
            this.playerController.update(deltaTime);
            this.sceneManager.update(elapsedTime, deltaTime);
        }
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Start the game
new Game();