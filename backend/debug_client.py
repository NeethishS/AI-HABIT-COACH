
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

try:
    client = TestClient(app)
    print("TestClient(app) successful")
except Exception as e:
    print(f"TestClient(app) failed: {e}")


try:
    from httpx import ASGITransport, Client
    transport = ASGITransport(app=app)
    client = Client(transport=transport, base_url="http://test")
    print(f"Manual httpx Client successful. Type: {type(client)}")
    print(f"Has post method: {hasattr(client, 'post')}")
    try:
        resp = client.get("/")
        print(f"Request successful: {resp.status_code}")
    except Exception as req_err:
        print(f"Request failed: {req_err}")
except Exception as e:
    print(f"Manual httpx Client failed: {e}")
