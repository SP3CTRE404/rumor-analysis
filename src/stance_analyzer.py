from transformers import pipeline
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class StanceAnalyzer:
    def __init__(self):
        # FIX: Force CPU to save VRAM
        self.device = -1 
        logger.info("Loading Stance Analyzer on CPU...")
        
        self.classifier = pipeline(
            "text-classification", 
            model="cardiffnlp/twitter-roberta-base-sentiment",
            device=self.device
        )
        logger.info("Stance Analyzer Loaded.")

    def analyze_stance(self, comments):
        results = []
        for comment in comments:
            try:
                text = comment['text']
                # Truncate to 512 tokens to prevent crash on long generated text
                output = self.classifier(text[:512])[0]
                label = output['label']
                
                if label == 'LABEL_0':
                    stance = "Fear/Negative"
                elif label == 'LABEL_2':
                    stance = "Supportive/Positive"
                else:
                    stance = "Neutral"

                comment['stance'] = stance
                comment['confidence'] = output['score']
                results.append(comment)
            except Exception as e:
                logger.warning(f"Skipping comment due to error: {e}")
                
        return results