from fastapi import FastAPI

app = FastAPI(
    title="VIGIL",
    description="Digital Evidence Preservation Intelligence",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "project": "VIGIL",
        "message": "Know What Matters. Preserve What May Disappear.",
        "status": "System Online"
    }