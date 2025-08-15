from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from services import generate_learning_path, LearningPath

app = FastAPI()

# --- CORS Middleware ---
# Allows your frontend (running on localhost:3000) to communicate with this backend.
origins = [
    "http://localhost:3000",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Request Body Model ---
class PathRequest(BaseModel):
    goal: str
    skill_level: str = "Beginner"

@app.get("/")
def read_root():
    return {"message": "AI Learning Path Generator API is running."}

@app.post("/generate-path", response_model=LearningPath)
async def create_learning_path(request: PathRequest):
    """
    API endpoint to generate the learning path.
    """
    if not request.goal:
        raise HTTPException(status_code=400, detail="Learning goal cannot be empty.")
    
    try:
        learning_path = generate_learning_path(request.goal, request.skill_level)
        return learning_path
    except Exception as e:
        # This will catch errors from the service, like API failures
        raise HTTPException(status_code=500, detail=f"Failed to generate learning path: {str(e)}")