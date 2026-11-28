const viewer = document.getElementById("viewer");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x30343f);

const camera = new THREE.PerspectiveCamera(45, viewer.clientWidth / viewer.clientHeight, 0.1, 100);
camera.position.set(0, 0, 9);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(viewer.clientWidth, viewer.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
viewer.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.enableDamping = true;
controls.minDistance = 4;
controls.maxDistance = 15;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.5;

const pmrem = new THREE.PMREMGenerator(renderer);
const studio = new THREE.Scene();
studio.background = new THREE.Color(0x0c0d10);

function addPanel(width, height, x, y, z, rotX, rotY, brightness) {
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(brightness, brightness, brightness),
      side: THREE.DoubleSide
    })
  );
  panel.position.set(x, y, z);
  panel.rotation.set(rotX, rotY, 0);
  studio.add(panel);
}

addPanel(10, 6, 0, 9, 0, Math.PI / 2, 0, 6);
addPanel(6, 8, -9, 0, 0, 0, Math.PI / 2, 4);
addPanel(6, 8, 9, 0, 0, 0, Math.PI / 2, 4);
addPanel(8, 4, 2, 2, 9, 0, 0, 5);
addPanel(8, 4, -2, 2, -9, 0, 0, 5);

scene.environment = pmrem.fromScene(studio).texture;

const keyLight = new THREE.DirectionalLight(0xffffff, 0.8);
keyLight.position.set(3, 6, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -5;
keyLight.shadow.camera.right = 5;
keyLight.shadow.camera.top = 5;
keyLight.shadow.camera.bottom = -5;
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 20;
keyLight.shadow.bias = -0.0005;
keyLight.shadow.normalBias = 0.02;
scene.add(keyLight);

const backLight = new THREE.DirectionalLight(0xffffff, 0.7);
backLight.position.set(-3, 4, -6);
scene.add(backLight);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.ShadowMaterial({ opacity: 0.35 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.76;
ground.receiveShadow = true;
scene.add(ground);

const finish = {
  display: { roughness: 0.05, metalness: 0.0 },
  back:    { roughness: 0.4,  metalness: 0.0, color: [0.06, 0.06, 0.065] },
  frame:   { roughness: 0.35, metalness: 0.9 }
};
const descriptions = {
  display: { label: "Display", text: "The display is the touchscreen on the front. It shows everything you see and senses your finger touches. A layer of tiny pixels under the glass makes the picture." },
  back: { label: "Back cover", text: "The back cover protects the parts inside from dust, scratches and knocks. It is usually made of glass or plastic. On phones with wireless charging, it must let the charging signal pass through." },
  frame: { label: "Frame", text: "The frame is the rim around the phone. It holds the display, back cover and inner parts together and keeps the phone rigid. Openings for the buttons, charger, speaker and microphone are cut into it." },
  battery: { label: "Battery", text: "The battery stores the electrical energy that powers the phone. Most phones use a flat lithium-ion battery. It is charged through the charging port or wirelessly." },
  board: { label: "Motherboard", text: "The motherboard is the main circuit board. It connects the processor, memory, storage and other parts so they can work together. It carries power and signals between them." },
  soc: { label: "Processor (SoC)", text: "The SoC, or system on a chip, is the brain of the phone. It runs the apps and the operating system and handles graphics and connections. Putting these functions on one chip saves space and power." },
  camera: { label: "Back camera", text: "The back camera takes photos and videos. Its lenses focus light onto an image sensor. The flash next to it adds light in dark places." },
  frontcam: { label: "Front camera", text: "The front camera sits in a small hole in the screen. It is used for selfies and video calls. On some phones it also helps with face unlock." },
  port: { label: "Charging port", text: "The charging port is the USB-C socket at the bottom. It charges the battery, transfers data and connects accessories like headphones." },
  speaker: { label: "Speaker", text: "The speaker plays sound such as music, ringtones and the other person's voice on speakerphone. It turns electrical signals into vibrations of the air." },
  mic: { label: "Microphone", text: "The microphone picks up your voice for calls, recordings and voice assistants. It turns sound into an electrical signal the phone can process." },
  sim: { label: "SIM tray", text: "The SIM tray holds the SIM card. The SIM card identifies you to the mobile network so you can call, text and use mobile data. The tray slides out of the side of the frame." },
  power: { label: "Power button", text: "The power button turns the screen on and off, and turns the phone on or off when held. It sits on the side, where your thumb can reach it." },
  volume: { label: "Volume buttons", text: "The volume buttons raise and lower the sound. They sit on the side of the frame. In some apps they also work as a camera shutter." },
  vibration: { label: "Vibration motor", text: "The vibration motor makes the phone buzz for calls, alerts and touch feedback. It moves a small weight to shake the phone." },
  coil: { label: "Wireless charging coil", text: "The wireless charging coil is a flat spiral of copper wire behind the back cover. It picks up energy from a charging pad without a cable. This is called inductive charging." },
  ram: { label: "RAM", text: "RAM is the short-term memory of the phone. It holds the apps and data you are using right now so the processor can reach them quickly. It is cleared when the phone turns off." },
  storage: { label: "Storage", text: "The storage chip keeps your files, photos, apps and the operating system. Unlike RAM, it keeps its data when the phone is off. It is the number you see as 128 GB or 256 GB." }
};

const parts = {};
let activeName = null;
const listDiv = document.getElementById("part-list");
const nameBox = document.getElementById("part-name");
const textBox = document.getElementById("part-text");

function setOpacity(object, opacity) {
  object.traverse(function (child) {
    if (child.isMesh) {
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach(function (material) {
        material.transparent = opacity < 1;
        material.opacity = opacity;
        material.depthWrite = opacity === 1;
        material.needsUpdate = true;
      });
    }
  });
}

function selectPart(name) {
  if (activeName === name) {
    activeName = null;
    Object.keys(parts).forEach(function (key) {
      setOpacity(parts[key], 1);
    });
    nameBox.textContent = "Select a part";
    textBox.textContent = "Pick a part from the list to see what it does.";
  } else {
    activeName = name;
    Object.keys(parts).forEach(function (key) {
      setOpacity(parts[key], key === name ? 1 : 0.12);
    });
    nameBox.textContent = descriptions[name].label;
    textBox.textContent = descriptions[name].text;
  }
  document.querySelectorAll(".part-button").forEach(function (button) {
    button.classList.toggle("active", button.dataset.name === activeName);
  });
}

function setupParts() {
  phone.children.forEach(function (child) {
    if (descriptions[child.name]) {
      parts[child.name] = child;
    }
  });
  console.log("Parts found:", Object.keys(parts).length);
  Object.keys(descriptions).forEach(function (name) {
    const button = document.createElement("button");
    button.className = "part-button";
    button.textContent = descriptions[name].label;
    button.dataset.name = name;
    button.addEventListener("click", function () {
      selectPart(name);
    });
    listDiv.appendChild(button);
  });
} 
let phone;
const loader = new THREE.GLTFLoader();
loader.load(
  "phone.glb",
  function (gltf) {
    phone = gltf.scene;
    scene.add(phone);
    phone.traverse(function (child) {
      if (child.isMesh) {
        console.log(child.name);
        child.castShadow = true;
        child.receiveShadow = true;
        if (finish[child.name]) {
          child.material.roughness = finish[child.name].roughness;
          child.material.metalness = finish[child.name].metalness;
          if (finish[child.name].color) {
            child.material.color.setRGB(finish[child.name].color[0], finish[child.name].color[1], finish[child.name].color[2]);
          }
        }
      }
        setupParts();});
  },
  undefined,
  function (error) {
    console.error(error);
  }
);

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener("resize", function () {
  camera.aspect = viewer.clientWidth / viewer.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(viewer.clientWidth, viewer.clientHeight);
});