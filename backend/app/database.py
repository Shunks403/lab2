import os
from pymongo import MongoClient

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "goal_manager_db")

client = MongoClient(MONGO_URL)
db = client[MONGO_DB_NAME]

users_collection = db["users"]
goals_collection = db["goals"]
counters_collection = db["counters"]