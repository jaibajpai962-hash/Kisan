import mysql.connector
import os
from database import db
import bcrypt


def signup(name, phone_no, email, password):
    connection = db()
    cursor = connection.cursor()

    try:
        hashed_password = bcrypt.hashpw(
            password.encode(),
            bcrypt.gensalt()
        ).decode()

        cursor.execute(
            """INSERT INTO sign_up_data 
               (name, phone_no, email, password) 
               VALUES (%s,%s,%s,%s)""",
            (name, phone_no, email, hashed_password)
        )

        connection.commit()
        print("Signup successful")
        return True
    finally:
        cursor.close()
        connection.close()


# LOGIN
def login(phone_no, password):
    connection = db()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "SELECT password FROM sign_up_data WHERE phone_no=%s",
            (phone_no,)
        )

        user = cursor.fetchone()

        if user and bcrypt.checkpw(
            password.encode(),
            user[0].encode()
        ):
            print("Login successful")
            return True

        print("Invalid phone number or password")
        return False
    finally:
        cursor.close()
        connection.close()