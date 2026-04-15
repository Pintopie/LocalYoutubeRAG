import re
from datetime import timedelta
from typing import Optional

def extract_video_id(url: str) -> Optional[str]:
    # Handles youtube.com/watch?v=ID and youtu.be/ID
    match = re.search(r"(?:v=|\/)([0-9A-Za-z_-]{11}).*", url)
    return match.group(1) if match else None

def format_timestamp(seconds: float) -> str:
    td = timedelta(seconds=int(seconds))
    return str(td)
