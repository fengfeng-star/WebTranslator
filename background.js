
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "translate",
        title: "翻译选中的文字",
        contexts: ["selection"]
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "translate" && tab?.id) {
        chrome.tabs.sendMessage(tab.id, {
            type: "SHOW_TRANSLATION",
            text: info.selectionText
        }).catch(error => {
            console.error("发送消息失败：", error);
        });
    }
});
