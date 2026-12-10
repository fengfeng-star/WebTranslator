import sqlite3
from pathlib import Path

# 获取当前文件所在目录
BASE_DIR = Path(__file__).resolve().parent.parent

# 数据库文件路径
DB_PATH = BASE_DIR / "database" / "favorites.db"

# SQL 文件路径
SCHEMA_PATH = BASE_DIR / "database" / "schema.sql"


def init_db():
    # 连接数据库
    conn = sqlite3.connect(DB_PATH)

    # 读取建表语句
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        sql = f.read()

    # 执行 SQL
    conn.executescript(sql)

    # 关闭连接
    conn.close()


def add_favorite(original_text, translation, source_url):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO favorites (original_text, translation, source_url)
        VALUES (?, ?, ?)
        """,
        (original_text, translation, source_url)
    )

    conn.commit()

    favorite_id = cursor.lastrowid

    conn.close()

    return favorite_id

def get_favorites():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM favorites;")

    rows = cursor.fetchall()

    conn.close()

    return rows
def update_favorite(favorite_id, new_translation):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE favorites
        SET translation = ?
        WHERE id = ?
    """, (new_translation, favorite_id))

    conn.commit()
    conn.close()
def delete_favorite(favorite_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        DELETE FROM favorites
        WHERE id = ?
    """, (favorite_id,))

    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()

    a=get_favorites()

    print(a)


