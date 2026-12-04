// 从浏览器 Storage 中读取收藏
chrome.storage.local.get({ favorites: [] }, (result) => {

    const favorites = result.favorites;
    const list = document.querySelector("#favorites-list");

    if (favorites.length === 0) {
        list.textContent = "还没有收藏内容";
        return;
    }

    favorites.forEach((item, index) => {

        // 创建收藏卡片
        const div = document.createElement("div");
        div.className = "favorite-item";

        // 原文
        const original = document.createElement("div");
        original.className = "favorite-original";
        original.textContent = item.text;

        // 翻译
        const translation = document.createElement("div");
        translation.className = "favorite-translation";

        if (item.translation) {
            translation.textContent = item.translation;
        } else {
            translation.textContent = "暂无翻译";
        }

        // 时间
        const time = document.createElement("div");
        time.className = "favorite-time";
        time.textContent = "收藏时间：" + item.time;

        // 删除按钮
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-favorite";
        deleteButton.textContent = "🗑️";

        deleteButton.addEventListener("click", () => {

            // 从数组中删除这一条
            favorites.splice(index, 1);

            // 更新 Storage
            chrome.storage.local.set({
                favorites: favorites
            }, () => {

                // 从页面中删除卡片
                div.remove();

                // 显示删除成功提示
                showMessage("已删除收藏");

                console.log("已删除收藏：", item.text);
            });
        });

        // 把内容放进卡片
        div.appendChild(original);
        div.appendChild(translation);
        div.appendChild(time);
        div.appendChild(deleteButton);

        // 把卡片放进页面
        list.appendChild(div);
    });
});


// 显示操作提示
function showMessage(message) {

    const messageBox = document.createElement("div");

    messageBox.textContent = message;
    messageBox.className = "gt-toast";

    document.body.appendChild(messageBox);

    // 2秒后自动消失
    setTimeout(() => {
        messageBox.remove();
    }, 2000);
}