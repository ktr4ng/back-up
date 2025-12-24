document.addEventListener("DOMContentLoaded", () => {

  const gridArray = [
    ['T','A','L','K','A','T','I','V','E','S'],
    ['Q','C','Z','M','P','L','B','N','O','U'],
    ['R','Y','U','G','H','J','K','L','D','P'],
    ['N','F','M','R','Z','X','C','V','B','P'],
    ['W','O','A','N','I','T','S','E','Q','O'],
    ['H','G','L','B','C','O','Z','Y','X','R'],
    ['D','V','Q','S','E','T','U','P','O','T'],
    ['P','N','O','H','L','K','M','S','A','I'],
    ['Z','X','C','V','B','N','M','Q','W','V'],
    ['M','J','H','Y','U','I','O','P','A','E']
  ];

  const words = {
    talkative: {
      coords: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8]],
      className: "word-talkative"
    },
    curious: {
      coords: [[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7]],
      className: "word-curious"
    },
    supportive: {
      coords: [[0,9],[1,9],[2,9],[3,9],[4,9],[5,9],[6,9],[7,9],[8,9],[9,9]],
      className: "word-supportive"
    }
  };

  const gridEl = document.getElementById("grid");
  const lockedWords = new Set(); // 👉 lưu những từ đã click

  /* BUILD GRID */
  function buildGrid() {
    gridEl.innerHTML = "";
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.r = r;
        cell.dataset.c = c;
        cell.textContent = gridArray[r][c];
        gridEl.appendChild(cell);
      }
    }
  }

  /* MARK WORDS */
  function markWords() {
    Object.values(words).forEach(word => {
      word.coords.forEach(([r, c]) => {
        const cell = document.querySelector(
          `.cell[data-r="${r}"][data-c="${c}"]`
        );
        if (cell) cell.classList.add(word.className);
      });
    });
  }

  /* REVEAL / HIDE */
  function revealWord(key) {
    words[key].coords.forEach(([r, c]) => {
      const cell = document.querySelector(
        `.cell[data-r="${r}"][data-c="${c}"]`
      );
      if (cell) cell.classList.add("revealed");
    });
  }

  function hideWord(key) {
    if (lockedWords.has(key)) return; // ❌ đã click thì không ẩn

    words[key].coords.forEach(([r, c]) => {
      const cell = document.querySelector(
        `.cell[data-r="${r}"][data-c="${c}"]`
      );
      if (cell) cell.classList.remove("revealed");
    });
  }

  /* KEYWORD INTERACTION */
  document.querySelectorAll(".word-item").forEach(item => {
    const key = item.dataset.key;

    // hover → preview
    item.addEventListener("mouseenter", () => {
      if (!lockedWords.has(key)) revealWord(key);
    });

    item.addEventListener("mouseleave", () => {
      hideWord(key);
    });

    // click → giữ hiện
    item.addEventListener("click", () => {
      if (lockedWords.has(key)) {
        lockedWords.delete(key);   // click lần nữa → tắt
        hideWord(key);
        item.classList.remove("active");
      } else {
        lockedWords.add(key);      // click → khóa
        revealWord(key);
        item.classList.add("active");
      }
    });
  });

  buildGrid();
  markWords();
});
