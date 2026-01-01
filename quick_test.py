import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

def test_new_sdk():
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    print("Checking Gemini 3 Connection...")
    try:
        # Testing with the model confirmed in your ListModels output
        response = client.models.generate_content(
            model="gemini-3-flash-preview", 
            contents="Connection successful?"
        )
        print(f"✅ Gemini 3 Says: {response.text}")
    except Exception as e:
        print(f"❌ Connection Failed: {e}")

if __name__ == "__main__":
    test_new_sdk()