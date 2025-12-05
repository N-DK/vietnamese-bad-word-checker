// Tạo context menu khi extension được cài đặt
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "translateSelection",
    title: "Dịch '%s' sang tiếng Việt",
    contexts: ["selection"],
  });
});

// Xử lý khi click vào context menu
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "translateSelection" && info.selectionText) {
    // Lưu văn bản cần dịch vào storage
    chrome.storage.local.set(
      {
        textToTranslate: info.selectionText,
        timestamp: Date.now(),
      },
      () => {
        console.log("Đã lưu văn bản cần dịch:", info.selectionText);
      }
    );
  }
});

// Xử lý message từ popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getStoredText") {
    chrome.storage.local.get(["textToTranslate", "timestamp"], (result) => {
      // Chỉ trả về text nếu nó được lưu trong vòng 10 giây gần đây
      const tenSecondsAgo = Date.now() - 10000;
      if (result.textToTranslate && result.timestamp > tenSecondsAgo) {
        sendResponse({ textToTranslate: result.textToTranslate });
        // Xóa sau khi gửi
        chrome.storage.local.remove(["textToTranslate", "timestamp"]);
      } else {
        sendResponse({ textToTranslate: null });
      }
    });
    return true; // Giữ kết nối mở cho sendResponse
  }
});
