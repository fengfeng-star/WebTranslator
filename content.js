console.log("我的划词翻译：content.js 已成功加载！");

// 接收 background.js 发送过来的消息
chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "SHOW_TRANSLATION") {
        showTranslation(message.text);
    }
});

function showTranslation(text) {
    const oldBox = document.querySelector("#my-translate-box");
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

        <div class="original-row">
            <div class="translate-original"></div>
            <button id="favorite-translate">☆</button>
        </div>

        <div class="translate-result">正在翻译...</div>
        <button id="open-favorites">📖 收藏本</button>
    `;

    box.querySelector(".translate-original").textContent = text;

    document.body.appendChild(box);

    // 关闭按钮
    const closeButton = box.querySelector("#close-translate");

    closeButton.addEventListener("click", () => {
        box.remove();
    });

    // 收藏按钮
    const favoriteButton = box.querySelector("#favorite-translate");

    // 保存当前收藏在数据库中的 ID
    let favoriteId = null;

    favoriteButton.addEventListener("click", async () => {

        // 如果已经收藏，则取消收藏
        if (favoriteId !== null) {
            try {
                const response = await fetch(
                    `http://127.0.0.1:5000/api/favorites/${favoriteId}`,
                    {
                        method: "DELETE"
                    }
                );

                if (!response.ok) {
                    throw new Error("取消收藏失败");
                }

                favoriteId = null;

                favoriteButton.textContent = "☆";
                favoriteButton.classList.remove("favorited");

                console.log("已取消收藏：", text);

            } catch (error) {
                console.error("取消收藏失败：", error);
                alert("取消收藏失败，请检查翻译服务器");
            }

        } else {
            // 获取当前翻译结果
            const translation = box.querySelector(".translate-result").textContent;

            if (
                translation === "正在翻译..." ||
                translation === "翻译失败" ||
                translation === "无法连接翻译服务器"
            ) {
                alert("请等待翻译完成后再收藏");
                return;
            }

            try {
                // 发送 POST 请求，添加收藏
                const response = await fetch(
                    "http://127.0.0.1:5000/api/favorites",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            original_text: text,
                            translation: translation,
                            source_url: window.location.href
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "收藏失败");
                }

                if (data.id === undefined || data.id === null) {
                    throw new Error("后端没有返回收藏 ID");
                }

                // 保存数据库返回的收藏 ID
                favoriteId = data.id;

                favoriteButton.textContent = "★";
                favoriteButton.classList.add("favorited");

                console.log("收藏成功：", text);

            } catch (error) {
                console.error("收藏请求失败：", error);
                alert("收藏失败：" + error.message);
            }
        }
    });

    // 收藏本按钮
    const favoritesButton = box.querySelector("#open-favorites");

    favoritesButton.addEventListener("click", () => {
        const favoritesUrl = chrome.runtime.getURL("favorites.html");
        window.open(favoritesUrl, "_blank");
    });

    // 获取选中文字的位置
    const selection = window.getSelection();

    if (selection && selection.rangeCount > 0) {
        const rect = selection.getRangeAt(0).getBoundingClientRect();

        const boxRect = box.getBoundingClientRect();

        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;

        let left = rect.left;

        if (left + boxRect.width > screenWidth - 10) {
            left = screenWidth - boxRect.width - 10;
        }

        left = Math.max(10, left);

        let top = rect.bottom + 10;

        if (top + boxRect.height > screenHeight - 10) {
            top = rect.top - boxRect.height - 10;
        }

        top = Math.max(10, top);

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