from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.onboarding_routes import router

app = FastAPI(
    title="Magic Bus Onboarding API",
    description="Backend API for Magic Bus youth onboarding and KYC verification",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(router)


@app.get("/")
async def root():
    return {
        "message": "Magic Bus Onboarding API",
        "version": "1.0.0",
        "endpoints": {
            "kyc_verify": "/api/kyc/verify"
        }
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
