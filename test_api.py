import urllib.request

url = "http://127.0.0.1:5000/api/preprocess"

with open("test.jpg", "rb") as f:
    image_data = f.read()

boundary = "----WebKitFormBoundary123456"

body = (
    f"--{boundary}\r\n"
    'Content-Disposition: form-data; name="image"; filename="test.jpg"\r\n'
    "Content-Type: image/jpeg\r\n"
    "\r\n"
).encode() + image_data + (
    f"\r\n--{boundary}--\r\n"
).encode()

request = urllib.request.Request(
    url,
    data=body,
    method="POST",
    headers={
        "Content-Type": f"multipart/form-data; boundary={boundary}"
    }
)

try:
    response = urllib.request.urlopen(request)
    print("HTTP STATUS:", response.status)
    print(response.read().decode())

except urllib.error.HTTPError as e:
    print("HTTP ERROR:", e.code)
    print(e.read().decode())

except Exception as e:
    print("ERROR:", e)