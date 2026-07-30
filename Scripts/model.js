import * as THREE from "../libs/three.module.js";

import { HDRLoader } from "../addons/loaders/HDRLoader.js";
import { OrbitControls } from "../addons/controls/OrbitControls.js";
import { GLTFLoader } from "../addons/loaders/GLTFLoader.js";

import { EffectComposer } from "../addons/postprocessing/EffectComposer.js";
import { RenderPass } from "../addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "../addons/postprocessing/UnrealBloomPass.js";

export function initModel() {

    const container = document.getElementById("viewer");

    // ---------------------------------------------------
    // Сцена
    // ---------------------------------------------------

    const scene = new THREE.Scene();

    // ---------------------------------------------------
    // Камера
    // ---------------------------------------------------

    const camera = new THREE.PerspectiveCamera(

        60,
        container.clientWidth / container.clientHeight,
        0.01,
        1000

    );

    // ---------------------------------------------------
    // Renderer
    // ---------------------------------------------------

    const renderer = new THREE.WebGLRenderer({

        antialias: true,
        alpha: true

    });

    renderer.setSize(

        container.clientWidth,
        container.clientHeight

    );

    renderer.setPixelRatio(

        Math.min(window.devicePixelRatio, 2)

    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 0.6;
    
    renderer.shadowMap.enabled = true;

    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    renderer.useLegacyLights = false;

    // ---------------------------------------------------
    // Composer
    // ---------------------------------------------------

    const composer = new EffectComposer(renderer);

    const renderPass = new RenderPass(

        scene,
        camera

    );

    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(

        new THREE.Vector2(

            container.clientWidth,
            container.clientHeight

        ),

        0.10,   // strength
        1,   // radius
        0.70    // threshold

    );

    composer.addPass(bloomPass);

    // ---------------------------------------------------
    // PMREM
    // ---------------------------------------------------

    const pmremGenerator = new THREE.PMREMGenerator(renderer);

    pmremGenerator.compileEquirectangularShader();

    // ---------------------------------------------------
    // Основной свет
    // ---------------------------------------------------

    const sun = new THREE.DirectionalLight(

        0xffffff,
        0.5
    

    );

    sun.position.set(

        5,
        8,
        4

    );

scene.add(sun);
sun.castShadow = true;

sun.shadow.mapSize.width = 2048;
sun.shadow.mapSize.height = 2048;

sun.shadow.camera.left = -0.35;
sun.shadow.camera.right = 0.35;

sun.shadow.camera.top = 0.35;
sun.shadow.camera.bottom = -0.35;

sun.shadow.camera.near = 0.1;
sun.shadow.camera.far = 2;

sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.0002;
const helper = new THREE.CameraHelper(sun.shadow.camera);

//scene.add(helper);

    // ---------------------------------------------------
    // HDRI
    // ---------------------------------------------------

    const hdrLoader = new HDRLoader();

    hdrLoader.load(

        "Assets/hdri/bambanani_sunset_2k.hdr",

        function(texture){

            const envMap =

                pmremGenerator
                .fromEquirectangular(texture)
                .texture;

            scene.environment = envMap;

            // scene.background = envMap;

            texture.dispose();

            pmremGenerator.dispose();

            console.log("HDR загружен!");

        }

    );
    

    // ---------------------------------------------------
    // Orbit Controls
    // ---------------------------------------------------

    const controls = new OrbitControls(

        camera,
        renderer.domElement

    );

    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    controls.enablePan = true;
    controls.enableZoom = true;

    // ---------------------------------------------------
    // Загрузка модели
    // ---------------------------------------------------

    const loader = new GLTFLoader();

    loader.load(

        "Assets/Model/Frogy_emeraldValley.glb",

        function(gltf){

            scene.add(gltf.scene);
            gltf.scene.traverse((child)=>{

                if(child.isMesh){

                    child.castShadow = true;

                    child.receiveShadow = true;

                }

            });

            // Настройка материалов
            gltf.scene.traverse((child)=>{

                if(!child.isMesh) return;

                if(!child.material) return;

                child.material.envMapIntensity = 0.45;

            });

            // Центрирование модели

            const box = new THREE.Box3()

                .setFromObject(gltf.scene);

            const center =

                box.getCenter(
                    new THREE.Vector3()
                );

            const size =

                box.getSize(
                    new THREE.Vector3()
                );

            const maxDim = Math.max(

                size.x,
                size.y,
                size.z

            );
            console.log(size);
            console.log(center);
            sun.position.set(

                center.x + maxDim,
                center.y + maxDim * 2,
                center.z + maxDim

            );

            sun.target.position.copy(center);

            scene.add(sun.target);
            

            controls.target.copy(center);

            camera.position.set(

                center.x,

                center.y + maxDim * 0.35,

                center.z + maxDim * 2

            );

            camera.lookAt(center);

            controls.update();

            console.log("Модель загружена!");

        },

        undefined,

        function(error){

            console.error(error);

        }

    );
    

    // ---------------------------------------------------
    // Анимация
    // ---------------------------------------------------

    function animate(){

        requestAnimationFrame(animate);

        controls.update();

        composer.render();

    }

    animate();

    // ---------------------------------------------------
    // Resize
    // ---------------------------------------------------

    window.addEventListener("resize", ()=>{

        camera.aspect =

            container.clientWidth /
            container.clientHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(

            container.clientWidth,
            container.clientHeight

        );

        composer.setSize(

            container.clientWidth,
            container.clientHeight

        );

        bloomPass.setSize(

            container.clientWidth,
            container.clientHeight

        );

    });

}