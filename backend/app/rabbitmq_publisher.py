import json
import os

import pika


RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "localhost")


def publish_goal_created(goal: dict) -> None:
    connection = pika.BlockingConnection(
        pika.ConnectionParameters(host=RABBITMQ_HOST)
    )
    channel = connection.channel()

    channel.queue_declare(queue="goal_created_queue", durable=True)

    message = {
        "event": "goal_created",
        "goal_id": goal["id"],
        "title": goal["title"],
        "user_id": goal["user_id"],
        "status": goal["status"],
        "progress": goal["progress"]
    }

    channel.basic_publish(
        exchange="",
        routing_key="goal_created_queue",
        body=json.dumps(message, ensure_ascii=False),
        properties=pika.BasicProperties(
            delivery_mode=2
        )
    )

    print(f"RabbitMQ: повідомлення про створення цілі {goal['id']} надіслано")

    connection.close()