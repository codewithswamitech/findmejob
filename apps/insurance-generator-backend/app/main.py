from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import image_requests, products, templates

app = FastAPI(
    title="Insurance Generator Backend API",
    description="Backend API for insurance product image generation",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(templates.router)
app.include_router(image_requests.router)


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
