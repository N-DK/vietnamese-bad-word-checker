document.addEventListener("DOMContentLoaded", function () {
  const translateBtn = document.getElementById("translate-btn");
  const clearBtn = document.getElementById("clear-btn");
  const resultDiv = document.getElementById("translation-result");

  // Kiểm tra xem có văn bản được lưu từ context menu không
  checkStoredText();

  // Lấy văn bản đã chọn và dịch
  translateBtn.addEventListener("click", async function () {
    // await translateSelectedText();
  });

  // Xóa kết quả
  clearBtn.addEventListener("click", function () {
    resultDiv.innerHTML =
      "Chọn văn bản tiếng Anh và sử dụng menu chuột phải để dịch";
  });

  // Kiểm tra văn bản được lưu trữ
  async function checkStoredText() {
    try {
      const response = await chrome.runtime.sendMessage({
        action: "getStoredText",
      });
      if (response && response.textToTranslate) {
        showNotification("Đã tìm thấy văn bản từ menu chuột phải!");
        resultDiv.innerHTML = '<span class="loading">Đang dịch...</span>';
        await translateText(response.textToTranslate);
      }
    } catch (error) {
      console.log("Không có văn bản được lưu trữ từ menu context");
    }
  }

  // Dịch văn bản đã chọn
  async function translateSelectedText() {
    translateBtn.disabled = true;
    translateBtn.textContent = "Đang dịch...";

    try {
      // Lấy tab hiện tại
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      // Gửi message đến content script để lấy văn bản đã chọn
      const response = await chrome.tabs.sendMessage(tab.id, {
        action: "getSelectedText",
      });

      if (response && response.selectedText) {
        const textToTranslate = response.selectedText.trim();

        if (textToTranslate.length === 0) {
          showError("Vui lòng bôi đen văn bản tiếng Anh trước");
          return;
        }

        if (textToTranslate.length > 5000) {
          showError(
            "Văn bản quá dài (>5000 ký tự). Vui lòng chọn đoạn văn bản ngắn hơn."
          );
          return;
        }

        resultDiv.innerHTML = '<span class="loading">Đang dịch...</span>';
        await translateText(textToTranslate);
      } else {
        showError(
          "Không tìm thấy văn bản đã chọn. Vui lòng bôi đen văn bản tiếng Anh trước."
        );
      }
    } catch (error) {
      showError("Lỗi: " + error.message);
    } finally {
      translateBtn.disabled = false;
      translateBtn.textContent = "Dịch văn bản đã chọn";
    }
  }

  // Hàm dịch văn bản
  async function translateText(text) {
    try {
      showNotification("Đang dịch bằng LibreTranslate...");
      const translatedText = await translateWithLibre(text);
      displayTranslationResult(text, translatedText);
      showNotification("Dịch thành công!");
    } catch (error) {
      console.warn("LibreTranslate failed, trying Google Translate:", error);
      try {
        showNotification("Đang thử dịch bằng Google Translate...");
        const translatedText = await translateWithGoogle(text);
        displayTranslationResult(text, translatedText);
        showNotification("Dịch thành công với Google Translate!");
      } catch (googleError) {
        throw new Error(`Dịch thất bại: ${googleError.message}`);
      }
    }
  }

  // Hiển thị kết quả dịch
  function displayTranslationResult(original, translated) {
    resultDiv.innerHTML = `
      <div class="original-text">
        <strong>📝 English:</strong><br>
        "${truncateText(original, 200)}"
      </div>
      <div class="translated-text">
        <strong>✅ Tiếng Việt:</strong><br>
        "${translated}"
      </div>
    `;
  }

  // Hiển thị thông báo
  function showNotification(message) {
    console.log("Notification:", message);
  }

  // Hiển thị lỗi
  function showError(message) {
    resultDiv.innerHTML = `<span class="error">${message}</span>`;
  }

  // Giới hạn độ dài văn bản
  function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  }
});

// Sử dụng LibreTranslate API
async function translateWithLibre(text) {
  // Thử nhiều endpoint của LibreTranslate
  const endpoints = [
    "https://libretranslate.de/translate",
    "https://translate.argosopentech.com/translate",
    "https://libretranslate.com/translate",
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`Trying endpoint: ${endpoint}`);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: text,
          source: "en",
          target: "vi",
          format: "text",
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.translatedText) {
          return data.translatedText;
        }
      }
    } catch (error) {
      console.warn(`Endpoint ${endpoint} failed:`, error);
      continue;
    }
  }

  throw new Error("Tất cả endpoint LibreTranslate đều thất bại");
}

// Fallback sử dụng Google Translate
async function translateWithGoogle(text) {
  const apiUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(
    text
  )}`;

  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error(`Lỗi Google Translate: ${response.status}`);
  }

  const data = await response.json();

  if (data && data[0]) {
    let translatedText = "";
    for (let i = 0; i < data[0].length; i++) {
      if (data[0][i] && data[0][i][0]) {
        translatedText += data[0][i][0];
      }
    }
    return translatedText || "Không thể dịch văn bản này";
  } else {
    throw new Error("Định dạng phản hồi không hợp lệ");
  }
}
