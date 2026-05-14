import os
from vapi import Vapi
from dotenv import load_dotenv
import json
from datetime import datetime

load_dotenv()

# Initialize Vapi client
client = Vapi(token=os.getenv("VAPI_API_KEY"))

def create_assistant():
    """Create a high-quality AI assistant with full configuration."""
    print("\n🚀 Creating a new professional AI assistant...")
    
    assistant = client.assistants.create(
        name="Exeter Receptionist Demo",
        first_message="Hello, thank you for calling Exeter School. My name is Riley, how can I help you today?",
        transcriber={
            "provider": "deepgram",
            "model": "nova-2",
            "language": "en-US"
        },
        voice={
            "provider": "11labs",
            "voiceId": "rachel",
            "model": "eleven_turbo_v2",
            "stability": 0.5,
            "similarityBoost": 0.75
        },
        model={
            "provider": "openai",
            "model": "gpt-4o",
            "temperature": 0.7,
            "messages": [
                {
                    "role": "system",
                    "content": "You are a professional receptionist for Exeter School. Be polite, concise, and helpful."
                }
            ]
        }
    )
    print(f"✅ Assistant Created! ID: {assistant.id}")
    return assistant

def list_assistants():
    """List all assistants in the account."""
    print("\n📋 Listing all Assistants...")
    assistants = client.assistants.list()
    for a in assistants:
        print(f"- {a.name} (ID: {a.id})")

def update_assistant(assistant_id: str, name: str = None, model_name: str = None):
    """Update an existing assistant's name or model."""
    print(f"\n🔄 Updating Assistant {assistant_id}...")
    payload = {}
    if name:
        payload["name"] = name
    if model_name:
        payload["model"] = {"model": model_name, "provider": "openai"}
        
    updated = client.assistants.update(assistant_id, **payload)
    print(f"✅ Assistant Updated! New Name: {updated.name}")
    return updated

def list_calls(limit=5):
    """Fetch and print the latest real calls from Vapi."""
    print(f"\n📞 Fetching the latest {limit} calls from Vapi...")
    calls = client.calls.list(limit=limit)
    
    call_list = list(calls)
    if not call_list:
        print("No calls found in this account.")
        return

    for call in call_list:
        # Extract basic info
        customer_num = call.customer.number if getattr(call, 'customer', None) else "Web Call"
        status = getattr(call, 'status', 'ended')
        # Format the date nicely
        started_raw = getattr(call, 'started_at', None)
        date_str = "N/A"
        if started_raw:
            try:
                if isinstance(started_raw, str):
                    dt = datetime.fromisoformat(started_raw.replace("Z", "+00:00"))
                else:
                    dt = started_raw
                date_str = dt.strftime("%b %d, %I:%M %p")
            except:
                date_str = str(started_raw)

        print(f"--- Call ID: {call.id} ---")
        print(f"  Customer: {customer_num}")
        print(f"  Status:   {status}")
        print(f"  Started:  {date_str}")
        print(f"  Reason:   {getattr(call, 'ended_reason', 'N/A')}")
        print("-" * 30)

if __name__ == "__main__":
    # --- Execute Script ---
    print("=== Vapi SDK CLI Tool ===")
    
    # 1. Show existing assistants
    list_assistants()
    
    # 2. Show recent calls
    list_calls()
    
    # 3. Update an assistant (Example: Change Morgan's name)
    # update_assistant("964db1f9-09bb-4473-8e42-cc21a299ebbd", name="Morgan Updated")
    
    # 4. Create a new one
    # create_assistant()
    
    print("\n✨ Done!")