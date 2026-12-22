import os
from urllib.parse import urlparse
import mysql.connector
from pymongo import MongoClient

def test_mongo():
    assert MongoClient(os.environ["MONGODB_URI"]).admin.command("ping")["ok"] == 1

def test_mysql():
    u = urlparse(os.environ["MYSQL_URL"])
    c = mysql.connector.connect(host=u.hostname, port=u.port, user=u.username, password=u.password, database=u.path[1:])
    q = c.cursor(); q.execute("select 1"); assert q.fetchone()[0] == 1
