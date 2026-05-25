from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os
import time
import logging

DEFAULT_COMMENT_COUNT = 50 

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    pass
    
    from analyzer import RumorAnalyzer
    from simulation import RumorSimulation
    from fact_checker import FactChecker
    from generator import CommentGenerator
    from stance_analyzer import StanceAnalyzer
    
    brain = RumorAnalyzer()
    verifier = FactChecker()     
    analyst = StanceAnalyzer()   
    body = RumorSimulation()     
    crowd = CommentGenerator()   
    
    pass

except Exception as e:
    logger.error(f"CRITICAL LOAD ERROR: {e}")
    sys.exit(1)

app = Flask(__name__)
CORS(app)

@app.route('/api/analyze', methods=['POST'])
def analyze_rumor():
    try:
        data = request.json
        text = data.get('text', '')
        target_count = data.get('count', DEFAULT_COMMENT_COUNT)

        if not text:
            return jsonify({'error': 'No text provided'}), 400

        pass

        severity = brain.get_severity_score(text)
        
        verification = verifier.verify_rumor(text)
        
        raw_comments = crowd.generate_comments(text, count=target_count)
        
        feed = analyst.analyze_stance(raw_comments)
        
        sim_data = body.run(severity)

        final_score = brain.calculate_threat_score(severity, verification, feed)
        
        pass

        response = {
            "status": "success",
            "threat_score": final_score,
            "analysis": {
                "severity": severity,
                "verification": verification
            },
            "social_feed": feed,
            "simulation": sim_data
        }
        
        return jsonify(response)

    except Exception as e:
        logger.error(f"Pipeline Error: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True, use_reloader=False)