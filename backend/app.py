from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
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


if __name__ == "__main__":
    app.run(port=5000)