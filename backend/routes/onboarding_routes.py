from fastapi import APIRouter, HTTPException
import sys
from pathlib import Path

# Add parent directory to path for imports
backend_dir = Path(__file__).parent.parent
sys.path.insert(0, str(backend_dir))

from models import ApplicationPayload, KycResponse
from services.kyc_service import run_kyc

router = APIRouter(prefix="/api/kyc", tags=["KYC"])


@router.post("/verify", response_model=KycResponse)
async def verify_kyc(payload: ApplicationPayload) -> KycResponse:
    """
    Accepts an ApplicationPayload and returns the same payload with KYC verification results.
    """
    try:
        kyc_result = run_kyc(payload)
        return KycResponse(
            payload=payload,
            kyc_verification=kyc_result
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"KYC verification failed: {str(e)}")
