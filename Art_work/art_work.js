document.querySelectorAll(".image-wrapper").forEach(wrapper => {
  const cursor = wrapper.querySelector(".cursor-view");

  let mouseX = 0;
  let mouseY = 0;
  let currentX = 0;
  let currentY = 0;

  const speed = 0.12;

  function animate() {
    currentX += (mouseX - currentX) * speed;
    currentY += (mouseY - currentY) * speed;

    cursor.style.left = `${currentX}px`;
    cursor.style.top = `${currentY}px`;

    requestAnimationFrame(animate);
  }

  animate();

  wrapper.addEventListener("mouseenter", () => {
    cursor.style.opacity = 1;
  });

  wrapper.addEventListener("mousemove", (e) => {
    const rect = wrapper.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  wrapper.addEventListener("mouseleave", () => {
    cursor.style.opacity = 0;
  });
});

/* =========================
   CLICK → OPEN LINK
========================= */
document.querySelectorAll(".card").forEach(card => {
  card.addEventListener("click", () => {
    const link = card.dataset.link;
    if (link) {
      window.open(link, "_blank");
    }
  });
});
