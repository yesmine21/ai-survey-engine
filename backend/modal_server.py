import modal
import os

# Define environment
image = (
    modal.Image.debian_slim()
    .pip_install("llama-cpp-python", "huggingface_hub")
)

app = modal.App("sauerkraut-survey-engine", image=image)
vol = modal.Volume.from_name("model-store")


@app.cls(gpu="A10G", volumes={"/models": vol}, scaledown_window=300)
class ModelServer:
    @modal.enter()
    def setup(self):
        from llama_cpp import Llama
        # ⚠️ Verify this filename matches your modal volume ls output
        model_filename = "Llama-3-SauerkrautLM-8b-Instruct-Q4_K_S.gguf"
        model_path = f"/models/{model_filename}"

        if not os.path.exists(model_path):
            print(f"❌ Model missing. Files found: {os.listdir('/models')}")
            raise FileNotFoundError(f"Model not found: {model_path}")

        print(f"🚀 Loading model...")
        self.llm = Llama(
            model_path=model_path,
            n_gpu_layers=-1,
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
        """Free-form mode for CHAT (New!)"""
        output = self.llm.create_chat_completion(
            messages=[{"role": "user", "content": prompt}],
            temperature=0.8,  # Slightly higher creativity for chat
            max_tokens=1000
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
                        "pain_points": {
                            "type": "array",
                            "items": {"type": "string"}
                        },
                        "positive_feedback": {
                            "type": "array",
                            "items": {"type": "string"}
                        },
                        "improvement_suggestions": {
                            "type": "array",
                            "items": {"type": "string"}
                        },
                        "key_themes": {
                            "type": "array",
                            "items": {"type": "string"}
                        }
                    },
                    "required": ["pain_points", "positive_feedback", "improvement_suggestions", "key_themes"]
                }
            },
            temperature=0.3  # Lower temp for analysis
        )
        return output["choices"][0]["message"]["content"]