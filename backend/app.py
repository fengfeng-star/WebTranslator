
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from database import init_db, add_favorite, get_favorites, delete_favorite, update_favorite
import os
import requests
import hashlib
import time
import uuid

load_dotenv()

app = Flask(__name__)
CORS(app)

APP_KEY = os.getenv("YOUDAO_APP_KEY")
APP_SECRET = os.getenv("YOUDAO_APP_SECRET")

# 初始化数据库
init_db()


def truncate(q):
    if len(q) <= 20:
        return q
    return q[:10] + str(len(q)) + q[-10:]


@app.route("/translate", methods=["POST"])
def translate():
    data = request.get_json()
    q = data.get("text", "")

    if not q:
        return jsonify({"error": "没有提供翻译文本"}), 400

    salt = str(uuid.uuid4())
    curtime = str(int(time.time()))

    input_text = truncate(q)

    sign_str = APP_KEY + input_text + salt + curtime + APP_SECRET
    sign = hashlib.sha256(
        sign_str.encode("utf-8")
    ).hexdigest()

    params = {
        "q": q,
        "from": "auto",
        "to": "zh-CHS",
        "appKey": APP_KEY,
        "salt": salt,
        "sign": sign,
        "signType": "v3",
        "curtime": curtime
    }

    response = requests.post(
        "https://openapi.youdao.com/api",
        data=params
    )

    result = response.json()

    if "translation" in result:
        return jsonify({
            "translation": result["translation"][0]
        })

    return jsonify({
        "error": result
    }), 500


@app.route("/")
def home():
    return "翻译后端运行正常！"


# 新增收藏
# 新增收藏
@app.route("/api/favorites", methods=["POST"])
def create_favorite():
    data = request.get_json()

    original_text = data.get("original_text")
    translation = data.get("translation")
    source_url = data.get("source_url")

    if not original_text or not translation:
        return jsonify({"error": "原文和译文不能为空"}), 400

    # 只插入一次，并获取数据库生成的 ID
    favorite_id = add_favorite(
        original_text,
        translation,
        source_url
    )

    return jsonify({
        "message": "收藏成功",
        "id": favorite_id
    })
@app.route("/api/favorites", methods=["GET"])
def get_all_favorites():
    favorites = get_favorites()

    return jsonify(favorites)

@app.route("/api/favorites/<int:favorite_id>", methods=["DELETE"])
def remove_favorite(favorite_id):
    delete_favorite(favorite_id)

    return jsonify({
        "message": "删除成功"
    })

# 修改收藏
@app.route("/api/favorites/<int:favorite_id>", methods=["PUT"])
def edit_favorite(favorite_id):
    data = request.get_json()

    translation = data.get("translation")

    if not translation:
        return jsonify({"error": "译文不能为空"}), 400

    update_favorite(favorite_id, translation)

    return jsonify({
        "message": "修改成功"
    })

if __name__ == "__main__":
    app.run(port=5000)
