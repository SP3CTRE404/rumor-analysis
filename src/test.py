import os
import sys
import time

# Ensure we can find the src modules
sys.path.append(os.path.join(os.getcwd(), "src"))

print(" Importing Modules...")
try:
    from analyzer import RumorAnalyzer
    from fact_checker import FactChecker
    from generator import CommentGenerator
    from simulation import RumorSimulation
    from stance_analyzer import StanceAnalyzer
except ImportError:
    print(" Error: Run this from the project root.")
    sys.exit(1)


def main():
    print("\n" + "=" * 60)
    print("    BACKEND LIVE MONITORING MODE")
    print("=" * 60)

    # --- 1. INITIALIZATION ---
    try:
        print("   [1/5] Loading AI Engines... (This may take 10-20s)")
        brain = RumorAnalyzer()  # CPU
        verifier = FactChecker()  # CPU
        analyst = StanceAnalyzer()  # CPU
        body = RumorSimulation()
        crowd = CommentGenerator()  # GPU
        print("  Engines Ready.\n")
    except Exception as e:
        print(f" Error: {e}")
        return

    # INPUT
    TEST_TEXT = "Vidhi and I are having a child."

    print(f" INPUT RECEIVED: '{TEST_TEXT}'\n")

    # --- 2. LIVE EXECUTION ---

    # STEP A: SEVERITY
    print(">> [MODULE 1] Running Severity Analysis (RoBERTa)...")
    start = time.time()
    severity = brain.get_severity_score(TEST_TEXT)
    duration = time.time() - start

    # IMMEDIATE PRINT
    print(f"    RESULT: Severity Level {severity}/5")
    if severity >= 4:
        print("     ALERT: High Threat Detected")
    else:
        print("     INFO: Low/Medium Priority")
    print(f"   (Latency: {duration:.2f}s)\n")

    # STEP B: FACT CHECK
    print(">> [MODULE 2] Verifying Truth (Flan-T5)...")
    start = time.time()
    fact_check = verifier.verify_rumor(TEST_TEXT)
    duration = time.time() - start

    # IMMEDIATE PRINT
    status = fact_check["status"]
    print(f"    RESULT: Verdict is '{status.upper()}'")
    print(f"   ℹ️  Confidence: {fact_check['reliability']}")
    print(f"   (Latency: {duration:.2f}s)\n")

    # STEP C: CROWD GENERATION
    print(">> [MODULE 3] Generating Synthetic Crowd (TinyLlama)...")
    print("   ... Hallucinating 50 unique user reactions (Please Wait) ...")
    start = time.time()

    raw_comments = crowd.generate_comments(TEST_TEXT, count=50)
    duration = time.time() - start

    # IMMEDIATE PRINT
    print(f"    RESULT: Successfully generated {len(raw_comments)} comments.")
    print(f"   (Latency: {duration:.2f}s)\n")

    # STEP D: STANCE ANALYSIS
    print(">> [MODULE 4] Analyzing Crowd Sentiment (RoBERTa)...")
    start = time.time()
    analyzed_comments = analyst.analyze_stance(raw_comments)
    duration = time.time() - start

    # Calculate Stats
    fear_count = sum(1 for c in analyzed_comments if "Fear" in c["stance"])
    support_count = sum(1 for c in analyzed_comments if "Supportive" in c["stance"])
    neutral_count = sum(1 for c in analyzed_comments if "Neutral" in c["stance"])

    # IMMEDIATE PRINT
    print("    RESULT: Crowd Breakdown:")
    print(f"      -  Fear/Panic:   {fear_count} users")
    print(f"      -  Supportive:   {support_count} users")
    print(f"      -  Neutral:      {neutral_count} users")
    print(f"   (Latency: {duration:.2f}s)\n")

    # STEP E: SIMULATION
    print(">> [MODULE 5] Running Viral Simulation (SIR Model)...")
    sim_data = body.run(severity)
    print("    RESULT: Prediction Complete.")
    print(f"      - Peak Infection: {sim_data['peak_infection']} people")
    print(f"      - Time to Peak:   {sim_data['time_to_peak']:.1f} hours\n")

    # --- 3. FINAL AGGREGATION ---
    print("=" * 60)
    print("    FINAL THREAT REPORT")
    print("=" * 60)

    # Calculate Score
    score = severity * 2
    if len(analyzed_comments) > 0 and (fear_count / len(analyzed_comments)) > 0.5:
        score += 1
    if fact_check["status"] == "Debunked":
        score -= 1 if severity >= 4 else 3
    final_score = max(0, min(10, score))

    print(f"THREAT INDEX: {final_score}/10")
    print("-" * 30)
    print("LIVE FEED SAMPLE (Top 3):")
    for i, c in enumerate(analyzed_comments[:3]):
        print(f"{i + 1}. [{c['stance'][0]}] {c['text'][:80]}...")
    print("-" * 30)


if __name__ == "__main__":
    main()
