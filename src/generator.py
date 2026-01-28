from transformers import pipeline
import torch
import random
import logging
import re
import math  

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class CommentGenerator:
    def __init__(self):
        self.device = 0 if torch.cuda.is_available() else -1
        model_id = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"
        
        logger.info(f"⚡ Loading LLM ({model_id}) on Device: {self.device}...")
        
        self.generator = pipeline(
            "text-generation", 
            model=model_id, 
            model_kwargs={"dtype": torch.float16}, 
            device=self.device
        )
        logger.info("✅ TinyLlama Loaded Successfully.")

    def generate_comments(self, rumor_text, count=50):
        comments = []
        logger.info(f"🧠 Generating target {count} comments for: '{rumor_text}'")

        batch_size = 5
        
        batches = math.ceil(count / batch_size) 
        
        system_prompt = (
            "<|system|>\n"
            "You are a simulation of a social media comment section. "
            "Generate realistic, short, and varied user reactions to the news given. "
            "Mix skepticism, panic, jokes, and support. It is not mandatory to use all types. Analyze the news and use any or all appropriate types to generate comments."
            "Output exactly 5 distinct comments separated by newlines.</s>\n"
        )

        for b in range(batches):
            if len(comments) >= count:
                break

            user_prompt = f"<|user|>\nThe news is: '{rumor_text}'. Write 5 tweets reacting to this.</s>\n<|assistant|>\n"
            full_prompt = system_prompt + user_prompt
            
            try:
                output = self.generator(
                    full_prompt, 
                    max_new_tokens=150,
                    do_sample=True,
                    temperature=0.9,
                    top_k=50,
                    top_p=0.95,
                    repetition_penalty=1.2
                )
                
                generated_text = output[0]['generated_text']
                
                if "<|assistant|>" in generated_text:
                    response_part = generated_text.split("<|assistant|>\n")[-1]
                else:
                    response_part = generated_text

                raw_lines = response_part.strip().split('\n')
                
                for line in raw_lines:
                    clean = re.sub(r'^\d+\.\s*|- |"|\'', '', line).strip()
                    
                    if len(clean) > 5 and len(comments) < count:
                        comments.append({
                            "id": len(comments),
                            "user": f"User_{random.randint(1000, 9999)}",
                            "text": clean,
                            "stance": "Neutral" 
                        })

            except Exception as e:
                logger.error(f"Batch generation failed: {e}")

        logger.info(f"✅ Generated {len(comments)} total comments.")
        return comments