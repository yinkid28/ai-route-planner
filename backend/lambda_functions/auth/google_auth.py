import json
import os
import jwt
import datetime
import uuid
import boto3
from boto3.dynamodb.conditions import Key
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

# Fail closed: no insecure fallback. If these are unset the function returns 500
# rather than silently signing tokens with a guessable key or skipping audience checks.
SECRET_KEY = os.environ.get('SECRET_KEY')
GOOGLE_CLIENT_ID = os.environ.get('GOOGLE_CLIENT_ID')
users_table_name = os.environ.get('USERS_TABLE', 'OptiRoute_Users')

dynamodb = boto3.resource('dynamodb')
users_table = dynamodb.Table(users_table_name)


def lambda_handler(event, context):
    cors_headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,POST"
    }

    if event.get('httpMethod') == 'OPTIONS':
        return {"statusCode": 200, "headers": cors_headers, "body": json.dumps({"message": "OK"})}

    # Server-side misconfiguration must never degrade into an auth bypass.
    if not SECRET_KEY or not GOOGLE_CLIENT_ID:
        print("Auth config error: SECRET_KEY or GOOGLE_CLIENT_ID is not set")
        return {"statusCode": 500, "headers": cors_headers, "body": json.dumps({"message": "Server configuration error"})}

    try:
        body = json.loads(event.get("body", "{}"))
        # A Google ID token (JWT) obtained via Google Identity Services on the frontend.
        credential = body.get("credential")

        if not credential:
            return {"statusCode": 400, "headers": cors_headers, "body": json.dumps({"message": "Missing credential"})}

        # 1. Verify the ID token. verify_oauth2_token checks the signature against
        #    Google's public keys, the expiry, the issuer (accounts.google.com), AND
        #    that the audience (aud) equals OUR client id. The audience check is what
        #    prevents token-substitution: a token minted for any other OAuth client
        #    is rejected here.
        try:
            idinfo = id_token.verify_oauth2_token(
                credential,
                google_requests.Request(),
                GOOGLE_CLIENT_ID,
            )
        except ValueError as e:
            print(f"Invalid Google ID token: {str(e)}")
            return {"statusCode": 401, "headers": cors_headers, "body": json.dumps({"message": "Invalid Google token"})}

        # 2. Only trust a verified email.
        if not idinfo.get("email_verified"):
            return {"statusCode": 401, "headers": cors_headers, "body": json.dumps({"message": "Google email not verified"})}

        email = idinfo.get("email", "").lower()
        name = idinfo.get("name", "")
        picture = idinfo.get("picture", "")

        if not email:
            return {"statusCode": 401, "headers": cors_headers, "body": json.dumps({"message": "Invalid Google token"})}

        # 3. DynamoDB upsert (lookup by EmailIndex, create on first sign-in).
        res = users_table.query(
            IndexName='EmailIndex',
            KeyConditionExpression=Key('email').eq(email)
        )

        if not res['Items']:
            user_id = str(uuid.uuid4())
            username = name or email.split("@")[0]
            users_table.put_item(
                Item={
                    'userId': user_id,  # camelCase to match Frontend/Authorizer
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

        # 4. Sign our own session JWT.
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
        # Log the detail server-side; never leak internals to the client.
        print(f"Global Error: {str(e)}")
        return {"statusCode": 500, "headers": cors_headers, "body": json.dumps({"message": "Internal Server Error"})}
