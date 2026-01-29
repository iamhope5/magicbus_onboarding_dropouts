"""
Utility functions for the Magic Bus backend.
"""
import json
from typing import Dict, Any


def load_demo_data(file_path: str = "data/demo_data.json") -> Dict[str, Any]:
    """
    Load demo data from JSON file.
    """
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
    except json.JSONDecodeError:
        return {}


def save_demo_data(data: Dict[str, Any], file_path: str = "data/demo_data.json") -> None:
    """
    Save demo data to JSON file.
    """
    import os
    os.makedirs(os.path.dirname(file_path), exist_ok=True)
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
