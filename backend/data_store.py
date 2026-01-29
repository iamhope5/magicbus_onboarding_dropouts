"""
Simple in-memory data store for demo purposes.
In production, this would be replaced with a proper database.
"""
from typing import Dict, Optional
from models import ApplicationPayload, KycResponse

# In-memory storage
_applications: Dict[str, ApplicationPayload] = {}
_kyc_results: Dict[str, KycResponse] = {}


def store_application(payload: ApplicationPayload) -> None:
    """Store an application payload."""
    _applications[payload.applicationId] = payload


def get_application(application_id: str) -> Optional[ApplicationPayload]:
    """Retrieve an application payload by ID."""
    return _applications.get(application_id)


def store_kyc_result(application_id: str, result: KycResponse) -> None:
    """Store a KYC result."""
    _kyc_results[application_id] = result


def get_kyc_result(application_id: str) -> Optional[KycResponse]:
    """Retrieve a KYC result by application ID."""
    return _kyc_results.get(application_id)


def list_applications() -> list[str]:
    """List all application IDs."""
    return list(_applications.keys())
