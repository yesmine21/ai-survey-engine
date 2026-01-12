import modal
import os

vol = modal.Volume.from_name("model-store", create_if_missing=True)
image = modal.Image.debian_slim().pip_install("huggingface_hub")
app = modal.App("model-downloader", image=image)


@app.function(volumes={"/models": vol})
def download_from_huggingface():
    from huggingface_hub import hf_hub_download

    # This is the exact file your server is looking for
    REPO_ID = "bartowski/Llama-3-SauerkrautLM-8b-Instruct-GGUF"
    FILENAME = "Llama-3-SauerkrautLM-8b-Instruct-Q4_K_S.gguf"

    print(f"⏳ Downloading {FILENAME}...")

    save_path = hf_hub_download(
        repo_id=REPO_ID,
        filename=FILENAME,
        local_dir="/models",
        local_dir_use_symlinks=False
    )

    print(f"✅ Download complete!")
    print(f"📂 Files in volume: {os.listdir('/models')}")