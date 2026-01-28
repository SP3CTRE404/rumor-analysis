import torch
from transformers import AutoTokenizer, RobertaForSequenceClassification, pipeline
import os
import logging
from typing import Any, Dict, List, Union

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class RumorAnalyzer:
    def __init__(self, model_path=None):
        # Force CPU to save VRAM
        self.device = torch.device("cpu")
        
        if model_path is None:
            base_dir = os.path.dirname(os.path.abspath(__file__)) 
            self.model_path = os.path.join(base_dir, "../model/sentiment_model/rumor_severity_model")
        else:
            self.model_path = model_path

        self._load_models()

    def _load_models(self):
        try:
            logger.info("Loading RoBERTa Severity Model on CPU...")
            if os.path.exists(self.model_path):
                self.tokenizer = AutoTokenizer.from_pretrained(self.model_path)
                self.model = RobertaForSequenceClassification.from_pretrained(self.model_path)
                # FIX: Suppress linter error for PyTorch .to() method
                self.model.to(self.device) # type: ignore
                logger.info("✅ Local Severity Model loaded")
            else:
                logger.warning(f"⚠️ Model not found at {self.model_path}. Using default weights.")
                self.model = None

            logger.info("Loading Zero-Shot Security Layer...")
            self.security_classifier = pipeline(
                "zero-shot-classification", 
                model="facebook/bart-large-mnli", 
                device=-1
            )
            logger.info("✅ Security Layer loaded")

        except Exception as e:
            logger.error(f"Failed to load models: {e}")
            raise e

    def _keyword_override(self, text):
        triggers = ["bomb", "blast", "explosion", "kill", "suicide", "murder", "terrorist", "weapon", "nuclear", "biohazard"]
        text_lower = text.lower()
        for t in triggers:
            if t in text_lower:
                logger.info(f"⚠️ Keyword Override Triggered: '{t}' found.")
                return 5
        return None

    def get_severity_score(self, text):
        override = self._keyword_override(text)
        if override:
            return override

        threat_labels = [
            "direct threat of violence", "terrorism or extremism",
            "bomb threat or explosion", "mass shooting or killing",
            "suicide or self-harm", "coordinated attack planning",
            "bio-weapon or nuclear threat", "government overthrow or coup",
            "rioting and civil unrest"
        ]
        
        # 2. Zero-Shot Security Check
        try:
            security_check: Any = self.security_classifier(text, threat_labels)
            
            if isinstance(security_check, dict) and "scores" in security_check:
                scores = security_check["scores"]
                if isinstance(scores, list) and len(scores) > 0:
                    top_score = scores[0]
                    if top_score > 0.6:
                        return 5
        except Exception as e:
            logger.warning(f"Zero-shot check warning: {e}")

        # 3. Local Model Check
        if self.model is None:
            return 1

        inputs = self.tokenizer(text, return_tensors="pt", truncation=True, max_length=256).to(self.device)
        with torch.no_grad():
            logits = self.model(**inputs).logits
            probs = torch.sigmoid(logits)
            raw_score = torch.sum((probs > 0.5).int()).item()
            return raw_score

    def calculate_threat_score(self, severity, verification, social_feed):
        
        score = float(severity)

        # --- Panic Score (Max 4.0) ---
        fear_count = sum(1 for c in social_feed if "Fear" in c.get('stance', ''))
        total_comments = len(social_feed)
        fear_ratio = 0.0
        
        if total_comments > 0:
            fear_ratio = fear_count / total_comments
            # Panic Multiplier
            score += (fear_ratio * 4.0)

        # --- Fact Check Modifier ---
        status = verification.get('status', 'Unverified')
        
        if status == "Unverified":
            score += 1.5
        elif status == "Verified":
            pass 
        elif status == "Debunked":
            # --- HYSTERIA LOCK ---
            # If Severity is High (4+) OR Panic is High (>50%), 
            # we IGNORE the "Debunked" status.
            if severity >= 4: 
                logger.info("⚠️ Hysteria Lock Active: High Severity prevents score drop.")
                score -= 0.5 # Minimal deduction for "Debunked" if it's a bomb
            else:
                score -= 5.0 # Low severity + Debunked = Zero Threat

        return round(max(0, min(10, score)), 1)