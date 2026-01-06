from google.cloud import storage
import json
import os

# Si no hay variable, usa un bucket default (solo para evitar crash en local)
BUCKET_NAME = os.getenv("BUCKET_NAME", "tu-bucket-gcs")

def get_bucket():
    client = storage.Client()
    return client.bucket(BUCKET_NAME)

def save_greeting(code: str, data: dict):
    try:
        bucket = get_bucket()
        blob = bucket.blob(f"{code}.json")
        blob.upload_from_string(
            data=json.dumps(data),
            content_type='application/json'
        )
        return True
    except Exception as e:
        print(f"Error GCS (Probablemente no autenticado en local): {e}")
        # Fallback local para desarrollo si no tienes credenciales de GCS a mano
        with open(f"{code}.json", "w") as f:
            json.dump(data, f)
        return True

def get_greeting(code: str):
    try:
        bucket = get_bucket()
        blob = bucket.blob(f"{code}.json")
        if not blob.exists():
            return None
        content = blob.download_as_string()
        return json.loads(content)
    except Exception:
        # Fallback local
        if os.path.exists(f"{code}.json"):
            with open(f"{code}.json", "r") as f:
                return json.load(f)
        return None