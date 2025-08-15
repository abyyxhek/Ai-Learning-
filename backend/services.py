import os
import json
from openai import OpenAI # Import OpenAI's library
from pydantic import BaseModel, Field
from typing import List, Optional

# --- Function to load config from JSON file ---
def load_config():
    """Loads configuration from config.json."""
    config_path = os.path.join(os.path.dirname(__file__), 'config.json')
    try:
        with open(config_path, 'r') as f:
            config = json.load(f)
        return config
    except FileNotFoundError:
        raise FileNotFoundError("config.json not found.")
    except json.JSONDecodeError:
        raise ValueError("Error decoding config.json.")

# --- Configure the OpenAI client ---
config = load_config()
api_key = config.get("OPENAI_API_KEY")
if not api_key:
    raise ValueError("OPENAI_API_KEY not found in config.json")
client = OpenAI(api_key=api_key)


# --- Pydantic Models for Structured Output (No changes here) ---
class Topic(BaseModel):
    topic_name: str = Field(..., description="The specific topic or concept to learn.")
    description: str = Field(..., description="A brief, one-sentence explanation of the topic.")
    resources: List[str] = Field(..., description="A list of 2-3 useful URLs for learning this topic.")

class Module(BaseModel):
    module_name: str = Field(..., description="A logical module or section name (e.g., 'Introduction to Python').")
    topics: List[Topic] = Field(..., description="A list of topics within this module.")
    project_idea: Optional[str] = Field(None, description="A simple project to apply the module's concepts.")

class LearningPath(BaseModel):
    learning_goal: str
    path: List[Module]

# --- The generate_learning_path function, now using OpenAI ---
def generate_learning_path(goal: str, skill_level: str) -> LearningPath:
    """
    Generates a personalized learning path using the OpenAI API.
    """
    prompt = f"""
    You are an expert curriculum designer. Your task is to generate a personalized, structured learning path for a user.

    **User's Goal:** {goal}
    **User's Skill Level:** {skill_level}

    Please generate a comprehensive learning path consisting of several modules. Each module should contain specific, ordered topics with brief descriptions and 2-3 high-quality resource links (URLs). Also, suggest a simple project for each module.

    **Output MUST be in a valid JSON format that adheres to the following schema:**
    {{
      "learning_goal": "{goal}",
      "path": [
        {{
          "module_name": "Module 1 Name",
          "topics": [
            {{
              "topic_name": "Topic 1.1 Name",
              "description": "Brief description of topic 1.1.",
              "resources": ["http://example.com/resource1", "http://example.com/resource2"]
            }}
          ],
          "project_idea": "A simple project idea for Module 1."
        }}
      ]
    }}

    **IMPORTANT:** Respond ONLY with the raw JSON object. Do not include any introductory text, explanations, or markdown formatting like ```json.
    """

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are an expert curriculum designer outputting JSON."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.5,
        )

        response_content = response.choices[0].message.content
        
        # Parse the JSON string from the AI into our Pydantic model
        parsed_path = LearningPath.parse_raw(response_content)
        return parsed_path

    except Exception as e:
        print(f"An error occurred with the OpenAI API: {e}")
        raise