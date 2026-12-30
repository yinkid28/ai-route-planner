import json
import jwt
import os

# Must match the SECRET_KEY used by the Signup/Login/Google functions.
SECRET_KEY = os.environ.get("SECRET_KEY")

def lambda_handler(event, context):
    # Fail closed: if the verifier has no key, reject everything rather than
    # risk verifying against a default that disagrees with the signer.
    if not SECRET_KEY:
        print("SECRET_KEY is not configured")
        raise Exception("Unauthorized")

    # API Gateway passes the token in 'authorizationToken' for TOKEN type
    # or 'headers' for REQUEST type. This code handles both.
    token = event.get("authorizationToken") or event.get("headers", {}).get("Authorization", "")
    token = token.replace("Bearer ", "")

    if not token:
        print("No token provided")
        raise Exception("Unauthorized")

    try:
        # Verify and decode the JWT
        decoded = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        
        user_id = decoded.get("userId")
        email = decoded.get("email")
        username = decoded.get("username")

        # Create the auth context that will be passed to the Agent
        auth_context = {
            "userId": user_id,
            "email": email,
            "username": username
        }

        # Dynamically build the resource ARN to allow access to the requested route
        method_arn = event.get("methodArn", "")
        # Wildcard allows all routes in this stage (e.g., /process, /history, etc.)
        resource_arn = method_arn.rsplit("/", 2)[0] + "/*" if method_arn else "*"

        return generate_policy(user_id, "Allow", resource_arn, context=auth_context)

    except jwt.ExpiredSignatureError:
        print("Token expired")
        raise Exception("Unauthorized")
    except Exception as e:
        print(f"Auth Error: {str(e)}")
        raise Exception("Unauthorized")

def generate_policy(principal_id, effect, resource, context=None):
    """Generates the IAM Policy required by API Gateway."""
    auth_response = {
        "principalId": principal_id,
        "policyDocument": {
            "Version": "2012-10-17",
            "Statement": [
                {
                    "Action": "execute-api:Invoke",
                    "Effect": effect,
                    "Resource": resource
                }
            ]
        }
    }

    # This context is what your Agent.py will read to know who the user is
    if context:
        auth_response["context"] = context

    return auth_response