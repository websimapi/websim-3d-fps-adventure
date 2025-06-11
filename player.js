import * as THREE from 'three';

export class PlayerController {
    constructor(camera, scene) {
        this.camera = camera;
        this.scene = scene;
        
        // Movement
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.moveSpeed = 12;
        this.jumpSpeed = 8;
        this.gravity = -25;
        this.isGrounded = false;
        this.playerHeight = 2;
        this.playerRadius = 0.5;
        
        // Camera setup
        this.pitchObject = new THREE.Object3D();
        this.pitchObject.add(camera);
        this.yawObject = new THREE.Object3D();
        this.yawObject.position.y = this.playerHeight;
        this.yawObject.add(this.pitchObject);
        scene.add(this.yawObject);
        
        // Player model
        this.createPlayerModel();
        
        // Movement state
        this.keys = { w: false, a: false, s: false, d: false, space: false };
        this.prevTime = performance.now();
        
        // Mobile controls
        this.mobileInput = new THREE.Vector2();
    }
    
    createPlayerModel() {
        const group = new THREE.Group();
        
        // Body
        const bodyGeometry = new THREE.BoxGeometry(0.6, 1, 0.3);
        const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x1E90FF });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = -0.7;
        body.castShadow = true;
        group.add(body);
        
        // Arms
        const armGeometry = new THREE.BoxGeometry(0.2, 0.6, 0.2);
        const armMaterial = new THREE.MeshLambertMaterial({ color: 0xFFA500 });
        
        this.leftArm = new THREE.Mesh(armGeometry, armMaterial);
        this.leftArm.position.set(-0.4, -0.5, 0);
        this.leftArm.castShadow = true;
        group.add(this.leftArm);
        
        this.rightArm = new THREE.Mesh(armGeometry, armMaterial);
        this.rightArm.position.set(0.4, -0.5, 0);
        this.rightArm.castShadow = true;
        group.add(this.rightArm);
        
        // Legs
        const legGeometry = new THREE.BoxGeometry(0.2, 0.6, 0.2);
        const legMaterial = new THREE.MeshLambertMaterial({ color: 0x4169E1 });
        
        this.leftLeg = new THREE.Mesh(legGeometry, legMaterial);
        this.leftLeg.position.set(-0.2, -1.3, 0);
        this.leftLeg.castShadow = true;
        group.add(this.leftLeg);
        
        this.rightLeg = new THREE.Mesh(legGeometry, legMaterial);
        this.rightLeg.position.set(0.2, -1.3, 0);
        this.rightLeg.castShadow = true;
        group.add(this.rightLeg);
        
        group.position.y = -0.3;
        this.pitchObject.add(group);
        
        this.playerModel = { group, leftArm: this.leftArm, rightArm: this.rightArm, leftLeg: this.leftLeg, rightLeg: this.rightLeg };
    }
    
    setKeys(keys) {
        this.keys = { ...this.keys, ...keys };
    }
    
    setMobileInput(x, y) {
        this.mobileInput.set(x, y);
    }
    
    setMouseInput(deltaX, deltaY) {
        this.yawObject.rotation.y -= deltaX * 0.002;
        this.pitchObject.rotation.x -= deltaY * 0.002;
        this.pitchObject.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.pitchObject.rotation.x));
    }
    
    checkCollisions(position, collisionObjects) {
        for (const obj of collisionObjects) {
            const dx = position.x - obj.position.x;
            const dz = position.z - obj.position.z;
            const distance = Math.sqrt(dx * dx + dz * dz);
            
            if (distance < this.playerRadius + obj.radius) {
                return true;
            }
        }
        
        // World boundaries
        if (Math.abs(position.x) > 48 || Math.abs(position.z) > 48) {
            return true;
        }
        
        return false;
    }
    
    update(deltaTime) {
        // Get collision objects from scene
        const collisionObjects = this.scene.userData.collisionObjects || [];
        
        // Handle input
        this.direction.set(0, 0, 0);
        
        // Keyboard input
        if (this.keys.w) this.direction.z -= 1;
        if (this.keys.s) this.direction.z += 1;
        if (this.keys.a) this.direction.x -= 1;
        if (this.keys.d) this.direction.x += 1;
        
        // Mobile input
        this.direction.x += this.mobileInput.x;
        this.direction.z += this.mobileInput.y;
        
        // Normalize diagonal movement
        if (this.direction.length() > 0) {
            this.direction.normalize();
        }
        
        // Apply rotation to movement
        this.direction.applyQuaternion(this.yawObject.quaternion);
        
        // Update velocity
        if (this.isGrounded) {
            this.velocity.x = this.direction.x * this.moveSpeed;
            this.velocity.z = this.direction.z * this.moveSpeed;
            
            // Jump
            if (this.keys.space) {
                this.velocity.y = this.jumpSpeed;
                this.isGrounded = false;
            }
        } else {
            // Air control (reduced)
            this.velocity.x += this.direction.x * this.moveSpeed * 0.1;
            this.velocity.z += this.direction.z * this.moveSpeed * 0.1;
        }
        
        // Apply gravity
        if (!this.isGrounded) {
            this.velocity.y += this.gravity * deltaTime;
        }
        
        // Apply movement
        const movement = this.velocity.clone().multiplyScalar(deltaTime);
        const newPosition = this.yawObject.position.clone().add(movement);
        
        // Check horizontal collisions
        const horizontalPosition = new THREE.Vector3(newPosition.x, this.yawObject.position.y, newPosition.z);
        if (!this.checkCollisions(horizontalPosition, collisionObjects)) {
            this.yawObject.position.x = newPosition.x;
            this.yawObject.position.z = newPosition.z;
        } else {
            this.velocity.x = 0;
            this.velocity.z = 0;
        }
        
        // Check vertical collisions (ground)
        if (newPosition.y <= this.playerHeight / 2) {
            this.yawObject.position.y = this.playerHeight / 2;
            this.velocity.y = 0;
            this.isGrounded = true;
        } else {
            this.yawObject.position.y = newPosition.y;
            this.isGrounded = false;
        }
        
        // Animate player model
        this.animatePlayerModel(deltaTime);
    }
    
    animatePlayerModel(deltaTime) {
        const time = performance.now() * 0.001;
        const movementSpeed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);
        const walkCycle = time * Math.max(movementSpeed * 0.5, 1);
        
        if (movementSpeed > 0.1) {
            // Walking animation
            const swingAmplitude = Math.min(movementSpeed * 0.1, 0.5);
            this.playerModel.leftArm.rotation.x = Math.sin(walkCycle) * swingAmplitude;
            this.playerModel.rightArm.rotation.x = Math.sin(walkCycle + Math.PI) * swingAmplitude;
            this.playerModel.leftLeg.rotation.x = Math.sin(walkCycle + Math.PI) * swingAmplitude;
            this.playerModel.rightLeg.rotation.x = Math.sin(walkCycle) * swingAmplitude;
        } else {
            // Idle animation
            const idleAmplitude = 0.1;
            this.playerModel.leftArm.rotation.x = Math.sin(time * 0.5) * idleAmplitude;
            this.playerModel.rightArm.rotation.x = Math.sin(time * 0.5 + 1) * idleAmplitude;
            this.playerModel.leftLeg.rotation.x = 0;
            this.playerModel.rightLeg.rotation.x = 0;
        }
        
        // Jumping animation
        if (!this.isGrounded) {
            this.playerModel.leftArm.rotation.x = -0.5;
            this.playerModel.rightArm.rotation.x = -0.5;
            this.playerModel.leftLeg.rotation.x = 0.3;
            this.playerModel.rightLeg.rotation.x = 0.3;
        }
    }
    
    getPosition() {
        return this.yawObject.position;
    }
}