
console.log("我的划词翻译：content.js 已成功加载！");

// 接收 background.js 发送过来的消息
chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "SHOW_TRANSLATION") {
        showTranslation(message.text);
    }
});

// 显示翻译窗口
function showTranslation(text) {
    const oldBox = document.getElementById("my-translate-box");
    if (oldBox) {
        oldBox.remove();
    }

    const box = document.createElement("div");
    box.id = "my-translate-box";

    box.innerHTML = `
        <div class="translate-title">
            <span>划词翻译</span>
            <button id="close-translate">×</button>
        </div>
        <div class="translate-original"></div>
        <div class="translate-result">正在翻译...</div>
    `;

    // 设置选中的原文
    box.querySelector(".translate-original").textContent = text;

    document.body.appendChild(box);

    // 关闭按钮
    const closeButton = box.querySelector("#close-translate");
    closeButton.addEventListener("click", () => {
        box.remove();
    });

    // 获取选中文字的位置
    const selection = window.getSelection();

    if (selection && selection.rangeCount > 0) {
        const rect = selection.getRangeAt(0).getBoundingClientRect();

        // 获取翻译窗口的实际宽度和高度
        const boxRect = box.getBoundingClientRect();

        // 获取浏览器可视区域大小
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;

        // 计算左右位置，防止超出屏幕
        let left = rect.left;

        if (left + boxRect.width > screenWidth - 10) {
            left = screenWidth - boxRect.width - 10;
        }

        left = Math.max(10, left);

        // 默认显示在选中文字下方
        let top = rect.bottom + 10;

        // 如果下方空间不足，就显示在上方
        if (top + boxRect.height > screenHeight - 10) {
            top = rect.top - boxRect.height - 10;
        }

        // 如果上方也不够，就限制在屏幕范围内
        top = Math.max(10, top);

        // 设置最终位置
        box.style.position = "fixed";
        box.style.left = left + "px";
        box.style.top = top + "px";
    }

    // 点击窗口外部时关闭
    document.addEventListener("click", function closeBox(event) {
        if (!box.contains(event.target)) {
            box.remove();
            document.removeEventListener("click", closeBox);
        }
    });
    translateText(text, box);
}
async function translateText(text, box) {
    try {
        const response = await fetch("http://127.0.0.1:5000/translate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: text
            })
        });

        const data = await response.json();

        if (data.translation) {
            box.querySelector(".translate-result").textContent = data.translation;
        } else {
            box.querySelector(".translate-result").textContent = "翻译失败";
        }
    } catch (error) {
        console.error("翻译请求失败：", error);
        box.querySelector(".translate-result").textContent = "无法连接翻译服务器";
    }
}
