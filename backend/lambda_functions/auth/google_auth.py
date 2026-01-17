import json
import os
import jwt
import datetime
import uuid
import boto3
import urllib.request
import urllib.error
from boto3.dynamodb.conditions import Key

# Use .get() to avoid crashes if variables are missing
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-fallback-secret')
users_table_name = os.environ.get('USERS_TABLE', 'OptiRoute_Users')

dynamodb = boto3.resource('dynamodb')
users_table = dynamodb.Table(users_table_name)

def lambda_handler(event, context):
    cors_headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,POST",
        "Access-Control-Allow-Credentials": "true"
    }

    if event.get('httpMethod') == 'OPTIONS':
        return {"statusCode": 200, "headers": cors_headers, "body": json.dumps({"message": "OK"})}

    try:
        body = json.loads(event.get("body", "{}"))
        access_token = body.get("access_token")

        if not access_token:
            return {"statusCode": 400, "headers": cors_headers, "body": json.dumps({"message": "Missing access_token"})}

        # 1. Fetch user info using urllib (NO EXTERNAL REQUESTS LIBRARY NEEDED)
        url = "https://www.googleapis.com/oauth2/v1/userinfo?alt=json"
        req = urllib.request.Request(url)
        req.add_header('Authorization', f'Bearer {access_token}')

        try:
            with urllib.request.urlopen(req) as response:
                idinfo = json.loads(response.read().decode())
        except Exception as e:
            print(f"Google API Error: {str(e)}")
            return {"statusCode": 401, "headers": cors_headers, "body": json.dumps({"message": "Invalid Google token"})}

        email = idinfo.get('email', '').lower()
        name = idinfo.get('name', '')
        picture = idinfo.get('picture', '')

        # 2. DynamoDB Logic
        # Check if user exists via EmailIndex
        res = users_table.query(
            IndexName='EmailIndex', 
            KeyConditionExpression=Key('email').eq(email)
        )

        if not res['Items']:
            user_id = str(uuid.uuid4())
            username = name or email.split("@")[0]
            users_table.put_item(
                Item={
                    'userId': user_id, # camelCase to match your Frontend/Authorizer
                    'email': email,
                    'username': username,
                    'picture': picture,
                    'created_at': datetime.datetime.utcnow().isoformat()
                }
            )
        else:
            user_item = res['Items'][0]
            user_id = user_item['userId']
            username = user_item.get('username', email.split("@")[0])

        # 3. Sign JWT
        app_token = jwt.encode(
            {
                'userId': user_id,
                'email': email,
                'username': username,
                'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=3)
            },
            SECRET_KEY,
            algorithm='HS256'
        )

        return {
            "statusCode": 200, 
            "headers": cors_headers, 
            "body": json.dumps({'token': app_token})
        }

    except Exception as e:
        print(f"Global Error: {str(e)}")
        return {"statusCode": 500, "headers": cors_headers, "body": json.dumps({"message": str(e)})}