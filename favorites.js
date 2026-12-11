
// 从 Flask + SQLite 数据库中读取收藏
fetch("http://127.0.0.1:5000/api/favorites")
    .then(response => response.json())
    .then(favorites => {

        const list = document.querySelector("#favorites-list");

        if (favorites.length === 0) {
            list.textContent = "还没有收藏内容";
            return;
        }

        favorites.forEach((item) => {

            const favoriteId = item[0];

            // 创建收藏卡片
            const div = document.createElement("div");
            div.className = "favorite-item";

            // 原文
            const original = document.createElement("div");
            original.className = "favorite-original";
            original.textContent = item[1];

            // 翻译
            const translation = document.createElement("div");
            translation.className = "favorite-translation";
            translation.textContent = item[2] || "暂无翻译";

            // 时间
            const time = document.createElement("div");
            time.className = "favorite-time";
            time.textContent = "收藏时间：" + item[4];

            // 编辑按钮
            const editButton = document.createElement("button");
            editButton.className = "edit-favorite";
            editButton.textContent = "编辑";

            editButton.addEventListener("click", () => {

                // 弹出浏览器输入框
                const newTranslation = prompt(
                    "请输入新的译文：",
                    item[2]
                );

                // 用户取消或没有输入内容，就不修改
                if (newTranslation === null || !newTranslation.trim()) {
                    return;
                }

                // 发送 PUT 请求
                fetch(`http://127.0.0.1:5000/api/favorites/${favoriteId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        translation: newTranslation
                    })
                })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error("修改失败");
                        }
                        return response.json();
                    })
                    .then(result => {

                        // 更新页面显示
                        translation.textContent = newTranslation;

                        // 更新当前数据
                        item[2] = newTranslation;

                        showMessage("修改成功");
                        console.log(result.message);
                    })
                    .catch(error => {
                        console.error("修改收藏失败：", error);
                        showMessage("修改失败");
                    });
            });

            // 删除按钮
            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-favorite";
            deleteButton.textContent = "🗑️";

            deleteButton.addEventListener("click", () => {

                fetch(`http://127.0.0.1:5000/api/favorites/${favoriteId}`, {
                    method: "DELETE"
                })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error("删除失败");
                        }
                        return response.json();
                    })
                    .then(result => {

                        div.remove();
                        showMessage("已删除收藏");
                        console.log(result.message);
                    })
                    .catch(error => {
                        console.error("删除收藏失败：", error);
                        showMessage("删除失败");
                    });
            });

            // 把内容放进卡片
            div.appendChild(original);
            div.appendChild(translation);
            div.appendChild(time);
            div.appendChild(editButton);
            div.appendChild(deleteButton);

            list.appendChild(div);
        });
    })
    .catch(error => {
        console.error("获取收藏失败：", error);
    });


// 显示操作提示
function showMessage(message) {

    const messageBox = document.createElement("div");

    messageBox.textContent = message;
    messageBox.className = "gt-toast";

    document.body.appendChild(messageBox);

    setTimeout(() => {
        messageBox.remove();
    }, 2000);
}
