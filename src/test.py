import os
import sys
import time

# Ensure we can find the src modules
sys.path.append(os.path.join(os.getcwd(), "src"))

# ANSI Colors for a professional terminal look
RED = "\033[91m"
GREEN = "\033[92m"
YELLOW = "\033[93m"
BLUE = "\033[94m"
BOLD = "\033[1m"
END = "\033[0m"

print(f"{BOLD}{BLUE}Initializing Digital Twin Nexus Engine...{END}")

try:
    from analyzer import RumorAnalyzer
    from fact_checker import FactChecker
    from generator import CommentGenerator
    from simulation import RumorSimulation
    from stance_analyzer import StanceAnalyzer
except ImportError:
    print(
        f"{RED}Error: Project structure not found. Ensure you are in the project root.{END}"
    )
    sys.exit(1)


def main():
    print("\n" + "=" * 70)
    print(f"{BOLD}   AMITY UNIVERSITY: MAJOR PROJECT TECHNICAL DEMONSTRATION{END}")
    print(f"{BOLD}   Topic: Agentic AI Rumor Analysis using Hysteria Modeling{END}")
    print("=" * 70)

    # --- 1. INITIALIZATION ---
    try:
        print(f"{YELLOW}[1/5] Loading Transformer Models to Memory...{END}")
        brain = RumorAnalyzer()  # RoBERTa
        verifier = FactChecker()  # RAG (Flan-T5 + DDG)
        analyst = StanceAnalyzer()  # Twitter-RoBERTa
        body = RumorSimulation()  # SIR Logic
        crowd = CommentGenerator()  # TinyLlama-1.1B
        print(f"{GREEN}All AI Engines Loaded and Optimized (VRAM managed).{END}\n")
    except Exception as e:
        print(f"{RED}Initialization Error: {e}{END}")
        return

    # --- 2. INTERACTIVE INPUT ---
    print(f"{BOLD}Awaiting Rumor Input for Analysis...{END}")
    TEST_TEXT = input(f"{BLUE}Enter the rumor text to analyze: {END}")

    if not TEST_TEXT:
        print("No input provided. Exiting.")
        return

    print("\n" + "-" * 40)
    print(f"{BOLD}LIVE COGNITIVE PIPELINE EXECUTION{END}")
    print("-" * 40)

    # STEP A: SEVERITY QUANTIFICATION
    print(f"{BOLD}>> [PHASE I] Severity Quantification (RoBERTa){END}")
    start = time.time()
    severity = brain.get_severity_score(TEST_TEXT)
    duration = time.time() - start

    color = RED if severity >= 4 else (YELLOW if severity >= 2 else GREEN)
    print(f"   RESULT: {color}Severity Level {severity}/5.0{END}")
    print(f"   (Algorithm: Fine-tuned Transfer Learning | Latency: {duration:.2f}s)\n")

    # STEP B: RAG FACT CHECK
    print(f"{BOLD}>> [PHASE II] RAG Evidence Retrieval (Flan-T5 + DDG){END}")
    start = time.time()
    fact_check = verifier.verify_rumor(TEST_TEXT)
    duration = time.time() - start

    status = fact_check["status"]
    verdict_color = (
        GREEN if status == "Verified" else (RED if status == "Debunked" else YELLOW)
    )
    print(f"   RESULT: Verdict is {verdict_color}{status.upper()}{END}")
    print(f"   ℹ️  Reliability Score: {fact_check['reliability']:.2f}")
    print(f"   (Latency: {duration:.2f}s)\n")

    # STEP C: AGENTIC CROWD GENERATION
    print(f"{BOLD}>> [PHASE III] Agentic Digital Twin Simulation (TinyLlama-1.1B){END}")
    print(f"   Generating 50 synthetic user personas and reactions...")
    start = time.time()
    raw_comments = crowd.generate_comments(TEST_TEXT, count=50)
    duration = time.time() - start
    print(f"   RESULT: Successfully generated {len(raw_comments)} agent responses.")
    print(f"   (Latency: {duration:.2f}s)\n")

    # STEP D: STANCE & FEAR ANALYSIS
    print(f"{BOLD}>> [PHASE IV] Crowd Stance Analysis (Twitter-RoBERTa){END}")
    start = time.time()
    analyzed_comments = analyst.analyze_stance(raw_comments)
    duration = time.time() - start

    fear_count = sum(1 for c in analyzed_comments if "Fear" in c["stance"])
    fear_ratio = fear_count / len(analyzed_comments) if analyzed_comments else 0

    print(
        f"   RESULT: Fear Ratio Detected: {RED if fear_ratio > 0.5 else GREEN}{fear_ratio:.2%}{END}"
    )
    print(f"   (Inference Speed: ~{duration / 50:.4f}s per agent)\n")

    # STEP E: VIRAL SIMULATION
    print(f"{BOLD}>> [PHASE V] Network Virality Prediction (SIR Model){END}")
    sim_data = body.run(severity)
    print(
        f"   RESULT: Peak Infection Predicted at {BOLD}{sim_data['peak_infection']}{END} nodes."
    )
    print(f"   (Time to Peak: {sim_data['time_to_peak']:.1f} hours)\n")

    # --- 3. FINAL THREAT REPORT & HYSTERIA LOCK ---
    print("=" * 70)
    print(f"{BOLD}FINAL COMPOSITE THREAT REPORT{END}")
    print("=" * 70)

    # SCORING LOGIC FEATURING THE HYSTERIA LOCK (CLO 4)
    base_score = severity * 2
    panic_modifier = 2 if fear_ratio > 0.5 else 0

    # The Lock Mechanism
    penalty = 0
    lock_engaged = False
    if fact_check["status"] == "Debunked":
        if severity >= 4:
            penalty = 0.5  # HYSTERIA LOCK: High severity prevents score drop
            lock_engaged = True
        else:
            penalty = 5.0  # Normal recovery

    final_score = max(0, min(10, base_score + panic_modifier - penalty))

    print(
        f"COMPOSITE THREAT INDEX: {RED if final_score > 7 else YELLOW}{final_score}/10{END}"
    )

    if lock_engaged:
        print(
            f"{RED}{BOLD}⚠️ [LOCK] HYSTERIA LOCK ENGAGED:{END} High severity prevents debunking-based recovery."
        )

    print("-" * 40)
    print(f"{BOLD}REPRESENTATIVE AGENT SAMPLES:{END}")
    for i, c in enumerate(analyzed_comments[:3]):
        st_color = RED if "Fear" in c["stance"] else GREEN
        print(f" {i + 1}. {st_color}[{c['stance']}]{END} {c['text'][:85]}...")
    print("-" * 40)
    print(f"{GREEN}Analysis Complete. Ready for Panel Review.{END}")


if __name__ == "__main__":
    main()
