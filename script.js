// Nội dung Pop-up
const popupText = `Hôm nay là 20/10 một ngày đặc biệt dành cho những người con gái đặc biệt.
Em là một trong số đó dịu dàng, ấm áp và luôn mang lại cảm giác dễ chịu cho những người xung quanh.
`;

// Các thông điệp xuất hiện sau khi đóng pop-up
const flowerMessages = [
    "Chúc em một ngày mới thật tươi đẹp!",
    "Cười lên nhé! Hôm nay là một ngày tuyệt vời!",
    "Gửi đến em một cái ôm thật ấm áp",
    "Em là người đặc biệt và đáng yêu lắm đấy!",
    "Chúc em luôn may mắn và thành công",
    "Cảm ơn em đã luôn là chính mình ❤️"
];

// Danh sách các ảnh nhỏ chạy ngang (sử dụng lại ảnh 3D)
const runningImageUrls = [
    'assets/boy-image1.jpg',
    'assets/boy-image2.jpg',
    'assets/boy-image3.jpg',
    'assets/boy-image4.jpg',
    'assets/boy-image5.jpg',
    'assets/boy-image6.jpg',
    'assets/boy-image7.jpg',
    'assets/boy-image8.jpg',
    'assets/boy-image29.jpg',
    'assets/boy-image10.jpg',
    // Đảm bảo bạn có đủ ảnh trong thư mục 'assets'
];

let currentMessageIndex = 0;

// 1. Chuyển từ trang chú thỏ sang trang bó hoa
function showFlowerPage() {
    document.getElementById('initial-page').style.display = 'none';
    const flowerPage = document.getElementById('flower-page');
    flowerPage.style.display = 'block';
    
    // Bắt đầu hiệu ứng ảnh chạy ngang
    startRunningPhotos(); 
    
    // Tự động hiển thị Modal Pop-up sau khi chuyển trang
    setTimeout(showModal, 1000); 
}

// 2. Hiển thị Pop-up và hiệu ứng gõ chữ
function showModal() {
    const modal = document.getElementById('message-modal');
    modal.style.display = 'block';
    typeMessage(popupText, 'typed-message', () => {
        // Sau khi gõ xong, chờ người dùng nhấn nút
    });
}

// 3. Đóng Pop-up và bắt đầu hiển thị các dòng chúc
function closeModal() {
    document.getElementById('message-modal').style.display = 'none';
    
    // Gán sự kiện click vào bó hoa để hiển thị thông điệp tiếp theo
    const flowerImage = document.getElementById('flower-image');
    flowerImage.onclick = showNextFlowerMessage; 

    // Hiển thị thông điệp đầu tiên ngay sau khi đóng modal
    showNextFlowerMessage();
}

// 4. Hiển thị các tin nhắn lần lượt
function showNextFlowerMessage() {
    if (currentMessageIndex < flowerMessages.length) {
        const messageText = flowerMessages[currentMessageIndex];
        const container = document.getElementById('flower-messages');
        
        // Tạo div mới cho tin nhắn
        const newMsg = document.createElement('div');
        newMsg.className = 'flower-message';
        container.appendChild(newMsg);
        
        // Hiệu ứng gõ chữ cho tin nhắn mới
        typeMessage(messageText, newMsg, () => {
            newMsg.style.opacity = '1';
        });

        currentMessageIndex++;

    } else {
        // Hết tin nhắn, chuyển sang trang 3D
        // Dừng hiệu ứng ảnh chạy ngay trước khi chuyển trang
        document.getElementById('running-photos-container').style.display = 'none';
        
        setTimeout(() => {
            window.location.href = 'heart.html';
        }, 1500); 
    }
}


// Hàm gõ chữ (Typing Effect)
function typeMessage(text, element, callback) {
    let i = 0;
    let targetElement;
    
    if (typeof element === 'string') {
        targetElement = document.getElementById(element);
    } else {
        targetElement = element;
    }

    targetElement.innerHTML = ''; 

    function typing() {
        if (i < text.length) {
            targetElement.innerHTML += text.charAt(i); 
            i++;
            setTimeout(typing, 50); // Tốc độ gõ chữ
        } else if (callback) {
            callback();
        }
    }
    typing();
}

// Hàm tạo hiệu ứng ảnh chạy
function startRunningPhotos() {
    const container = document.getElementById('running-photos-container');
    container.style.display = 'block'; // Đảm bảo container được hiển thị
    const totalDuration = 10; // Tổng thời gian chạy (giây)

    // Clear nội dung cũ (nếu có)
    container.innerHTML = ''; 

    // Lặp qua danh sách ảnh để tạo hiệu ứng
    runningImageUrls.forEach((url, index) => {
        const img = document.createElement('img');
        img.src = url;
        img.className = 'running-photo';
        
        // Vị trí dọc ngẫu nhiên trên màn hình
        const randomTop = Math.random() * 90; 
        img.style.top = `${randomTop}vh`;

        // Kích thước ngẫu nhiên nhẹ
        const randomSize = 40 + Math.random() * 30; // 40px đến 70px
        img.style.width = `${randomSize}px`;
        img.style.height = `${randomSize}px`;
        
        // Thời gian hoạt ảnh ngẫu nhiên để tạo sự đa dạng
        const duration = totalDuration + Math.random() * 5; // 10s - 15s
        img.style.animation = `run-across ${duration}s linear ${index * 0.5}s infinite`; 
        
        container.appendChild(img);
    });
}


// Bắt đầu chương trình
document.addEventListener('DOMContentLoaded', () => {
    // Chỉ hiển thị trang ban đầu khi tải xong
    document.getElementById('initial-page').style.display = 'block';
});