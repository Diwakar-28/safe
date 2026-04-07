import subprocess
import sys

def install_packages():
    packages = [
        "bitsandbytes",
        "peft",
        "trl",
        "transformers",
        "datasets",
        "accelerate"
    ]
    
    print("Installing training dependencies for Suraksha AI Fine-Tuning...")
    for package in packages:
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", package])
            print(f"Successfully installed {package}")
        except Exception as e:
            print(f"Error installing {package}: {e}")

if __name__ == "__main__":
    install_packages()
