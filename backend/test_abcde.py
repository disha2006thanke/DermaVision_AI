import requests

case_id = "CASE-20260924-164113"

url = f"http://127.0.0.1:5000/api/cases/{case_id}"

data = {
    "abcde": {
        "A": "Asymmetry: mild asymmetry observed",
        "B": "Border: slightly irregular",
        "C": "Color: multiple shades observed",
        "D": "Diameter: requires clinical measurement",
        "E": "Evolution: history required from patient"
    }
}

response = requests.put(
    url,
    json=data
)

print("STATUS:", response.status_code)
print("RESPONSE:")

print(response.json())