from flask import Flask, request, jsonify
from flask_cors import CORS
import pyodbc
import os
from dotenv import load_dotenv

app = Flask(__name__)
CORS(app)

# Load environment variables from .env file
load_dotenv()

# SQL Server Connection Config
connection_str = (
    f"DRIVER={{{os.getenv('SQL_DRIVER')}}};"
    f"SERVER={os.getenv('SQL_SERVER')};"
    f"DATABASE={os.getenv('SQL_DATABASE')};"
    "Trusted_Connection=yes;"
)

# Initialize DB - no IF NOT EXISTS in SQL Server for CREATE TABLE (in this style)
def init_db():
    conn = pyodbc.connect(connection_str)
    print("Connected successfully!")
    cursor = conn.cursor()
    
    # Check if table exists else create table
    cursor.execute("""
        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='messages' AND xtype='U')
        CREATE TABLE messages (
            id INT IDENTITY(1,1) PRIMARY KEY,
            name NVARCHAR(100),
            email NVARCHAR(100),
            subject NVARCHAR(255),
            message NVARCHAR(MAX)
        )
    """)
    conn.commit()
    cursor.close()
    conn.close()

init_db()

# POST Endpoint to insert contact message
@app.route('/api/contact', methods=['POST'])
def contact():
    data = request.get_json()
    name = data.get("name")
    email = data.get("email")
    subject = data.get("subject")
    message = data.get("message")

    try:
        conn = pyodbc.connect(connection_str)
        cursor = conn.cursor()

        cursor.execute(
            "INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
            (name, email, subject, message)
        )

        conn.commit()
        return jsonify({"message": "Your message sent successfully!"}), 200
    
    except Exception as e:
        print("Error:", e)
        return jsonify({"message": "Something went wrong. Please try again later."}), 500
    
    finally:
        cursor.close()
        conn.close()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
