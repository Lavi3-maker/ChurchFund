
import requests
from django.conf import settings


def get_access_token():

    consumer_key = settings.DARAJA_CONSUMER_KEY
    consumer_secret = settings.DARAJA_CONSUMER_SECRET

    if not consumer_key or not consumer_secret:
        raise ValueError("Daraja credentials are missing.")

    url = (
        f"{settings.DARAJA_BASE_URL}"
        "/oauth/v1/generate?grant_type=client_credentials"
    )

    response = requests.get(
        url,
        auth=(consumer_key, consumer_secret),
        timeout=30
    )

    response.raise_for_status()

    data = response.json()

    access_token = data.get('access_token')

    if not access_token:
        raise ValueError("Daraja did not return an access token.")

    return access_token

def register_c2b_urls():
    access_token = get_access_token()

    url = f"{settings.DARAJA_BASE_URL}/mpesa/c2b/v2/registerurl"

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    payload = {
        "ShortCode": "174379",
        "ResponseType": "Completed",
        "ConfirmationURL": "https://3ljpkt9x-8000.inc1.devtunnels.ms/api/payments/confirm/",
        "ValidationURL": "https://3ljpkt9x-8000.inc1.devtunnels.ms/api/payments/validate/",
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30,
    )

    print("Safaricom status:", response.status_code)
    print("Safaricom response:", response.text)

    if response.ok:
        return response.json()

    return {
        "status_code": response.status_code,
        "error": response.text,
    }
