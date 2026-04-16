import json
import os

import pika


RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "localhost")


connection = pika.BlockingConnection(
    pika.ConnectionParameters(host=RABBITMQ_HOST)
)
channel = connection.channel()

channel.queue_declare(queue="goal_created_queue", durable=True)


def callback(ch, method, properties, body):
    message = json.loads(body.decode("utf-8"))

    print("Отримано подію створення цілі:")
    print(f"  event: {message['event']}")
    print(f"  goal_id: {message['goal_id']}")
    print(f"  title: {message['title']}")
    print(f"  user_id: {message['user_id']}")
    print(f"  status: {message['status']}")
    print(f"  progress: {message['progress']}")

    ch.basic_ack(delivery_tag=method.delivery_tag)


channel.basic_consume(
    queue="goal_created_queue",
    on_message_callback=callback
)

print("Очікування повідомлень про створення цілей...")
channel.start_consuming()