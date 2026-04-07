import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig, TrainingArguments
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from datasets import load_dataset
from trl import SFTTrainer
import os

def train():
    model_id = "Qwen/Qwen2.5-3B-Instruct"
    dataset_id = "keivalya/MedQuad-MedicalQnADataset" # A popular MedQuAD version on HF
    
    print(f"Loading {model_id} in 4-bit for Suraksha AI Fine-Tuning...")
    
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_use_double_quant=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.float16
    )
    
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    tokenizer.pad_token = tokenizer.eos_token
    
    model = AutoModelForCausalLM.from_pretrained(
        model_id,
        quantization_config=bnb_config,
        device_map="auto",
        torch_dtype=torch.float16
    )
    
    model = prepare_model_for_kbit_training(model)
    
    lora_config = LoraConfig(
        r=16,
        lora_alpha=32,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM"
    )
    
    model = get_peft_model(model, lora_config)
    print("Model prepared for QLoRA training.")
    
    print("Loading MedQuAD dataset...")
    dataset = load_dataset(dataset_id, split="train[:5000]") # Use first 5000 for efficiency
    
    def format_prompts(examples):
        output_texts = []
        for i in range(len(examples['Question'])):
            text = f"<|im_start|>system\nYou are Suraksha AI, a specialized medical assistant. Provide accurate medical advice.<|im_end|>\n"
            text += f"<|im_start|>user\n{examples['Question'][i]}<|im_end|>\n"
            text += f"<|im_start|>assistant\n{examples['Answer'][i]}<|im_end|>"
            output_texts.append(text)
        return output_texts

    training_args = TrainingArguments(
        output_dir="./suraksha-expert-adapter",
        per_device_train_batch_size=1,
        gradient_accumulation_steps=4,
        learning_rate=2e-4,
        max_steps=100, # Demo steps
        logging_steps=10,
        fp16=True,
        optim="paged_adamw_32bit",
        save_strategy="steps",
        save_steps=50,
        report_to="none"
    )
    
    trainer = SFTTrainer(
        model=model,
        train_dataset=dataset,
        args=training_args,
        max_seq_length=512,
        formatting_func=format_prompts,
        tokenizer=tokenizer,
    )
    
    print("Starting Fine-Tuning...")
    trainer.train()
    
    print("Saving Expert Adapter...")
    model.save_pretrained("./suraksha-expert-adapter")
    tokenizer.save_pretrained("./suraksha-expert-adapter")
    print("Fine-tuning complete!")

if __name__ == "__main__":
    train()
