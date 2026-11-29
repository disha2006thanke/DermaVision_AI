import requests

url = "http://127.0.0.1:5000/api/cases"

data = {
    "patient": {
        "name": "Rahul Patil",
        "age": 28,
        "gender": "Male"
    },
    "original_image": "test-image.jpg"
}

response = requests.post(url, json=data)

print("STATUS:", response.status_code)
print("RESPONSE:")
print(response.json())