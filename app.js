
const viewer = document.getElementById("viewer");
const categoryBox = document.getElementById("category-list");
const partBox = document.getElementById("part-list");
const nameBox = document.getElementById("part-name");
const textBox = document.getElementById("part-text");

const carouselPrev = document.getElementById("carousel-prev");
const carouselNext = document.getElementById("carousel-next");
const carouselCategory = document.getElementById("carousel-category");
const carouselPosition = document.getElementById("carousel-position");

const resetButton = document.getElementById("reset-phone");

let currentPartIndex = -1;

const descriptions = {
    display: {
        label: "Display",
        text: "The display is the touchscreen on the front. It shows everything you see and senses your finger touches. A layer of tiny pixels under the glass makes the picture."
    },
    back: {
        label: "Back cover",
        text: "The back cover protects the parts inside from dust, scratches and knocks. It is usually made of glass or plastic. On phones with wireless charging, it must let the charging signal pass through."
    },
    frame: {
        label: "Frame",
        text: "The frame is the rim around the phone. It holds the display, back cover and inner parts together and keeps the phone rigid. Openings for the charger, speaker and microphone are cut into it."
    },
    battery: {
        label: "Battery",
        text: "The battery stores the electrical energy that powers the phone. Most phones use a flat lithium-ion battery. It is charged through the charging port or wirelessly."
    },
    coil: {
        label: "Wireless charging coil",
        text: "The wireless charging coil is a flat spiral of copper wire behind the back cover. It picks up energy from a charging pad without a cable. This is called inductive charging."
    },
    port: {
        label: "Charging port",
        text: "The charging port is the USB-C socket at the bottom. It charges the battery, transfers data and connects accessories like headphones."
    },
    board: {
        label: "Motherboard",
        text: "The motherboard is the main circuit board. It connects the processor, memory, storage and other parts so they can work together. It carries power and signals between them."
    },
    soc: {
        label: "Processor (CPU / SoC)",
        text: "The SoC, or system on a chip, is the brain of the phone. It holds the CPU, which runs the apps and the operating system, together with the graphics and modem circuits on one chip. The four blue squares on the model show the CPU cores."
    },
    ram: {
        label: "RAM",
        text: "RAM is the short-term memory of the phone. It holds the apps and data you are using right now so the processor can reach them quickly. It is cleared when the phone turns off."
    },
    storage: {
        label: "Storage",
        text: "The storage chip keeps your files, photos, apps and the operating system. Unlike RAM, it keeps its data when the phone is off. It is the number you see as 128 GB or 256 GB."
    },
    camera: {
        label: "Back camera",
        text: "The back camera takes photos and videos. Its two lenses focus light onto image sensors, and the flash next to them adds light in dark places. The raised bump holds the lenses and the sensors behind them."
    },
    frontcam: {
        label: "Front camera",
        text: "The front camera sits in a small hole in the screen. It is used for selfies and video calls. On some phones it also helps with face unlock."
    },
    sim: {
        label: "SIM tray",
        text: "The SIM tray holds the SIM card. The SIM card identifies you to the mobile network so you can call, text and use mobile data. The tray slides out of the side of the frame."
    },
    speaker: {
        label: "Speaker",
        text: "The speaker plays sound such as music, ringtones and the other person's voice on speakerphone. It turns electrical signals into vibrations of the air."
    },
    mic: {
        label: "Microphone",
        text: "The microphone picks up your voice for calls, recordings and voice assistants. It turns sound into an electrical signal the phone can process."
    },
    vibration: {
        label: "Vibration motor",
        text: "The vibration motor makes the phone buzz for calls, alerts and touch feedback. It moves a small weight to shake the phone."
    }
};

const categories = {
    "Shell": ["display", "back", "frame"],
    "Power": ["battery", "coil", "port"],
    "Brain": ["board", "soc", "ram", "storage"],
    "Cameras": ["camera", "frontcam"],
    "Controls": ["sim", "speaker", "mic", "vibration"]
};

const parts = {};

let phone = null;
let selectedName = null;
let currentCategory = "Shell";
let showAllParts = false;


const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    45,
    viewer.clientWidth / viewer.clientHeight,
    0.1,
    100
);

camera.position.set(0, 0, 9);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(viewer.clientWidth, viewer.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;

viewer.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(
    camera,
    renderer.domElement
);

controls.enablePan = false;
controls.enableDamping = true;
controls.minDistance = 1.5;
controls.maxDistance = 15;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.5;

const defaultCameraPosition = camera.position.clone();
const defaultTarget = controls.target.clone();



const studio = new THREE.Scene();
studio.background = new THREE.Color(0x0c0d10);

const panels = [
    [10, 6, 0, 9, 0, Math.PI / 2, 0, 6],
    [6, 8, -9, 0, 0, 0, Math.PI / 2, 4],
    [6, 8, 9, 0, 0, 0, Math.PI / 2, 4],
    [8, 4, 2, 2, 9, 0, 0, 5],
    [8, 4, -2, 2, -9, 0, 0, 5]
];

panels.forEach(function (p) {
    const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(p[0], p[1]),
        new THREE.MeshBasicMaterial({
            color: new THREE.Color(p[7], p[7], p[7]),
            side: THREE.DoubleSide
        })
    );

    panel.position.set(p[2], p[3], p[4]);
    panel.rotation.set(p[5], p[6], 0);

    studio.add(panel);
});

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(studio).texture;
pmrem.dispose();

// ----------------------------------------
// LIGHTING
// ----------------------------------------

const keyLight = new THREE.DirectionalLight(0xffffff, 0.8);

keyLight.position.set(3, 6, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -5;
keyLight.shadow.camera.right = 5;
keyLight.shadow.camera.top = 5;
keyLight.shadow.camera.bottom = -5;
keyLight.shadow.bias = -0.0005;
keyLight.shadow.normalBias = 0.02;

scene.add(keyLight);

const backLight = new THREE.DirectionalLight(0xffffff, 0.7);
backLight.position.set(-3, 4, -6);

scene.add(backLight);


const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.ShadowMaterial({
        opacity: 0.35
    })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.76;
ground.receiveShadow = true;

scene.add(ground);



function isInsidePart(node) {
    let current = node;

    while (current) {
        if (descriptions[current.name]) {
            return true;
        }

        current = current.parent;
    }

    return false;
}


const loader = new THREE.GLTFLoader();

loader.load(
    "phone.glb?v=" + Date.now(),

    function (gltf) {
        phone = gltf.scene;
        scene.add(phone);

        const names = [];

        phone.traverse(function (child) {
            names.push(child.name);

            if (descriptions[child.name] && !parts[child.name]) {
                parts[child.name] = child;
            }

            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;

                if (child.name === "display") {
                    child.material.roughness = 0.05;
                }

                if (child.name === "back") {
                    child.material.roughness = 0.4;
                    child.material.color.setRGB(0.06, 0.06, 0.065);
                }

                if (child.name === "frame") {
                    child.material.roughness = 0.35;
                    child.material.metalness = 0.9;
                }

                if (!isInsidePart(child)) {
                    child.visible = false;
                }
            }
        });

        console.log("Names in the file:", names);
        console.log("Parts found:", Object.keys(parts).length);

        const countBox = document.getElementById("part-count");

        if (countBox) {
            countBox.textContent = Object.keys(parts).length;
        }

        makeCategoryButtons();
        showCategory("Shell");
        showAllParts = true;
        nameBox.textContent = "Full device";
        textBox.textContent = "All the components are assembled. Choose a category to explore its parts, then select one to learn what it does.";
        updateModelVisibility();
    },

    undefined,

    function (error) {
        console.error("Unable to load phone model:", error);
    }
);


const backSide = ["battery", "coil", "camera"];

function focusOn(part, name) {
    let direction = camera.position
        .clone()
        .sub(controls.target)
        .normalize();

    let center = new THREE.Vector3(0, 0, 0);
    let distance = 9;

    if (part) {
        const box = new THREE.Box3().setFromObject(part);

        center = box.getCenter(new THREE.Vector3());

        const size = box.getSize(new THREE.Vector3());

        distance = Math.max(
            size.x,
            size.y,
            size.z
        ) * 2.5;

        distance = Math.max(distance, 2);

        if (backSide.includes(name)) {
            direction = new THREE.Vector3(0, 0.3, -1).normalize();
        }

        if (name === "sim") {
            direction = new THREE.Vector3(-1, 0.2, 0.3).normalize();
        }
    }

    controls.target.copy(center);

    camera.position
        .copy(center)
        .add(direction.multiplyScalar(distance));
}

function resetCameraPosition() {
    controls.target.copy(defaultTarget);
    camera.position.copy(defaultCameraPosition);
}


function updateModelVisibility() {
    const categoryParts = categories[currentCategory] || [];

    Object.keys(parts).forEach(function (key) {
        if (showAllParts) {
            parts[key].visible = true;
        } else if (selectedName) {
            parts[key].visible = key === selectedName;
        } else {
            parts[key].visible =
                categoryParts.includes(key) || key === "frame";
        }
    });
}


function makeCategoryButtons() {
    categoryBox.innerHTML = "";

    for (const categoryName in categories) {
        const button = document.createElement("button");

        button.className = "category-button";
        button.type = "button";
        button.textContent = categoryName;

        button.addEventListener("click", function () {
            showCategory(categoryName);
        });

        categoryBox.appendChild(button);
    }
}


function makePartButtons() {
    partBox.innerHTML = "";

    categories[currentCategory].forEach(function (partName) {
        const button = document.createElement("button");

        button.className = "part-button";
        button.type = "button";
        button.textContent = descriptions[partName].label;

        if (partName === selectedName) {
            button.classList.add("active");
        }

        button.addEventListener("click", function () {
            selectPart(partName);
        });

        partBox.appendChild(button);
    });
}


function selectPart(name) {
    if (!categories[currentCategory].includes(name)) {
        return;
    }

    showAllParts = false;

    if (selectedName === name) {
        selectedName = null;
        currentPartIndex = -1;

        nameBox.textContent = currentCategory + " Overview";

        textBox.textContent =
            "Explore the components in this category. Select a component to learn more about its location and function.";

        updateModelVisibility();
        resetCameraPosition();

        makePartButtons();
        updateCarousel();

        return;
    }

    selectedName = name;

    currentPartIndex = categories[currentCategory].indexOf(name);

    nameBox.textContent = descriptions[name].label;
    textBox.textContent = descriptions[name].text;

    updateModelVisibility();
    focusOn(parts[name], name);

    makePartButtons();
    updateCarousel();
}


function showCategory(categoryName) {
    if (!categories[categoryName]) {
        return;
    }

    currentCategory = categoryName;

   
    selectedName = null;
    currentPartIndex = -1;
    showAllParts = false;

    nameBox.textContent = categoryName + " Overview";

    textBox.textContent =
        "Explore the components in this category. Select a component to learn more about its location and function.";

    resetCameraPosition();

    updateModelVisibility();

    makePartButtons();

    categoryBox.querySelectorAll(".category-button").forEach(function (button) {
        button.classList.toggle(
            "active",
            button.textContent === categoryName
        );
    });

    updateCarousel();
}


function updateCarousel() {
    const categoryParts = categories[currentCategory] || [];

    carouselCategory.textContent = currentCategory.toUpperCase();

    if (selectedName) {
        currentPartIndex = categoryParts.indexOf(selectedName);
    } else {
        currentPartIndex = -1;
    }

    const position = currentPartIndex === -1
        ? 0
        : currentPartIndex + 1;

    carouselPosition.textContent =
        position + " / " + categoryParts.length;

    carouselPrev.disabled = categoryParts.length === 0;
    carouselNext.disabled = categoryParts.length === 0;
}

function moveCarousel(direction) {
    const categoryParts = categories[currentCategory];

    if (!categoryParts || categoryParts.length === 0) {
        return;
    }

    let nextIndex;

    if (currentPartIndex === -1) {
        nextIndex = direction === 1
            ? 0
            : categoryParts.length - 1;
    } else {
        nextIndex =
            (currentPartIndex + direction + categoryParts.length) %
            categoryParts.length;
    }

    const nextPart = categoryParts[nextIndex];

    
    selectedName = null;
    selectPart(nextPart);
}

carouselPrev.addEventListener("click", function () {
    moveCarousel(-1);
});

carouselNext.addEventListener("click", function () {
    moveCarousel(1);
});


function resetPhoneView() {
    selectedName = null;
    currentPartIndex = -1;
    showAllParts = true;
    currentCategory = "Shell";

    resetCameraPosition();

    controls.autoRotate = true;

    nameBox.textContent = "Full device";

    textBox.textContent =
        "All the components are assembled. Choose a category to explore its parts, then select one to learn what it does.";

    updateModelVisibility();

    makePartButtons();

    categoryBox.querySelectorAll(".category-button").forEach(function (button) {
        button.classList.toggle(
            "active",
            button.textContent === "Shell"
        );
    });

    updateCarousel();
}

if (resetButton) {
    resetButton.addEventListener("click", resetPhoneView);
}



function animate() {
    requestAnimationFrame(animate);

    controls.update();

    renderer.render(scene, camera);
}

animate();



window.addEventListener("resize", function () {
    const width = viewer.clientWidth;
    const height = viewer.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
});
