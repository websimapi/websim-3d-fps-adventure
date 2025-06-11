import nipplejs from 'nipplejs';

export class InputManager {
    constructor(canvas, playerController) {
        this.canvas = canvas;
        this.playerController = playerController;
        this.isPointerLocked = false;
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        this.setupKeyboardInput();
        this.setupMouseInput();
        if (this.isMobile) {
            this.setupMobileControls();
        }
    }
    
    setupKeyboardInput() {
        document.addEventListener('keydown', (event) => {
            switch (event.code) {
                case 'KeyW':
                    this.playerController.setKeys({ w: true });
                    break;
                case 'KeyA':
                    this.playerController.setKeys({ a: true });
                    break;
                case 'KeyS':
                    this.playerController.setKeys({ s: true });
                    break;
                case 'KeyD':
                    this.playerController.setKeys({ d: true });
                    break;
                case 'Space':
                    event.preventDefault();
                    this.playerController.setKeys({ space: true });
                    break;
            }
        });
        
        document.addEventListener('keyup', (event) => {
            switch (event.code) {
                case 'KeyW':
                    this.playerController.setKeys({ w: false });
                    break;
                case 'KeyA':
                    this.playerController.setKeys({ a: false });
                    break;
                case 'KeyS':
                    this.playerController.setKeys({ s: false });
                    break;
                case 'KeyD':
                    this.playerController.setKeys({ d: false });
                    break;
                case 'Space':
                    this.playerController.setKeys({ space: false });
                    break;
            }
        });
    }
    
    setupMouseInput() {
        document.addEventListener('pointerlockchange', () => {
            this.isPointerLocked = document.pointerLockElement === this.canvas;
        });
        
        document.addEventListener('mousemove', (event) => {
            if (this.isPointerLocked) {
                const movementX = event.movementX || event.mozMovementX || event.webkitMovementX || 0;
                const movementY = event.movementY || event.mozMovementY || event.webkitMovementY || 0;
                
                this.playerController.setMouseInput(movementX, movementY);
            }
        });
        
        document.addEventListener('contextmenu', (event) => event.preventDefault());
    }
    
    setupMobileControls() {
        const mobileControlsElement = document.getElementById('mobile-controls');
        
        this.joystick = nipplejs.create({
            zone: mobileControlsElement,
            mode: 'static',
            position: { left: '60px', bottom: '60px' },
            color: 'white',
            size: 120,
            threshold: 0.1
        });
        
        this.joystick.on('move', (evt, data) => {
            const force = Math.min(data.force, 1);
            const x = Math.cos(data.angle.radian) * force;
            const y = Math.sin(data.angle.radian) * force;
            
            // Note: y is inverted because nipplejs uses screen coordinates
            this.playerController.setMobileInput(x, -y);
        });
        
        this.joystick.on('end', () => {
            this.playerController.setMobileInput(0, 0);
        });
        
        // Touch look controls
        let touchStartX = 0;
        let touchStartY = 0;
        
        this.canvas.addEventListener('touchstart', (event) => {
            if (event.touches.length === 1) {
                touchStartX = event.touches[0].clientX;
                touchStartY = event.touches[0].clientY;
            }
        });
        
        this.canvas.addEventListener('touchmove', (event) => {
            event.preventDefault();
            if (event.touches.length === 1) {
                const deltaX = event.touches[0].clientX - touchStartX;
                const deltaY = event.touches[0].clientY - touchStartY;
                
                this.playerController.setMouseInput(deltaX * 0.5, deltaY * 0.5);
                
                touchStartX = event.touches[0].clientX;
                touchStartY = event.touches[0].clientY;
            }
        });
    }
    
    requestPointerLock() {
        if (!this.isMobile) {
            this.canvas.requestPointerLock();
        }
    }
}