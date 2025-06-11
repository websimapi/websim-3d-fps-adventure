import * as THREE from 'three';
import { TextureGenerator } from './textures.js';
import { ParticleSystem } from './particles.js';

export class SceneManager {
    constructor(scene) {
        this.scene = scene;
        this.textureGen = new TextureGenerator();
        this.objects = [];
        this.trees = [];
        this.animatedObjects = [];
        this.particleSystem = new ParticleSystem(scene);
    }
    
    create() {
        this.createSky();
        this.createTerrain();
        this.createVegetation();
        this.createObjects();
        this.createLighting();
        this.particleSystem.init();
    }
    
    createSky() {
        const skyGeometry = new THREE.SphereGeometry(500, 32, 32);
        const skyMaterial = new THREE.ShaderMaterial({
            uniforms: {
                topColor: { value: new THREE.Color(0x0077ff) },
                bottomColor: { value: new THREE.Color(0xffffff) },
                offset: { value: 33 },
                exponent: { value: 0.6 },
                time: { value: 0 }
            },
            vertexShader: `
                varying vec3 vWorldPosition;
                void main() {
                    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                    vWorldPosition = worldPosition.xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 topColor;
                uniform vec3 bottomColor;
                uniform float offset;
                uniform float exponent;
                uniform float time;
                varying vec3 vWorldPosition;
                
                void main() {
                    float h = normalize(vWorldPosition + offset).y;
                    vec3 color = mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0));
                    
                    // Add subtle color variation
                    color += 0.1 * sin(time * 0.1 + vWorldPosition.x * 0.01) * vec3(0.1, 0.05, 0.15);
                    
                    gl_FragColor = vec4(color, 1.0);
                }
            `,
            side: THREE.BackSide
        });
        
        const sky = new THREE.Mesh(skyGeometry, skyMaterial);
        this.scene.add(sky);
        this.animatedObjects.push({ obj: sky, type: 'sky' });
    }
    
    createTerrain() {
        const grassTexture = this.textureGen.createGrassTexture();
        grassTexture.wrapS = THREE.RepeatWrapping;
        grassTexture.wrapT = THREE.RepeatWrapping;
        grassTexture.repeat.set(10, 10);
        
        const baseplateGeometry = new THREE.PlaneGeometry(100, 100, 50, 50);
        const baseplateMaterial = new THREE.MeshLambertMaterial({
            map: grassTexture,
            bumpMap: grassTexture,
            bumpScale: 0.1,
        });
        
        // Add height variation
        const vertices = baseplateGeometry.attributes.position.array;
        for (let i = 0; i < vertices.length; i += 3) {
            vertices[i + 2] = Math.random() * 0.5 - 0.25; // Y coordinate
        }
        baseplateGeometry.attributes.position.needsUpdate = true;
        baseplateGeometry.computeVertexNormals();
        
        const baseplate = new THREE.Mesh(baseplateGeometry, baseplateMaterial);
        baseplate.rotation.x = -Math.PI / 2;
        baseplate.receiveShadow = true;
        this.scene.add(baseplate);
        
        this.createGrassField();
    }
    
    createGrassField() {
        const grassBladeTexture = this.textureGen.createGrassBladeTexture();
        const grassMaterial = new THREE.MeshLambertMaterial({
            map: grassBladeTexture,
            side: THREE.DoubleSide,
            transparent: true,
            alphaTest: 0.5
        });
        
        const grassGeometry = new THREE.PlaneGeometry(0.2, 1.5, 1, 8);
        const grassInstances = new THREE.InstancedMesh(grassGeometry, grassMaterial, 30000);
        
        const dummy = new THREE.Object3D();
        const positions = [];
        
        for (let i = 0; i < 30000; i++) {
            const x = Math.random() * 100 - 50;
            const z = Math.random() * 100 - 50;
            const y = 0;
            
            dummy.position.set(x, y, z);
            dummy.rotation.y = Math.random() * Math.PI;
            dummy.scale.setScalar(0.8 + Math.random() * 0.4);
            dummy.updateMatrix();
            grassInstances.setMatrixAt(i, dummy.matrix);
            positions.push(new THREE.Vector3(x, y, z));
        }
        
        grassInstances.castShadow = true;
        this.scene.add(grassInstances);
        this.animatedObjects.push({ obj: grassInstances, type: 'grass', positions });
    }
    
    createVegetation() {
        const treePositions = [
            { x: 5, z: -5 }, // Dog tree
            { x: -10, z: 8 },
            { x: 15, z: 12 },
            { x: -20, z: -15 },
            { x: 25, z: -8 },
            { x: -15, z: 20 },
            { x: 30, z: 5 },
            { x: -25, z: -25 },
            { x: 18, z: -20 },
            { x: -8, z: 25 }
        ];
        
        treePositions.forEach((pos, index) => {
            const tree = this.createTree(pos.x, pos.z);
            this.trees.push(tree);
            this.objects.push({
                position: new THREE.Vector3(pos.x, 0, pos.z),
                radius: 0.7,
                type: 'tree'
            });
        });
    }
    
    createTree(x, z) {
        const group = new THREE.Group();
        
        // Trunk
        const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.7, 10, 12);
        const trunkMaterial = new THREE.MeshLambertMaterial({ 
            map: this.textureGen.createTreeTexture(),
            bumpScale: 0.1
        });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = 5;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        group.add(trunk);
        
        // Leaves
        const leavesGeometry = new THREE.SphereGeometry(3, 12, 12);
        const leavesMaterial = new THREE.MeshLambertMaterial({ 
            map: this.textureGen.createLeavesTexture(),
            transparent: true,
            side: THREE.DoubleSide
        });
        
        const leaves1 = new THREE.Mesh(leavesGeometry, leavesMaterial);
        leaves1.position.y = 11;
        leaves1.scale.set(1, 0.8, 1);
        leaves1.castShadow = true;
        group.add(leaves1);
        
        const leaves2 = new THREE.Mesh(leavesGeometry, leavesMaterial);
        leaves2.position.y = 13;
        leaves2.scale.set(0.8, 0.6, 0.8);
        leaves2.castShadow = true;
        group.add(leaves2);
        
        group.position.set(x, 0, z);
        this.scene.add(group);
        
        this.animatedObjects.push({ obj: group, type: 'tree', leaves: [leaves1, leaves2] });
        
        return { trunk, leaves1, leaves2, group };
    }
    
    createObjects() {
        // Basketball
        const basketballGeometry = new THREE.SphereGeometry(0.5, 16, 16);
        const basketballMaterial = new THREE.MeshPhongMaterial({
            map: this.textureGen.createBasketballTexture(),
            bumpScale: 0.02,
        });
        const basketball = new THREE.Mesh(basketballGeometry, basketballMaterial);
        basketball.position.set(0, 10, -5);
        basketball.castShadow = true;
        this.scene.add(basketball);
        
        this.animatedObjects.push({ obj: basketball, type: 'basketball' });
        this.objects.push({
            position: basketball.position,
            radius: 0.5,
            type: 'basketball'
        });
        
        // Dog
        const dog = this.createDog();
        dog.position.set(6.5, 0, -3.5);
        this.scene.add(dog);
        
        this.objects.push({
            position: dog.position,
            radius: 0.75,
            type: 'dog'
        });
        
        this.animatedObjects.push({ obj: dog, type: 'dog' });
    }
    
    createDog() {
        const group = new THREE.Group();
        const dogMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        
        // Body
        const bodyGeometry = new THREE.BoxGeometry(1, 0.8, 1.5);
        const body = new THREE.Mesh(bodyGeometry, dogMaterial);
        body.position.y = 0.6;
        group.add(body);
        
        // Head
        const headGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
        const head = new THREE.Mesh(headGeometry, dogMaterial);
        head.position.set(0, 1.1, 0.7);
        group.add(head);
        
        // Ears
        const earGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.1);
        const ears = [
            { pos: [-0.3, 1.4, 0.7] },
            { pos: [0.3, 1.4, 0.7] }
        ];
        ears.forEach(ear => {
            const earMesh = new THREE.Mesh(earGeometry, dogMaterial);
            earMesh.position.set(...ear.pos);
            group.add(earMesh);
        });
        
        // Legs
        const legGeometry = new THREE.BoxGeometry(0.3, 0.6, 0.3);
        const legPositions = [
            [-0.3, 0, 0.5], [0.3, 0, 0.5],
            [-0.3, 0, -0.5], [0.3, 0, -0.5]
        ];
        legPositions.forEach(pos => {
            const leg = new THREE.Mesh(legGeometry, dogMaterial);
            leg.position.set(...pos);
            group.add(leg);
        });
        
        // Tail
        const tailGeometry = new THREE.BoxGeometry(0.2, 0.2, 0.6);
        const tail = new THREE.Mesh(tailGeometry, dogMaterial);
        tail.position.set(0, 0.8, -0.9);
        tail.rotation.x = Math.PI / 4;
        group.add(tail);
        
        // Eyes and nose
        const eyeMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
        const eyeGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.2, 1.2, 1.1);
        group.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.2, 1.2, 1.1);
        group.add(rightEye);
        
        const noseGeometry = new THREE.BoxGeometry(0.2, 0.2, 0.1);
        const nose = new THREE.Mesh(noseGeometry, eyeMaterial);
        nose.position.set(0, 1, 1.15);
        group.add(nose);
        
        group.castShadow = true;
        group.receiveShadow = true;
        
        return group;
    }
    
    createLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x87CEEB, 0.4);
        this.scene.add(ambientLight);
        
        // Sun light
        const directionalLight = new THREE.DirectionalLight(0xFFF8DC, 1.2);
        directionalLight.position.set(30, 40, 20);
        directionalLight.castShadow = true;
        
        // Improved shadow settings
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 1;
        directionalLight.shadow.camera.far = 100;
        directionalLight.shadow.camera.left = -50;
        directionalLight.shadow.camera.right = 50;
        directionalLight.shadow.camera.top = 50;
        directionalLight.shadow.camera.bottom = -50;
        directionalLight.shadow.bias = -0.0005;
        
        this.scene.add(directionalLight);
        
        // Additional fill light
        const fillLight = new THREE.DirectionalLight(0x87CEEB, 0.3);
        fillLight.position.set(-20, 20, -10);
        this.scene.add(fillLight);
    }
    
    update(elapsedTime, deltaTime) {
        this.animatedObjects.forEach(item => {
            switch (item.type) {
                case 'sky':
                    item.obj.material.uniforms.time.value = elapsedTime;
                    break;
                    
                case 'basketball':
                    const bounceHeight = 8.5 + Math.sin(elapsedTime * 2) * 1.5;
                    item.obj.position.y = bounceHeight;
                    item.obj.rotation.x += deltaTime * 2;
                    item.obj.rotation.y += deltaTime * 2;
                    break;
                    
                case 'grass':
                    const tempMatrix = new THREE.Matrix4();
                    for (let i = 0; i < item.positions.length; i++) {
                        const position = item.positions[i];
                        const sway = Math.sin(elapsedTime * 2 + position.x * 0.1) * 0.05;
                        tempMatrix.makeTranslation(
                            position.x + sway,
                            position.y,
                            position.z + sway * 0.5
                        );
                        item.obj.setMatrixAt(i, tempMatrix);
                    }
                    item.obj.instanceMatrix.needsUpdate = true;
                    break;
                    
                case 'tree':
                    const leafWave = Math.sin(elapsedTime + item.obj.position.x) * 0.02;
                    item.leaves.forEach((leaf, index) => {
                        leaf.rotation.z = leafWave * (index + 1);
                    });
                    break;
                    
                case 'dog':
                    const tail = item.obj.children[item.obj.children.length - 3]; // Tail
                    tail.rotation.z = Math.sin(elapsedTime * 5) * 0.3;
                    break;
            }
        });
        
        this.particleSystem.update(deltaTime);
    }
    
    getCollisionObjects() {
        return this.objects;
    }
}