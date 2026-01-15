import modal
import os

# --- 1. IMAGE DEFINITION (FAST BUILD) ---
image = (
    modal.Image.from_registry(
        "nvidia/cuda:12.2.2-devel-ubuntu22.04", add_python="3.11"
    )
    .pip_install("huggingface_hub", "python-dotenv")
    # Use pre-built wheels to avoid "cmake" errors and long build times
    .pip_install(
        "llama-cpp-python",
        extra_options="--extra-index-url https://abetlen.github.io/llama-cpp-python/whl/cu122"
    )
)

app = modal.App("sauerkraut-survey-engine", image=image)
vol = modal.Volume.from_name("model-store")


@app.cls(gpu="A10G", volumes={"/models": vol}, scaledown_window=300)
class ModelServer:
    @modal.enter()
    def setup(self):
        from llama_cpp import Llama
        model_filename = "Llama-3-SauerkrautLM-8b-Instruct-Q4_K_S.gguf"
        model_path = f"/models/{model_filename}"

        if not os.path.exists(model_path):
            print(f" Model missing. Files found: {os.listdir('/models')}")
            raise FileNotFoundError(f"Model not found: {model_path}")

        print(f" Loading model with GPU support...")

        # Verify GPU visibility
        try:
            import subprocess
            subprocess.run(["nvidia-smi"], check=True)
            print(" GPU detected by OS")
        except:
            print(" nvidia-smi failed (Might just be a build-time warning)")

        self.llm = Llama(
            model_path=model_path,
            n_gpu_layers=-1,  # -1 means "put ALL layers on GPU"
            n_ctx=4096,
            verbose=False
        )

    @modal.method()
    def generate(self, prompt: str):
        """Strict JSON mode for SURVEYS"""
        return self.llm.create_chat_completion(
            messages=[{"role": "user", "content": prompt}],
            response_format={
                "type": "json_object",
                "schema": {
                    "type": "object",
                    "properties": {
                        "choice_id": {"type": "string"},
                        "reasoning": {"type": "string"}
                    },
                    "required": ["choice_id", "reasoning"]
                }
            },
            temperature=0.7
        )["choices"][0]["message"]["content"]

    @modal.method()
    def chat(self, prompt: str):
        """Free-form mode for CHAT"""
        output = self.llm.create_chat_completion(
            messages=[{"role": "user", "content": prompt}],
            temperature=0.8,
            max_tokens=1000,
            stop=["User:", "System:", "Conversation History:"]
        )
        return output["choices"][0]["message"]["content"]

    @modal.method()
    def summarize(self, prompt: str):
        """Specific JSON mode for FEEDBACK SUMMARIES"""
        output = self.llm.create_chat_completion(
            messages=[{"role": "user", "content": prompt}],
            response_format={
                "type": "json_object",
                "schema": {
                    "type": "object",
                    "properties": {
                        "pain_points": {"type": "array", "items": {"type": "string"}},
                        "positive_feedback": {"type": "array", "items": {"type": "string"}},
                        "improvement_suggestions": {"type": "array", "items": {"type": "string"}},
                        "key_themes": {"type": "array", "items": {"type": "string"}}
                    },
                    "required": ["pain_points", "positive_feedback", "improvement_suggestions", "key_themes"]
                }
            },
            temperature=0.3
        )
        return output["choices"][0]["message"]["content"]

    # --- THIS WAS MISSING! ---
    @modal.method()
    def create_persona(self, prompt: str):
        """Generates a full persona profile in strict JSON"""
        print(f"🧬 Generating Persona on GPU...")
        output = self.llm.create_chat_completion(
            messages=[{"role": "user", "content": prompt}],
            response_format={
                "type": "json_object",
                "schema": {
                    "type": "object",
                    "properties": {
                        "name": {"type": "string"},
                        "system_prompt": {"type": "string"},
                        "age_range": {"type": "string"},
                        "occupation": {"type": "string"},
                        "education": {"type": "string"},
                        "tech_savviness": {"type": "string", "enum": ["Low", "Medium", "High"]},
                        "traits": {"type": "array", "items": {"type": "string"}},
                        "values": {"type": "array", "items": {"type": "string"}},
                        "frustrations": {"type": "array", "items": {"type": "string"}},
                        "sexual_orientation": {"type": "string"},
                        "gender_identity": {"type": "string"},
                        "ethnicity": {"type": "string"},
                        "household_type": {"type": "string"},
                        "dependents": {"type": "string"},
                        "employment_status": {"type": "string"},
                        "housing_situation": {"type": "string"},
                        "income_level": {"type": "string"}
                    },
                    "required": [
                        "name", "system_prompt", "age_range", "occupation", "traits", "frustrations",
                        "sexual_orientation", "gender_identity", "ethnicity", "household_type",
                        "employment_status", "housing_situation", "income_level"
                    ]
                }
            },
            temperature=1.0,  # Maximum creativity for diverse, unique personas
            max_tokens=2048  # Increased for more detailed personas
        )
        return output["choices"][0]["message"]["content"]