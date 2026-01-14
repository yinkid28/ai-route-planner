import json
import boto3
import jwt
import datetime
import os
import bcrypt
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource('dynamodb')
users_table = dynamodb.Table('OptiRoute_Users')

SECRET_KEY = os.environ.get('SECRET_KEY', 'your-fallback-secret')

def lambda_handler(event, context):
    cors_headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,POST"
    }

    if event.get('httpMethod') == 'OPTIONS':
        return {"statusCode": 200, "headers": cors_headers, "body": json.dumps({"message": "OK"})}

    try:
        body = json.loads(event.get("body", "{}"))
        username = body.get("username")
        password = body.get("password")

        # 1. Look up user by username using GSI
        response = users_table.query(
            IndexName='username-index',
            KeyConditionExpression=Key('username').eq(username)
        )

        if not response['Items']:
            return {"statusCode": 401, "headers": cors_headers, "body": json.dumps({"message": "Invalid credentials"})}

        user_record = response['Items'][0]

        # 2. Verify Bcrypt password hash
        if bcrypt.checkpw(password.encode('utf-8'), user_record['password_hash'].encode('utf-8')):
            # 3. Issue new JWT
            token = jwt.encode(
                {
                    'userId': user_record['user_id'],
                    'username': username,
                    'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=3)
                },
                SECRET_KEY,
                algorithm='HS256'
            )
            return {"statusCode": 200, "headers": cors_headers, "body": json.dumps({'token': token})}
        else:
            return {"statusCode": 401, "headers": cors_headers, "body": json.dumps({"message": "Invalid credentials"})}

    except Exception as e:
        return {"statusCode": 500, "headers": cors_headers, "body": json.dumps({"message": str(e)})}