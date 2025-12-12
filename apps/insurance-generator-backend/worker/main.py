from fastapi import FastAPI

app = FastAPI(title="Insurance Generator Worker")


@app.get("/healthz", tags=["health"])
def healthz():
    return {"status": "ok"}
