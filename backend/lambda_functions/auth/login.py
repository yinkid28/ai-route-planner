import json
import boto3
import jwt
import datetime
import os
import bcrypt
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource('dynamodb')
users_table = dynamodb.Table('OptiRoute_Users')

# Fail closed: no insecure fallback. A missing SECRET_KEY must not degrade into
# signing tokens with a publicly known default.
SECRET_KEY = os.environ.get('SECRET_KEY')

def lambda_handler(event, context):
    cors_headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,POST"
    }

    if event.get('httpMethod') == 'OPTIONS':
        return {"statusCode": 200, "headers": cors_headers, "body": json.dumps({"message": "OK"})}

    if not SECRET_KEY:
        print("SECRET_KEY is not configured")
        return {"statusCode": 500, "headers": cors_headers, "body": json.dumps({"message": "Server configuration error"})}

    try:
        body = json.loads(event.get("body", "{}"))
        email = body.get("email")  # Changed from username to email
        password = body.get("password")

        if not email or not password:
            return {"statusCode": 400, "headers": cors_headers, "body": json.dumps({"message": "Email and password are required"})}

        # 1. Look up user by email using EmailIndex GSI
        response = users_table.query(
            IndexName='EmailIndex',  # Changed from username-index to EmailIndex
            KeyConditionExpression=Key('email').eq(email)
        )

        if not response['Items']:
            return {"statusCode": 401, "headers": cors_headers, "body": json.dumps({"message": "Invalid credentials"})}

        user_record = response['Items'][0]

        # 2. Verify Bcrypt password hash
        if bcrypt.checkpw(password.encode('utf-8'), user_record['password_hash'].encode('utf-8')):
            # 3. Issue new JWT
            token = jwt.encode(
                {
                    'userId': user_record['userId'],
                    'username': user_record.get('username', email),  # Fallback to email if username doesn't exist
                    'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=3)
                },
                SECRET_KEY,
                algorithm='HS256'
            )
            return {
                "statusCode": 200, 
                "headers": cors_headers, 
                "body": json.dumps({
                    'token': token,
                    'userId': user_record['userId']
                })
            }
        else:
            return {"statusCode": 401, "headers": cors_headers, "body": json.dumps({"message": "Invalid credentials"})}

    except Exception as e:
        print(f"Login error: {str(e)}")  # Log detail server-side only
        return {"statusCode": 500, "headers": cors_headers, "body": json.dumps({"message": "Internal Server Error"})}