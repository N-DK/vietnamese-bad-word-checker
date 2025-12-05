// Tạo tooltip element
let translationTooltip = null;
let analysisButton = null;

// Hàm tạo nút phân tích
function createAnalysisButton() {
  if (analysisButton) {
    document.body.removeChild(analysisButton);
  }

  analysisButton = document.createElement("button");
  analysisButton.id = "analysis-button";
  analysisButton.style.cssText = `
    position: absolute;
    background: linear-gradient(135deg, #3b82f6, #1d4ed8);
    color: white;
    padding: 10px 16px;
    border-radius: 50px;
    font-size: 14px;
    z-index: 9999;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
    border: none;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    font-weight: 600;
    cursor: pointer;
    display: none;
    align-items: center;
    gap: 8px;
    transition: all 0.2s ease;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
  `;

  analysisButton.innerHTML = `
    <svg style="width: 18px; height: 18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
    </svg>
    Phân tích độc hại
  `;

  analysisButton.addEventListener("mouseenter", () => {
    analysisButton.style.transform = "translateY(-2px)";
    analysisButton.style.boxShadow = "0 6px 16px rgba(59, 130, 246, 0.5)";
  });

  analysisButton.addEventListener("mouseleave", () => {
    analysisButton.style.transform = "translateY(0)";
    analysisButton.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.4)";
  });

  analysisButton.addEventListener("click", handleAnalysisButtonClick);

  document.body.appendChild(analysisButton);
}

// Hàm hiển thị nút phân tích
function showAnalysisButton(x, y, text) {
  if (!analysisButton) {
    createAnalysisButton();
  }

  // Lưu văn bản được chọn vào data attribute
  analysisButton.setAttribute("data-selected-text", text);

  // Hiển thị nút
  analysisButton.style.display = "flex";

  // Đặt vị trí nút
  const buttonRect = analysisButton.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  let posX = x;
  let posY = y + 20; // Offset xuống dưới chuột

  // Đảm bảo nút không vượt ra ngoài viewport
  if (posX + buttonRect.width > viewportWidth) {
    posX = viewportWidth - buttonRect.width - 20;
  }
  if (posY + buttonRect.height > viewportHeight) {
    posY = y - buttonRect.height - 20;
  }
  if (posX < 20) posX = 20;
  if (posY < 20) posY = 20;

  analysisButton.style.left = posX + "px";
  analysisButton.style.top = posY + "px";

  // Auto hide nút sau 3 giây
  setTimeout(() => {
    if (analysisButton.style.display === "flex") {
      hideAnalysisButton();
    }
  }, 3000);
}

// Hàm ẩn nút phân tích
function hideAnalysisButton() {
  if (analysisButton) {
    analysisButton.style.display = "none";
  }
}

// Hàm xử lý khi click vào nút phân tích
async function handleAnalysisButtonClick() {
  const selectedText = analysisButton.getAttribute("data-selected-text");

  if (!selectedText) {
    return;
  }

  // Ẩn nút
  hideAnalysisButton();

  // Hiển thị loading trong tooltip
  showTooltip(
    selectedText,
    "🔄 Đang phân tích...",
    parseInt(analysisButton.style.left),
    parseInt(analysisButton.style.top) + 50
  );

  try {
    // Phân tích văn bản
    const analysisResult = await analyzeToxicText(selectedText);

    // Hiển thị kết quả
    showTooltip(
      selectedText,
      analysisResult,
      parseInt(analysisButton.style.left),
      parseInt(analysisButton.style.top) + 50
    );
  } catch (error) {
    showTooltip(
      selectedText,
      { success: false, error: error.message },
      parseInt(analysisButton.style.left),
      parseInt(analysisButton.style.top) + 50
    );
  }
}

// Hàm tạo tooltip
function createTooltip() {
  if (translationTooltip) {
    document.body.removeChild(translationTooltip);
  }

  translationTooltip = document.createElement("div");
  translationTooltip.id = "translation-tooltip";
  translationTooltip.style.cssText = `
    position: absolute;
    background: #1f2937;
    color: white;
    padding: 20px;
    border-radius: 12px;
    font-size: 16px;
    z-index: 10000;
    max-width: 700px;
    min-width: 400px;
    box-shadow: 0 8px 30px rgba(0,0,0,0.5);
    border: 2px solid #374151;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    line-height: 1.5;
    display: none;
    word-wrap: break-word;
  `;

  // Thêm arrow cho tooltip
  translationTooltip.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 16px;">
      <div id="tooltip-header" style="display: flex; justify-content: space-between; align-items: center;">
        <div style="font-weight: 800; color: #60a5fa; font-size: 18px; display: flex; align-items: center; gap: 8px;">
          <svg style="width: 20px; height: 20px;" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clip-rule="evenodd"/>
          </svg>
          PHÂN TÍCH VĂN BẢN
        </div>
        <div id="overall-label" style="
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.5px;
        "></div>
      </div>
      
      <div>
        <div style="font-weight: 600; color: #d1d5db; font-size: 14px; margin-bottom: 8px;">VĂN BẢN ĐÃ CHỌN:</div>
        <div id="tooltip-original" style="
          font-size: 15px; 
          padding: 16px;
          background: #111827;
          border-radius: 8px;
          max-height: 150px;
          overflow-y: auto;
          line-height: 1.6;
          border: 1px solid #374151;
        "></div>
      </div>
      
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 8px;">
        <div style="text-align: center; padding: 12px; background: #111827; border-radius: 8px;">
          <div style="font-weight: 600; color: #f87171; font-size: 12px; margin-bottom: 6px;">CÂU ĐỘC HẠI</div>
          <div id="toxic-count" style="font-size: 28px; font-weight: 800; color: #f87171;"></div>
        </div>
        <div style="text-align: center; padding: 12px; background: #111827; border-radius: 8px;">
          <div style="font-weight: 600; color: #34d399; font-size: 12px; margin-bottom: 6px;">CÂU SẠCH</div>
          <div id="clean-count" style="font-size: 28px; font-weight: 800; color: #34d399;"></div>
        </div>
        <div style="text-align: center; padding: 12px; background: #111827; border-radius: 8px;">
          <div style="font-weight: 600; color: #fbbf24; font-size: 12px; margin-bottom: 6px;">TỪ ĐỘC HẠI</div>
          <div id="toxic-words-count" style="font-size: 28px; font-weight: 800; color: #fbbf24;"></div>
        </div>
      </div>
      
      <div id="toxic-words-section" style="margin-top: 8px;">
        <div style="font-weight: 600; color: #d1d5db; font-size: 14px; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
          <svg style="width: 18px; height: 18px;" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
          </svg>
          TỪ ĐỘC HẠI PHÁT HIỆN
        </div>
        <div id="toxic-words-list" style="
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding: 16px;
          background: #111827;
          border-radius: 8px;
          border: 1px solid #374151;
          max-height: 120px;
          overflow-y: auto;
          align-items: center;
        "></div>
      </div>
      
      <div id="analysis-details" style="
        font-size: 12px;
        color: #9ca3af;
        text-align: center;
        margin-top: 8px;
        padding-top: 12px;
        border-top: 1px solid #374151;
      ">
        <div>Phân tích độc hại bằng AI</div>
      </div>
    </div>
    <div id="tooltip-arrow" style="
      position: absolute;
      width: 0; 
      height: 0; 
      border-left: 12px solid transparent;
      border-right: 12px solid transparent;
      border-top: 12px solid #1f2937;
      bottom: -12px;
      left: 50%;
      transform: translateX(-50%);
    "></div>
  `;

  document.body.appendChild(translationTooltip);
}

// Hàm ẩn tooltip
function hideTooltip() {
  if (translationTooltip) {
    translationTooltip.style.display = "none";
  }
}

// Hàm hiển thị tooltip
function showTooltip(text, analysisResult, x, y) {
  if (!translationTooltip) {
    createTooltip();
  }

  const originalElement = document.getElementById("tooltip-original");
  const overallLabelElement = document.getElementById("overall-label");
  const toxicCountElement = document.getElementById("toxic-count");
  const cleanCountElement = document.getElementById("clean-count");
  const toxicWordsCountElement = document.getElementById("toxic-words-count");
  const toxicWordsListElement = document.getElementById("toxic-words-list");
  const toxicWordsSection = document.getElementById("toxic-words-section");

  // Hiển thị văn bản gốc (tạm thời không cắt)
  if (originalElement) originalElement.textContent = text;

  // Kiểm tra nếu là loading state
  if (analysisResult === "🔄 Đang phân tích...") {
    // Tạo một div mới để thay thế overall-label
    const loadingLabel = document.createElement("div");
    loadingLabel.id = "overall-label";
    loadingLabel.textContent = "ĐANG PHÂN TÍCH";
    loadingLabel.style.cssText = `
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.5px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #ffffff;
    `;

    // Thay thế overall-label cũ
    if (!overallLabelElement) {
      overallLabelElement.parentNode.replaceChild(
        loadingLabel,
        overallLabelElement
      );
    }

    toxicCountElement.textContent = "-";
    cleanCountElement.textContent = "-";
    toxicWordsCountElement.textContent = "-";
    toxicWordsListElement.innerHTML = `
      <div style="width: 100%; text-align: center; padding: 20px; color: #9ca3af;">
        <div style="margin-bottom: 8px;">
          <svg style="width: 32px; height: 32px; color: #6b7280;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
        </div>
        <div>Đang phân tích văn bản...</div>
      </div>
    `;
    toxicWordsSection.style.display = "block";
  } else if (analysisResult && analysisResult.success) {
    // Hiển thị kết quả phân tích
    const {
      overall_label,
      toxic_sentence_count,
      clean_sentence_count,
      toxic_words_summary,
      sentences,
      text: analyzedText,
    } = analysisResult;

    // Hiển thị văn bản với highlight từ độc hại
    if (overall_label == "toxic") {
      originalElement.innerHTML = highlightToxicWordsInText(
        analyzedText,
        sentences
      );
    }

    // Thiết lập màu sắc cho nhãn tổng quan
    if (overall_label === "toxic") {
      overallLabelElement.textContent = "ĐỘC HẠI ⚠️";
      overallLabelElement.style.background =
        "linear-gradient(135deg, #ef4444, #dc2626)";
      overallLabelElement.style.color = "#ffffff";
    } else {
      overallLabelElement.textContent = "AN TOÀN ✓";
      overallLabelElement.style.background =
        "linear-gradient(135deg, #10b981, #059669)";
      overallLabelElement.style.color = "#ffffff";
    }

    const toxicSentences = sentences
      .filter((s) => s.label === "toxic")
      .map((s) => s.sentence_number);

    const filtered = toxic_words_summary.filter((item) =>
      item.sentences.some((s) => toxicSentences.includes(s))
    );

    // Hiển thị số liệu
    toxicCountElement.textContent = toxic_sentence_count;
    cleanCountElement.textContent = clean_sentence_count;
    toxicWordsCountElement.textContent =
      filtered && overall_label == "toxic" ? filtered.length : 0;

    // Hiển thị hoặc ẩn phần từ độc hại phát hiện
    if (
      overall_label === "clean" ||
      !toxic_words_summary ||
      toxic_words_summary.length === 0
    ) {
      toxicWordsSection.style.display = "none";
    } else {
      toxicWordsSection.style.display = "block";

      // Hiển thị danh sách từ độc hại
      toxicWordsListElement.innerHTML = "";
      filtered.slice(0, 15).forEach((word) => {
        const wordElement = document.createElement("div");
        wordElement.style.cssText = `
          background: linear-gradient(135deg, #ef4444, #f97316);
          color: white;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 6px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          transition: transform 0.2s;
        `;
        wordElement.innerHTML = `
          ${word.word}
          <span style="
            background: rgba(255,255,255,0.2);
            padding: 2px 6px;
            border-radius: 10px;
            font-size: 11px;
          ">
            ${(word.score * 100).toFixed(0)}%
          </span>
        `;
        wordElement.title = `Từ độc hại - Độ tin cậy: ${(
          word.score * 100
        ).toFixed(1)}%`;
        wordElement.addEventListener("mouseenter", () => {
          wordElement.style.transform = "translateY(-2px)";
        });
        wordElement.addEventListener("mouseleave", () => {
          wordElement.style.transform = "translateY(0)";
        });
        toxicWordsListElement.appendChild(wordElement);
      });

      if (toxic_words_summary.length > 15) {
        const moreElement = document.createElement("div");
        moreElement.style.cssText = `
          color: #9ca3af;
          font-size: 12px;
          font-style: italic;
          width: 100%;
          text-align: center;
          padding: 8px;
        `;
        moreElement.textContent = `...và ${
          toxic_words_summary.length - 15
        } từ độc hại khác`;
        toxicWordsListElement.appendChild(moreElement);
      }
    }
  } else if (analysisResult && !analysisResult.success) {
    // Hiển thị lỗi
    overallLabelElement.textContent = "LỖI";
    overallLabelElement.style.background =
      "linear-gradient(135deg, #6b7280, #4b5563)";
    overallLabelElement.style.color = "#ffffff";

    toxicCountElement.textContent = "-";
    cleanCountElement.textContent = "-";
    toxicWordsCountElement.textContent = "-";
    toxicWordsSection.style.display = "block";
    toxicWordsListElement.innerHTML = `
      <div style="width: 100%; text-align: center; padding: 20px; color: #ef4444;">
        <div style="margin-bottom: 8px;">
          <svg style="width: 32px; height: 32px;" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div>${analysisResult.error || "Lỗi phân tích văn bản"}</div>
      </div>
    `;
  }

  // Hiển thị tooltip
  translationTooltip.style.display = "block";

  // Đặt vị trí tooltip
  const tooltipRect = translationTooltip.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  let posX = x;
  let posY = y + 20; // Offset xuống dưới chuột

  // Đảm bảo tooltip không vượt ra ngoài viewport
  if (posX + tooltipRect.width > viewportWidth) {
    posX = viewportWidth - tooltipRect.width - 20;
  }
  if (posY + tooltipRect.height > viewportHeight) {
    posY = y - tooltipRect.height - 20;
  }
  if (posX < 20) posX = 20;
  if (posY < 20) posY = 20;

  translationTooltip.style.left = posX + "px";
  translationTooltip.style.top = posY + "px";
}

// Hàm highlight từng từ độc hại trong văn bản
function highlightToxicWordsInText(text, sentences) {
  if (!sentences || sentences.length === 0) {
    return `<span style="color: #e5e7eb;">${text}</span>`;
  }

  // Tạo một mảng các ký tự để xây dựng HTML
  let result = "";
  let currentIndex = 0;

  // Thu thập tất cả các vị trí từ độc hại
  const toxicPositions = [];

  sentences.forEach((sentence) => {
    sentence.word_scores.forEach((word) => {
      if (word.is_toxic && word.position && sentence?.label == "toxic") {
        toxicPositions.push({
          start: word.position.start,
          end: word.position.end,
          score: word.score,
          word: word.word,
        });
      }
    });
  });

  // Sắp xếp theo vị trí start
  toxicPositions.sort((a, b) => a.start - b.start);

  // Xây dựng HTML với highlight
  toxicPositions.forEach((pos, index) => {
    // Thêm phần văn bản trước từ độc hại
    if (pos.start > currentIndex) {
      result += `<span style="color: #e5e7eb;">${escapeHtml(
        text.substring(currentIndex, pos.start)
      )}</span>`;
    }

    // Tính màu dựa trên score
    const intensity = Math.min(255, Math.floor(pos.score * 255));
    const color = `rgb(255, ${Math.floor(
      100 + 155 * (1 - pos.score)
    )}, ${Math.floor(100 + 155 * (1 - pos.score))})`;
    const backgroundColor = `rgb(${intensity}, ${Math.floor(
      100 * (1 - pos.score)
    )}, ${Math.floor(100 * (1 - pos.score))})`;

    // Thêm từ độc hại với highlight
    result += `
      <span 
        style="
          background: linear-gradient(135deg, ${backgroundColor}, #ef4444);
          color: white;
          padding: 2px 6px;
          margin: 0 1px;
          border-radius: 4px;
          font-weight: 600;
          display: inline-block;
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          position: relative;
          cursor: help;
        "
        title="Từ độc hại - Độ tin cậy: ${(pos.score * 100).toFixed(1)}%"
      >
        ${escapeHtml(text.substring(pos.start, pos.end))}
        <span style="
          position: absolute;
          top: -8px;
          right: -8px;
          background: #ef4444;
          color: white;
          border-radius: 50%;
          width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: bold;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        ">
          ⚠️
        </span>
      </span>
    `;

    currentIndex = pos.end;
  });

  // Thêm phần còn lại của văn bản
  if (currentIndex < text.length) {
    result += `<span style="color: #e5e7eb;">${escapeHtml(
      text.substring(currentIndex)
    )}</span>`;
  }

  return result;
}

// Hàm escape HTML để tránh XSS
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Hàm phân tích văn bản độc hại
async function analyzeToxicText(text) {
  try {
    const response = await fetch(
      "https://hoangdaoai-toxic-api.hf.space/api/v1/analyze",
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          include_html: false,
          include_summary_table: false,
          include_word_scores: true,
          text: text,
        }),
      }
    );

    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      throw new Error(`Lỗi API: ${response.status}`);
    }
  } catch (error) {
    console.error("Lỗi phân tích:", error);
    throw new Error("Không thể kết nối đến dịch vụ phân tích");
  }
}

// Xử lý sự kiện bôi đen văn bản
document.addEventListener("mouseup", async function (event) {
  const selection = window.getSelection();
  const selectedText = selection.toString().trim();

  // Ẩn tooltip và nút cũ
  hideTooltip();
  hideAnalysisButton();

  if (selectedText.length > 0) {
    // Kiểm tra xem có phải là double click không
    const isDoubleClick = event.detail === 2;

    if (selectedText.length < 3 && !isDoubleClick) {
      return; // Bỏ qua nếu text quá ngắn và không phải double click
    }

    // Hiển thị nút phân tích
    showAnalysisButton(event.pageX, event.pageY, selectedText);
  }
});

// Ẩn tooltip và nút khi click ra ngoài
document.addEventListener("mousedown", function (event) {
  // Kiểm tra xem click có phải vào tooltip hoặc nút không
  const isTooltipClick =
    translationTooltip && translationTooltip.contains(event.target);
  const isButtonClick = analysisButton && analysisButton.contains(event.target);

  if (!isTooltipClick && !isButtonClick) {
    hideTooltip();
    hideAnalysisButton();
  }
});

// Ẩn tooltip và nút khi scroll
document.addEventListener("scroll", function () {
  hideTooltip();
  hideAnalysisButton();
});

// Xử lý message từ popup (giữ lại cho chức năng popup)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getSelectedText") {
    const selectedText = window.getSelection().toString().trim();
    sendResponse({ selectedText: selectedText });
  }
  return true;
});
