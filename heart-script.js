// LƯU Ý QUAN TRỌNG: CẬP NHẬT MẢNG NÀY VỚI ĐƯỜNG DẪN ĐẾN CÁC ẢNH CỦA NGƯỜI BẠN YÊU
const imageUrls = [
    'assets/image1.png',
    'assets/image2.png',
    'assets/image3.png',
    'assets/image4.png',
    'assets/image5.png',
    'assets/image6.png',
    'assets/image7.png',
    'assets/image8.png',
    'assets/image2.png',
    'assets/image1.png',
    'assets/image1.png',
    'assets/image2.png',
    'assets/image3.png',
    'assets/image4.png',
    'assets/image5.png',
    'assets/image6.png',
    'assets/image7.png',
    'assets/image8.png',
    'assets/image2.png',
    'assets/image1.png',
    // Thêm nhiều ảnh hơn nữa tại đây...
];

let scene, camera, renderer, objects = [];
let raycaster, mouse;
let controls;
let selectedObject = null; 
const radius = 300; 
const clock = new THREE.Clock(); 

function init() {
    // 1. Khung cảnh (Scene)
    scene = new THREE.Scene();
    
    // Thêm Ngôi sao
    const starGeometry = new THREE.BufferGeometry();
    const starVertices = [];
    for (let i = 0; i < 1500; i++) {
        const x = (Math.random() - 0.5) * 3000;
        const y = (Math.random() - 0.5) * 3000;
        const z = (Math.random() - 0.5) * 3000;
        starVertices.push(x, y, z);
    }
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 2 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // 2. Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 10000);
    camera.position.z = 800; 

    // 3. Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0); 
    document.body.appendChild(renderer.domElement);
    
    // 4. Ánh sáng
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(0, 1, 1).normalize();
    scene.add(directionalLight);


    // 5. TẠO HÀNH TINH TRÁI TIM VÀ VÀNH ĐAI
    const heartGeometry = new THREE.SphereGeometry(radius * 0.4, 32, 32);
    const heartMaterial = new THREE.MeshPhongMaterial({ 
        color: 0xff69b4, 
        emissive: 0xff1493, 
        shininess: 100 
    });
    const heartPlanet = new THREE.Mesh(heartGeometry, heartMaterial);
    
    const ringGeometry = new THREE.RingGeometry(radius * 0.5, radius * 0.6, 64);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xff69b4, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
    const heartRing = new THREE.Mesh(ringGeometry, ringMaterial);
    heartRing.rotation.x = Math.PI / 2; 
    
    scene.add(heartPlanet);
    scene.add(heartRing);
    objects.push(heartPlanet, heartRing); 


    // 6. Tạo các bức ảnh xung quanh 
    createPhotoSphere(imageUrls);

    // 7. KHỞI TẠO ORBIT CONTROLS
    if (THREE.OrbitControls) {
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true; 
        controls.dampingFactor = 0.05;
        controls.enablePan = false; 
    }
    
    // 8. KHỞI TẠO RAYCASTER
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    window.addEventListener('click', onDocumentClick, false);

    window.addEventListener('resize', onWindowResize, false);
}

// Hàm sắp xếp ảnh lên một mặt cầu
function createPhotoSphere(urls) {
    const phiStep = Math.PI * (3 - Math.sqrt(5)); 
    const numImages = urls.length;

    urls.forEach((url, index) => {
        
        const y = 1 - (index / (numImages - 1)) * 2; 
        const r = Math.sqrt(1 - y * y);
        const theta = index * phiStep;
        
        const x = Math.cos(theta) * r * radius;
        const z = Math.sin(theta) * r * radius;

        const loader = new THREE.TextureLoader();
        loader.load(url, (texture) => {
            const material = new THREE.MeshBasicMaterial({ 
                map: texture, 
                side: THREE.DoubleSide 
            });
            
            const geometry = new THREE.PlaneGeometry(120, 120); 
            const photoMesh = new THREE.Mesh(geometry, material);

            photoMesh.position.set(x * 1.5, y * radius * 1.5, z * 1.5); 
            photoMesh.lookAt(new THREE.Vector3(0, 0, 0)); 
            
            photoMesh.rotation.z = Math.random() * Math.PI * 2;
            
            // LƯU TRỮ DỮ LIỆU BAN ĐẦU
            photoMesh.userData = { 
                id: index, 
                url: url, 
                isPhoto: true, 
                initialPosition: photoMesh.position.clone(),
                initialRotation: photoMesh.rotation.clone(),
                parentGroup: photoMesh
            };
            
            scene.add(photoMesh);
            objects.push(photoMesh);
        },
        undefined, 
        (err) => {
            console.error('Lỗi khi tải ảnh:', url, err);
        });
    });
}

// Xử lý sự kiện CLICK
function onDocumentClick(event) {
    if (controls && controls.state !== -1) return; 

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(objects.filter(obj => obj.userData.isPhoto));

    if (intersects.length > 0) {
        const clickedMesh = intersects[0].object;

        if (selectedObject === clickedMesh) {
            resetSelectedPhoto();
        } else {
            selectPhoto(clickedMesh);
        }
    } else if (selectedObject) {
        resetSelectedPhoto();
    }
}

// Hàm chọn và phóng to ảnh
function selectPhoto(mesh) {
    if (selectedObject) {
        resetSelectedPhoto();
    }
    
    selectedObject = mesh;

    if (controls) controls.enabled = false; 

    // Chuyển vị trí ảnh được chọn đến trung tâm và gần camera
    gsap.to(selectedObject.position, {
        duration: 1.5,
        x: 0,
        y: 0,
        z: 300, 
    });
    
    // Phóng to ảnh để xem chi tiết
    gsap.to(selectedObject.scale, {
        duration: 1.5,
        x: 2.5, 
        y: 2.5,
        z: 2.5
    });
    
    // Xoay thẳng ảnh về phía camera
    gsap.to(selectedObject.rotation, {
        duration: 1.5,
        x: 0,
        y: 0,
        z: 0
    });
    
    document.getElementById('love-title').innerText = "Kỷ niệm của chúng ta ❤️ (Click lại để tiếp tục)";
}

// Hàm reset ảnh về trạng thái ban đầu
function resetSelectedPhoto() {
    if (!selectedObject) return;

    if (controls) controls.enabled = true; 

    // Trả ảnh về vị trí và kích thước ban đầu 
    gsap.to(selectedObject.position, {
        duration: 1.5,
        x: selectedObject.userData.initialPosition.x,
        y: selectedObject.userData.initialPosition.y,
        z: selectedObject.userData.initialPosition.z
    });
    
    gsap.to(selectedObject.scale, {
        duration: 1.5,
        x: 1,
        y: 1,
        z: 1
    });

    // Trả ảnh về góc xoay ban đầu
    gsap.to(selectedObject.rotation, {
        duration: 1.5,
        x: selectedObject.userData.initialRotation.x,
        y: selectedObject.userData.initialRotation.y,
        z: selectedObject.userData.initialRotation.z
    });
    
    selectedObject = null;
    document.getElementById('love-title').innerText = "Yêu Em ❤️";
}


function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta(); 

    // Xoay toàn bộ cảnh liên tục (giữ các ảnh chưa chọn tiếp tục chạy)
    scene.rotation.y += 0.003; 
    scene.rotation.x += 0.0005;
    
    if (controls) controls.update(); 

    renderer.render(scene, camera);
}

window.onload = function() {
    if (typeof gsap === 'undefined' || typeof THREE.OrbitControls === 'undefined') {
        alert("Lỗi: Vui lòng kiểm tra lại file heart.html, bạn cần nhúng thư viện GSAP và OrbitControls.");
    }
    init();
    animate();
}