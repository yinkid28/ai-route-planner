import json
import boto3
import jwt
import datetime
import os
import bcrypt
import uuid
from boto3.dynamodb.conditions import Key

# Initialize outside handler for better performance (Global Reuse)
dynamodb = boto3.resource('dynamodb')
users_table = dynamodb.Table('OptiRoute_Users') 

# Get secret key from environment (set in template.yaml). Fail closed: no insecure
# fallback — a missing SECRET_KEY must not degrade into a publicly known default.
SECRET_KEY = os.environ.get('SECRET_KEY')

def lambda_handler(event, context):
    cors_headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,POST"
    }

    # Handle Preflight Requests
    if event.get('httpMethod') == 'OPTIONS':
        return {"statusCode": 200, "headers": cors_headers, "body": json.dumps({"message": "OK"})}

    if not SECRET_KEY:
        print("SECRET_KEY is not configured")
        return {"statusCode": 500, "headers": cors_headers, "body": json.dumps({"message": "Server configuration error"})}

    try:
        # 1. Safety Check: Is there a body?
        body_raw = event.get("body")
        if not body_raw:
            return {
                "statusCode": 400, 
                "headers": cors_headers, 
                "body": json.dumps({"message": "Request body is empty"})
            }

        # 2. Parse JSON
        try:
            body = json.loads(body_raw)
        except (json.JSONDecodeError, TypeError):
            return {
                "statusCode": 400, 
                "headers": cors_headers, 
                "body": json.dumps({"message": "Invalid JSON format"})
            }

        # 3. Extract Fields
        username = body.get("username")
        email = body.get("email", "").lower().strip() 
        password = body.get("password")

        if not username or not email or not password:
            return {
                "statusCode": 400, 
                "headers": cors_headers, 
                "body": json.dumps({"message": "Missing fields: email, password, and username are required"})
            }

        # 4. Check for Existing User (Username GSI)
        response = users_table.query(
            IndexName='EmailIndex',
            KeyConditionExpression=Key('email').eq(email)
        )

        if response.get('Items'):
            return {
                "statusCode": 409, 
                "headers": cors_headers, 
                "body": json.dumps({"message": "Email already registered"})
            }

        # 5. Process Signup
        user_id = str(uuid.uuid4())
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

        users_table.put_item(
            Item={
                'userId': user_id,
                'username': username,
                'email': email,
                'password_hash': hashed_password,
                'created_at': datetime.datetime.utcnow().isoformat(),
                'app_context': 'OptiRoute'
            }
        )

        # 6. Generate Token
        token = jwt.encode(
            {
                'userId': user_id,
                'username': username,
                'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=3)
            },
            SECRET_KEY,
            algorithm='HS256'
        )

        return {
            "statusCode": 201, 
            "headers": cors_headers, 
            "body": json.dumps({'token': token, 'userId': user_id})
        }

    except Exception as e:
        # Log the actual error to CloudWatch; never return internals to the client.
        print(f"Error during signup: {str(e)}")
        return {
            "statusCode": 500,
            "headers": cors_headers,
            "body": json.dumps({"message": "Internal Server Error"})
        }