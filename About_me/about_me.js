/* ================= CANVAS DRAW ================= */
const canvas = document.getElementById("drawCanvas");
const ctx = canvas.getContext("2d");
const clearBtn = document.getElementById("clearBtn");
const customColor = document.getElementById("customColor");

let drawing = false;
let currentColor = "#000000";

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
}
window.addEventListener("load", resizeCanvas);
window.addEventListener("resize", resizeCanvas);

function getMousePos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

canvas.addEventListener("mousedown", e => {
  drawing = true;
  const pos = getMousePos(e);
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
});

canvas.addEventListener("mousemove", e => {
  if (!drawing) return;
  const pos = getMousePos(e);
  ctx.strokeStyle = currentColor;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
});

canvas.addEventListener("mouseup", () => drawing = false);
canvas.addEventListener("mouseleave", () => drawing = false);

/* ================= COLORS ================= */
document.querySelectorAll(".clr").forEach(box => {
  box.style.background = box.dataset.color;
  box.onclick = () => {
    currentColor = box.dataset.color;
    document.querySelector(".clr.active")?.classList.remove("active");
    box.classList.add("active");
  };
});

customColor.oninput = e => {
  currentColor = e.target.value;
  document.querySelector(".clr.active")?.classList.remove("active");
};

/* ================= SUPER POP COLOR SYSTEM ================= */
const superPopPalette = [
  "#FF2DAB", "#00D2FF", "#14FF00", "#FFD300", "#FF5E00",
  "#8F00FF", "#00FFC2", "#FF0040", "#FF96FF", "#57FFDB",
  "#F6FF00", "#BDFF00", "#FF006E", "#3A86FF", "#FB5607",
  "#70E000", "#FF0054", "#CCFF33", "#9EF01A", "#38B000"
];

function getPopColor() {
  return superPopPalette[Math.floor(Math.random() * superPopPalette.length)];
}

/* ================= STICKER SYSTEM (FIX BIẾN MẤT + INFINITE) ================= */
const stickerPanel = document.querySelector(".sticker_panel");
const canvasWrapper = document.querySelector(".image_wrapper");
const initialStickerHTML = stickerPanel.innerHTML;

let activeSticker = null;
let offsetX = 0, offsetY = 0;
let startX = 0, startY = 0;
let rafId = null;
let latestX = 0;
let latestY = 0;

function initStickers() {
  const allStickers = document.querySelectorAll(".shape_sticker, .text_sticker");

  allStickers.forEach(sticker => {
    if (!sticker.dataset.colored) {
      if (sticker.classList.contains("shape_sticker")) {
        sticker.style.color = getPopColor();
      } else {
        sticker.style.background = getPopColor();
        sticker.style.color = "#000";
      }
      sticker.dataset.colored = "true";
    }

    sticker.onmousedown = e => {
      // FIX: Chỉ kích hoạt kéo nếu sticker đang ở trong panel hoặc đã dán trên canvas
      activeSticker = sticker;
      startX = e.clientX;
      startY = e.clientY;

      const rect = sticker.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;

      latestX = rect.left;
      latestY = rect.top;
      
      e.preventDefault();
    };
  });
}

initStickers();

/* ================= DRAG LOGIC ================= */
document.addEventListener("mousemove", e => {
  if (!activeSticker) return;

  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  
  // Tránh lỗi click nhẹ bị mất: Chỉ drag khi di chuyển hơn 6px
  if (!activeSticker.dataset.dragging && Math.hypot(dx, dy) < 6) return;

  latestX = e.clientX - offsetX;
  latestY = e.clientY - offsetY;

  if (!activeSticker.dataset.dragging) {
    activeSticker.dataset.dragging = "true";
    
    // INFINITE LOGIC: Khi kéo 1 cái ra khỏi hàng, ngay lập tức tạo 1 cái thay thế
    if (activeSticker.parentElement.classList.contains("sticker_row")) {
      const clone = activeSticker.cloneNode(true);
      // Reset trạng thái cho bản sao mới
      delete clone.dataset.colored; 
      delete clone.dataset.dragging;
      
      activeSticker.parentElement.insertBefore(clone, activeSticker);
      initStickers(); // Gán sự kiện cho bản sao mới
    }

    activeSticker.style.position = "fixed";
    activeSticker.style.left = "0px";
    activeSticker.style.top = "0px";
    activeSticker.style.zIndex = 9999;
    activeSticker.style.willChange = "transform";
    activeSticker.style.pointerEvents = "none"; 
  }

  if (!rafId) {
    rafId = requestAnimationFrame(() => {
      if (activeSticker) {
        activeSticker.style.transform = `translate3d(${latestX}px, ${latestY}px, 0)`;
      }
      rafId = null;
    });
  }
});

/* ================= DROP LOGIC ================= */
document.addEventListener("mouseup", (e) => {
  if (!activeSticker) return;

  if (activeSticker.dataset.dragging) {
    const canvasRect = canvasWrapper.getBoundingClientRect();
    
    const isInside = (
      e.clientX >= canvasRect.left &&
      e.clientX <= canvasRect.right &&
      e.clientY >= canvasRect.top &&
      e.clientY <= canvasRect.bottom
    );

    if (isInside) {
      // Tính toán tọa độ dán
      const finalLeft = e.clientX - canvasRect.left - offsetX;
      const finalTop = e.clientY - canvasRect.top - offsetY;

      canvasWrapper.appendChild(activeSticker);
      activeSticker.style.position = "absolute";
      activeSticker.style.left = finalLeft + "px";
      activeSticker.style.top = finalTop + "px";
      activeSticker.style.transform = "none";
      activeSticker.style.pointerEvents = "auto"; // Cho phép kéo lại sau khi dán
    } else {
      activeSticker.remove(); // Thả ra ngoài thì biến mất
    }
    
    activeSticker.style.willChange = "auto";
    activeSticker.style.zIndex = 10;
    delete activeSticker.dataset.dragging;
  }

  activeSticker = null;
});

/* ================= RESET ================= */
clearBtn.onclick = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const placed = canvasWrapper.querySelectorAll(".shape_sticker, .text_sticker");
  placed.forEach(s => s.remove());
  
  // Panel giữ nguyên vì chúng ta dùng cơ chế insertBefore vô tận
};
// Thêm vào sau các sự kiện mousedown/mousemove
canvas.addEventListener("touchstart", e => {
  const touch = e.touches[0];
  const mouseEvent = new MouseEvent("mousedown", {
    clientX: touch.clientX,
    clientY: touch.clientY
  });
  canvas.dispatchEvent(mouseEvent);
}, { passive: false });

canvas.addEventListener("touchmove", e => {
  const touch = e.touches[0];
  const mouseEvent = new MouseEvent("mousemove", {
    clientX: touch.clientX,
    clientY: touch.clientY
  });
  canvas.dispatchEvent(mouseEvent);
  e.preventDefault(); // Ngăn trang web bị cuộn khi đang vẽ
}, { passive: false });

canvas.addEventListener("touchend", () => {
  const mouseEvent = new MouseEvent("mouseup", {});
  canvas.dispatchEvent(mouseEvent);
});