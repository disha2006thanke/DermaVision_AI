
import requests

case_id = "CASE-20260924-164113"

url = f"http://127.0.0.1:5000/api/cases/{case_id}/summary"

try:
    response = requests.post(url, timeout=60)

    print("STATUS:", response.status_code)
    print("RESPONSE:")

    try:
        print(response.json())
    except ValueError:
        print(response.text)

except requests.RequestException as exc:
    print("Request failed:", exc)
