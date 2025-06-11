export class UIManager {
    constructor() {
        this.instructionsElement = document.getElementById('instructions');
        this.crosshairElement = document.getElementById('crosshair');
        this.gameStarted = false;
    }
    
    hideInstructions() {
        if (this.instructionsElement) {
            this.instructionsElement.classList.add('fade-out');
            setTimeout(() => {
                this.instructionsElement.style.display = 'none';
            }, 500);
        }
        this.gameStarted = true;
    }
    
    showCrosshair() {
        if (this.crosshairElement) {
            this.crosshairElement.style.display = 'block';
        }
    }
    
    hideCrosshair() {
        if (this.crosshairElement) {
            this.crosshairElement.style.display = 'none';
        }
    }
}

