export class AudioManager {
    constructor() {
        this.sounds = {};
        this.initialized = false;
    }
    
    init() {
        if (this.initialized) return;
        
        // Create audio context
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.initialized = true;
        
        // Load ambient sounds
        this.loadAmbientSounds();
    }
    
    async loadAmbientSounds() {
        // Create synthetic nature sounds
        this.createWindSound();
        this.createBirdSounds();
    }
    
    createWindSound() {
        const bufferSize = this.audioContext.sampleRate * 4; // 4 seconds
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const channelData = buffer.getChannelData(0);
        
        // Generate wind-like noise
        for (let i = 0; i < bufferSize; i++) {
            channelData[i] = (Math.random() * 2 - 1) * 0.1 * Math.sin(i * 0.0001);
        }
        
        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        
        const gainNode = this.audioContext.createGain();
        gainNode.gain.value = 0.05;
        
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 200;
        
        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        source.start();
        this.sounds.wind = { source, gainNode };
    }
    
    createBirdSounds() {
        // Synthetic bird chirp
        setInterval(() => {
            if (Math.random() < 0.3) { // 30% chance every interval
                this.playBirdChirp();
            }
        }, 3000);
    }
    
    playBirdChirp() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Bird-like frequency sweep
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200, this.audioContext.currentTime + 0.1);
        oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.2);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.2);
    }
    
    setVolume(type, volume) {
        if (this.sounds[type] && this.sounds[type].gainNode) {
            this.sounds[type].gainNode.gain.value = volume;
        }
    }
}