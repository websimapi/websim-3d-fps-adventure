import * as THREE from 'three';

export class TextureGenerator {
    createGrassTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        
        // Base color
        const gradient = ctx.createLinearGradient(0, 0, 0, 512);
        gradient.addColorStop(0, '#5CB85C');
        gradient.addColorStop(1, '#4CAF50');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 512, 512);
        
        // Add noise and texture
        for (let x = 0; x < 512; x++) {
            for (let y = 0; y < 512; y++) {
                const value = Math.random() * 30 - 15;
                ctx.fillStyle = `rgba(0, ${value}, 0, 0.3)`;
                ctx.fillRect(x, y, 1, 1);
            }
        }
        
        // Add grass blades
        ctx.strokeStyle = '#81C784';
        ctx.lineWidth = 1;
        for (let i = 0; i < 2000; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const length = 3 + Math.random() * 12;
            const angle = Math.PI / 2 + (Math.random() - 0.5) * 0.3;
            
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(angle) * length, y - Math.sin(angle) * length);
            ctx.stroke();
        }
        
        return new THREE.CanvasTexture(canvas);
    }
    
    createGrassBladeTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        const gradient = ctx.createLinearGradient(0, 0, 0, 256);
        gradient.addColorStop(0, 'rgba(103, 148, 54, 1)');
        gradient.addColorStop(0.7, 'rgba(143, 188, 94, 1)');
        gradient.addColorStop(1, 'rgba(183, 228, 134, 0.8)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, 256);
        ctx.quadraticCurveTo(32, 128, 32, 0);
        ctx.quadraticCurveTo(32, 128, 64, 256);
        ctx.fill();
        
        return new THREE.CanvasTexture(canvas);
    }
    
    createTreeTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        // Base bark color
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(0, 0, 256, 256);
        
        // Bark texture
        for (let i = 0; i < 3000; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const width = 1 + Math.random() * 2;
            const height = 2 + Math.random() * 8;
            const darkness = Math.random() * 40 + 40;
            ctx.fillStyle = `rgb(${darkness}, ${darkness / 2}, 0)`;
            ctx.fillRect(x, y, width, height);
        }
        
        // Vertical lines for bark pattern
        ctx.strokeStyle = 'rgba(60, 30, 0, 0.5)';
        ctx.lineWidth = 1;
        for (let x = 0; x < 256; x += 8 + Math.random() * 16) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + Math.random() * 4 - 2, 256);
            ctx.stroke();
        }
        
        return new THREE.CanvasTexture(canvas);
    }
    
    createLeavesTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
        gradient.addColorStop(0, '#32CD32');
        gradient.addColorStop(0.5, '#228B22');
        gradient.addColorStop(1, '#006400');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 256, 256);
        
        // Add leaf details
        for (let i = 0; i < 3000; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const size = 1 + Math.random() * 3;
            const brightness = Math.floor(Math.random() * 40 + 80);
            ctx.fillStyle = `rgb(0, ${brightness}, 0)`;
            ctx.fillRect(x, y, size, size);
        }
        
        // Light spots
        for (let i = 0; i < 500; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const size = 1 + Math.random() * 2;
            ctx.fillStyle = 'rgba(255, 255, 200, 0.3)';
            ctx.fillRect(x, y, size, size);
        }
        
        return new THREE.CanvasTexture(canvas);
    }
    
    createBasketballTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        // Orange base
        const gradient = ctx.createLinearGradient(0, 0, 512, 256);
        gradient.addColorStop(0, '#FF8C00');
        gradient.addColorStop(0.5, '#FF7043');
        gradient.addColorStop(1, '#FF6347');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 512, 256);
        
        // Basketball lines
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        
        // Horizontal lines
        for (let y = 64; y < 256; y += 64) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(512, y);
            ctx.stroke();
        }
        
        // Vertical curved lines
        ctx.beginPath();
        ctx.moveTo(256, 0);
        ctx.quadraticCurveTo(128, 128, 256, 256);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(256, 0);
        ctx.quadraticCurveTo(384, 128, 256, 256);
        ctx.stroke();
        
        return new THREE.CanvasTexture(canvas);
    }
}